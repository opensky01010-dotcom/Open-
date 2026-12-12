import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { app, auth, db, handleFirestoreError, OperationType } from '../firebase';
import { Job } from '../types';

const LOCAL_POSTED_JOBS_KEY = 'livejob_posted_jobs_v1';
const LOCAL_DELETED_JOB_IDS_KEY = 'livejob_deleted_job_ids_v1';

const storage = getStorage(app);

export interface JobSaveResult {
  job: Job;
  savedToCloud: boolean;
  cloudError?: string;
}

export interface JobPrivateContactPayload {
  employerPhone: string;
  employerIdProof?: string;
  employerAddress?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

function isVerifiedFirebaseSession(): boolean {
  const user = auth.currentUser;
  if (!user) return false;
  return Boolean(user.emailVerified || user.phoneNumber);
}

function sanitizeId(raw: string, fallbackPrefix = 'job'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  return cleaned.length >= 4 ? cleaned : `${fallbackPrefix}_${Date.now()}`;
}

function clip(val: string | undefined, maxLen: number): string {
  return String(val || '').trim().slice(0, maxLen);
}

function sanitizeHttpsUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return '';
}

function omitUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
      // Preserve FieldValue sentinels (serverTimestamp) or plain nested objects
      const proto = Object.getPrototypeOf(v);
      if (proto === Object.prototype || proto === null) {
        out[k] = omitUndefined(v as Record<string, unknown>);
      } else {
        out[k] = v;
      }
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export function buildGoogleMapsLink(lat: number, lng: number, address?: string): string {
  if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
  }
  if (address && address.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
  }
  return 'https://www.google.com/maps';
}

export function loadLocalPostedJobs(): Job[] {
  try {
    const raw = localStorage.getItem(LOCAL_POSTED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Job[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalPostedJobs(jobs: Job[]): void {
  try {
    localStorage.setItem(LOCAL_POSTED_JOBS_KEY, JSON.stringify(jobs.slice(0, 100)));
  } catch {
    // Ignore storage quota errors if large photos are cached
  }
}

export function loadLocalDeletedJobIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_DELETED_JOB_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markJobDeletedLocally(jobId: string): void {
  const nextPosted = loadLocalPostedJobs().filter((j) => j.id !== jobId);
  saveLocalPostedJobs(nextPosted);
  const existingDeleted = loadLocalDeletedJobIds();
  if (!existingDeleted.includes(jobId)) {
    localStorage.setItem(
      LOCAL_DELETED_JOB_IDS_KEY,
      JSON.stringify([jobId, ...existingDeleted].slice(0, 200))
    );
  }
}

function upsertLocalJob(job: Job): void {
  const existing = loadLocalPostedJobs().filter((j) => j.id !== job.id);
  saveLocalPostedJobs([job, ...existing]);
}

function buildPublicFirestoreJobDoc(job: Job, employerUid: string, isCreate: boolean) {
  const httpsPhotos = (job.workplacePhotos || [])
    .map((u) => sanitizeHttpsUrl(u))
    .filter(Boolean)
    .slice(0, 10);

  const cleanEmployerName = clip(job.employerName, 120);
  const cleanTitle = clip(job.title, 140);
  const cleanProfession = clip(job.profession, 64);

  const rawDoc: Record<string, unknown> = {
    jobId: sanitizeId(job.id),
    employerId: sanitizeId(employerUid, 'emp'),
    employerName: cleanEmployerName.length >= 2 ? cleanEmployerName : 'Employer',
    employerRole: job.employerRole,
    employerVerified: Boolean(job.employerVerified),
    employerRating: Number.isFinite(job.employerRating)
      ? Math.max(0, Math.min(5, Number(job.employerRating)))
      : 4.8,
    status: job.status === 'closed' ? 'closed' : 'open',
    category: job.category === 'agriculture' ? 'agriculture' : 'general',
    title: cleanTitle.length >= 3 ? cleanTitle : 'Job Vacancy',
    titleHi: (() => {
      const th = clip(job.titleHi || job.title, 140);
      if (th.length >= 3) return th;
      return cleanTitle.length >= 3 ? cleanTitle : 'काम की आवश्यकता';
    })(),
    profession: cleanProfession.length >= 2 ? cleanProfession : 'helper',
    skillType: job.skillType || 'skilled',
    salaryDaily: Math.max(0, Math.min(1000000, Number(job.salaryDaily) || 0)),
    salaryWeekly:
      typeof job.salaryWeekly === 'number'
        ? Math.max(0, Math.min(5000000, Number(job.salaryWeekly)))
        : undefined,
    salaryMonthly: Math.max(0, Math.min(10000000, Number(job.salaryMonthly) || 0)),
    salaryHourly:
      typeof job.salaryHourly === 'number'
        ? Math.max(0, Math.min(100000, Number(job.salaryHourly)))
        : undefined,
    vacancies: Math.max(1, Math.min(10000, Math.round(Number(job.vacancies) || 1))),
    filledVacancies: Math.min(
      Math.max(1, Math.min(10000, Math.round(Number(job.vacancies) || 1))),
      Math.max(0, Math.round(Number(job.filledVacancies) || 0))
    ),
    workingHours: clip(job.workingHours, 80),
    weeklyHoliday: clip(job.weeklyHoliday, 60),
    overtimeRate: clip(job.overtimeRate, 80),
    paymentSchedule: clip(job.paymentSchedule, 160),
    requiredSkills: clip(job.requiredSkills, 240),
    facilityConditions: clip(job.facilityConditions, 300),
    workDate: job.workDate ? clip(job.workDate, 20) : undefined,
    cropOrFarmInfo: job.cropOrFarmInfo ? clip(job.cropOrFarmInfo, 160) : undefined,
    description: clip(job.description, 1500),
    descriptionHi: clip(job.descriptionHi || job.description, 1500),
    interviewDetails: clip(job.interviewDetails, 400),
    interviewDetailsHi: clip(job.interviewDetailsHi || job.interviewDetails, 400),
    urgent: Boolean(job.urgent),
    sourceLanguage: clip(job.sourceLanguage || 'hi', 10),
    workplaceRiskLevel: job.workplaceRiskLevel || 'medium',
    workplaceRiskNotes: clip(job.workplaceRiskNotes, 400),
    safetyGearProvided: Boolean(job.safetyGearProvided),
    accidentInsuranceAvailable: Boolean(job.accidentInsuranceAvailable),
    insurancePolicyDetails: clip(job.insurancePolicyDetails, 240),
    location: {
      lat: Math.max(-90, Math.min(90, Number(job.location.lat) || 28.6139)),
      lng: Math.max(-180, Math.min(180, Number(job.location.lng) || 77.209)),
      address: clip(job.location.address, 300).length >= 2 ? clip(job.location.address, 300) : 'India',
      distanceKm: Number(job.location.distanceKm) || 0.5,
    },
    workplaceAddress: job.workplaceAddress
      ? {
          fullAddress: clip(job.workplaceAddress.fullAddress, 240),
          state: clip(job.workplaceAddress.state, 80),
          district: clip(job.workplaceAddress.district, 80),
          block: clip(job.workplaceAddress.block, 80),
          panchayat: clip(job.workplaceAddress.panchayat, 80),
          villageOrCity: clip(job.workplaceAddress.villageOrCity, 100),
          pinCode: clip(job.workplaceAddress.pinCode, 12),
          googleMapUrl:
            sanitizeHttpsUrl(job.workplaceAddress.googleMapUrl) ||
            buildGoogleMapsLink(job.location.lat, job.location.lng, job.location.address),
        }
      : undefined,
    workplacePhotos: httpsPhotos,
    perks: job.perks || {},
    facilities: job.facilities,
    paymentDetails: job.paymentDetails,
    safetyDetails: job.safetyDetails
      ? {
          ...job.safetyDetails,
          // Keep private emergency contact phone/name isolated in jobs_private_contact
          emergencyContactName: undefined,
          emergencyContactPhone: undefined,
        }
      : undefined,
    labourBenefits: job.labourBenefits,
    genderFacilities: job.genderFacilities,
    employerVerification: job.employerVerification,
    createdAtDate: isCreate ? clip(job.createdAt, 20) : undefined,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    rawDoc.createdAt = serverTimestamp();
  }

  return omitUndefined(rawDoc);
}

function buildPrivateContactDoc(job: Job, employerUid: string, isCreate: boolean) {
  const rawDoc: Record<string, unknown> = {
    jobId: sanitizeId(job.id),
    employerId: sanitizeId(employerUid, 'emp'),
    employerPhone: clip(job.employerPhone || '+91 0000000000', 32),
    employerIdProof: job.employerIdProof ? clip(job.employerIdProof, 120) : undefined,
    employerAddress: job.employerAddress ? clip(job.employerAddress, 240) : undefined,
    emergencyContactName: job.safetyDetails?.emergencyContactName
      ? clip(job.safetyDetails.emergencyContactName, 100)
      : undefined,
    emergencyContactPhone: job.safetyDetails?.emergencyContactPhone
      ? clip(job.safetyDetails.emergencyContactPhone, 32)
      : undefined,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    rawDoc.createdAt = serverTimestamp();
  }

  return omitUndefined(rawDoc);
}

/**
 * Upload a workplace photo cleanly:
 * - Blocks SVG (XSS defense matching storage.rules) and files > 10 MB.
 * - Uses Firebase Storage when the user has a verified Firebase session.
 * - Falls back to a compressed local thumbnail preview DataURL when in unauthenticated preview mode.
 */
const ALLOWED_WORKPLACE_PHOTO_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export async function uploadWorkplacePhoto(
  jobId: string,
  file: File
): Promise<{ url: string; storedInCloud: boolean }> {
  if (!ALLOWED_WORKPLACE_PHOTO_TYPES.has(file.type)) {
    throw new Error('Only JPG, PNG, WEBP, or HEIC image files are allowed.');
  }
  if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
    throw new Error('Image size must be under 10 MB.');
  }

  const user = auth.currentUser;
  if (user && isVerifiedFirebaseSession()) {
    const safeJobId = sanitizeId(jobId);
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100)}`;
    const storageRef = ref(storage, `workplace_photos/${safeJobId}/${user.uid}/${safeName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, storedInCloud: true };
  }

  // Preview fallback: compact DataURL (resized if needed via canvas)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Failed to read image file'));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, storedInCloud: false };
}

/**
 * Publish a new job to localStorage + Firestore (/jobs + /jobs_private_contact) when verified.
 */
export async function publishJobToFirebase(job: Job): Promise<JobSaveResult> {
  const safeId = sanitizeId(job.id);
  const user = auth.currentUser;
  const employerUid = user && isVerifiedFirebaseSession() ? user.uid : job.employerId;
  const normalizedJob: Job = {
    ...job,
    id: safeId,
    status: 'open',
    employerId: employerUid,
  };

  upsertLocalJob(normalizedJob);

  if (!user || !isVerifiedFirebaseSession()) {
    return {
      job: normalizedJob,
      savedToCloud: false,
      cloudError: 'NOT_VERIFIED_SESSION',
    };
  }

  try {
    const batch = writeBatch(db);
    const jobRef = doc(db, 'jobs', safeId);
    const contactRef = doc(db, 'jobs_private_contact', safeId);

    batch.set(jobRef, buildPublicFirestoreJobDoc(normalizedJob, user.uid, true));
    batch.set(contactRef, buildPrivateContactDoc(normalizedJob, user.uid, true));
    await batch.commit();

    return { job: normalizedJob, savedToCloud: true };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, `jobs/${safeId}`);
    } catch (wrappedErr) {
      return {
        job: normalizedJob,
        savedToCloud: false,
        cloudError: wrappedErr instanceof Error ? wrappedErr.message : String(err),
      };
    }
    return { job: normalizedJob, savedToCloud: false };
  }
}

/**
 * Update an existing job posting in localStorage + Firestore (if owner matches Firebase UID).
 */
export async function updateJobInFirebase(job: Job): Promise<JobSaveResult> {
  const safeId = sanitizeId(job.id);
  const normalizedJob: Job = { ...job, id: safeId };
  upsertLocalJob(normalizedJob);

  const user = auth.currentUser;
  if (!user || !isVerifiedFirebaseSession() || job.employerId !== user.uid) {
    return { job: normalizedJob, savedToCloud: false };
  }

  try {
    const jobRef = doc(db, 'jobs', safeId);
    const snap = await getDoc(jobRef);
    if (!snap.exists()) {
      return await publishJobToFirebase(normalizedJob);
    }
    const existingData = snap.data();
    const existingCreatedAt = existingData.createdAt;
    const batch = writeBatch(db);
    const pubPayload = {
      ...buildPublicFirestoreJobDoc(normalizedJob, user.uid, false),
      employerVerified: Boolean(existingData.employerVerified),
      ...(typeof existingData.employerRating === 'number'
        ? { employerRating: existingData.employerRating }
        : {}),
      ...(typeof existingData.createdAtDate === 'string'
        ? { createdAtDate: existingData.createdAtDate }
        : {}),
      ...(typeof existingData.lastAuditActionId === 'string' && existingData.lastAuditActionId
        ? { lastAuditActionId: existingData.lastAuditActionId }
        : {}),
      createdAt: existingCreatedAt,
    };
    batch.set(jobRef, pubPayload);

    const contactRef = doc(db, 'jobs_private_contact', safeId);
    const contactSnap = await getDoc(contactRef);
    const contactPayload = {
      ...buildPrivateContactDoc(normalizedJob, user.uid, !contactSnap.exists()),
      ...(contactSnap.exists() ? { createdAt: contactSnap.data().createdAt } : {}),
    };
    batch.set(contactRef, contactPayload);
    await batch.commit();

    return { job: normalizedJob, savedToCloud: true };
  } catch (err) {
    return {
      job: normalizedJob,
      savedToCloud: false,
      cloudError: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Close a job vacancy (owner action).
 */
export async function closeJobInFirebase(job: Job): Promise<{ savedToCloud: boolean }> {
  const closedJob: Job = {
    ...job,
    status: 'closed',
    filledVacancies: job.vacancies,
  };
  upsertLocalJob(closedJob);

  const user = auth.currentUser;
  if (!user || !isVerifiedFirebaseSession() || job.employerId !== user.uid) {
    return { savedToCloud: false };
  }

  try {
    const jobRef = doc(db, 'jobs', sanitizeId(job.id));
    await updateDoc(jobRef, {
      status: 'closed',
      filledVacancies: job.vacancies,
      updatedAt: serverTimestamp(),
    });
    return { savedToCloud: true };
  } catch {
    return { savedToCloud: false };
  }
}

/**
 * Delete a job posting (owner action).
 */
export async function deleteJobFromFirebase(job: Job): Promise<{ deletedFromCloud: boolean }> {
  markJobDeletedLocally(job.id);

  const user = auth.currentUser;
  if (!user || !isVerifiedFirebaseSession() || job.employerId !== user.uid) {
    return { deletedFromCloud: false };
  }

  try {
    const safeId = sanitizeId(job.id);
    await deleteDoc(doc(db, 'jobs_private_contact', safeId)).catch(() => undefined);
    await deleteDoc(doc(db, 'jobs', safeId));
    return { deletedFromCloud: true };
  } catch {
    return { deletedFromCloud: false };
  }
}

/**
 * Fetch open job postings from Firestore (bounded by limit(60)).
 * Also fetches owner's own closed/open postings when signed in.
 */
export async function fetchJobsFromFirebase(): Promise<Job[]> {
  const byId = new Map<string, Job>();

  const mapFirestoreDocToJob = (id: string, data: Record<string, unknown>): Job => {
    const loc = (data.location as Job['location']) || {
      lat: 28.6139,
      lng: 77.209,
      address: 'India',
      distanceKm: 1,
    };
    return {
      id: (data.jobId as string) || id,
      status: (data.status as Job['status']) || 'open',
      title: (data.title as string) || 'Job Vacancy',
      titleHi: (data.titleHi as string) || (data.title as string) || 'काम की आवश्यकता',
      profession: (data.profession as string) || 'helper',
      employerId: (data.employerId as string) || 'employer',
      employerName: (data.employerName as string) || 'Employer',
      employerRole: (data.employerRole as Job['employerRole']) || 'contractor',
      employerVerified: Boolean(data.employerVerified),
      employerRating: Number(data.employerRating) || 4.8,
      category: (data.category as Job['category']) || 'general',
      skillType: (data.skillType as Job['skillType']) || 'skilled',
      salaryDaily: Number(data.salaryDaily) || 0,
      salaryWeekly: typeof data.salaryWeekly === 'number' ? data.salaryWeekly : undefined,
      salaryMonthly: Number(data.salaryMonthly) || 0,
      salaryHourly: typeof data.salaryHourly === 'number' ? data.salaryHourly : undefined,
      vacancies: Number(data.vacancies) || 1,
      filledVacancies: Number(data.filledVacancies) || 0,
      workingHours: (data.workingHours as string) || '9 AM - 6 PM',
      weeklyHoliday: (data.weeklyHoliday as string) || 'Sunday',
      overtimeRate: (data.overtimeRate as string) || 'As per hours',
      paymentSchedule: (data.paymentSchedule as string) || '',
      requiredSkills: (data.requiredSkills as string) || '',
      facilityConditions: (data.facilityConditions as string) || '',
      workDate: (data.workDate as string) || undefined,
      cropOrFarmInfo: (data.cropOrFarmInfo as string) || undefined,
      description: (data.description as string) || '',
      descriptionHi: (data.descriptionHi as string) || (data.description as string) || '',
      interviewDetails: (data.interviewDetails as string) || '',
      interviewDetailsHi:
        (data.interviewDetailsHi as string) || (data.interviewDetails as string) || '',
      urgent: Boolean(data.urgent),
      sourceLanguage: (data.sourceLanguage as Job['sourceLanguage']) || 'hi',
      workplaceRiskLevel: (data.workplaceRiskLevel as Job['workplaceRiskLevel']) || 'medium',
      workplaceRiskNotes: (data.workplaceRiskNotes as string) || '',
      safetyGearProvided: data.safetyGearProvided !== false,
      accidentInsuranceAvailable: Boolean(data.accidentInsuranceAvailable),
      insurancePolicyDetails: (data.insurancePolicyDetails as string) || '',
      location: loc,
      workplaceAddress: data.workplaceAddress as Job['workplaceAddress'],
      workplacePhotos: Array.isArray(data.workplacePhotos)
        ? (data.workplacePhotos as string[])
        : undefined,
      perks: (data.perks as Job['perks']) || {
        food: false,
        accommodation: false,
        drinkingWater: true,
        electricity: true,
        bathroom: true,
        travelAllowance: 0,
        pf: false,
        esic: false,
        medical: false,
      },
      facilities: data.facilities as Job['facilities'],
      paymentDetails: data.paymentDetails as Job['paymentDetails'],
      safetyDetails: data.safetyDetails as Job['safetyDetails'],
      labourBenefits: data.labourBenefits as Job['labourBenefits'],
      genderFacilities: data.genderFacilities as Job['genderFacilities'],
      employerVerification: data.employerVerification as Job['employerVerification'],
      createdAt:
        (data.createdAtDate as string) || new Date().toISOString().split('T')[0],
    };
  };

  try {
    const qOpen = query(collection(db, 'jobs'), where('status', '==', 'open'), limit(60));
    const snap = await getDocs(qOpen);
    snap.forEach((docSnap) => {
      const mapped = mapFirestoreDocToJob(docSnap.id, docSnap.data() as Record<string, unknown>);
      byId.set(mapped.id, mapped);
    });
  } catch {
    // Graceful fallback if offline or rules reject anonymous preview
  }

  const user = auth.currentUser;
  if (user) {
    try {
      const qMine = query(
        collection(db, 'jobs'),
        where('employerId', '==', user.uid),
        limit(40)
      );
      const mineSnap = await getDocs(qMine);
      mineSnap.forEach((docSnap) => {
        const mapped = mapFirestoreDocToJob(docSnap.id, docSnap.data() as Record<string, unknown>);
        if (mapped.status !== 'removed') {
          byId.set(mapped.id, mapped);
        }
      });
    } catch {
      // Ignore if index/auth unavailable
    }
  }

  return Array.from(byId.values());
}

/**
 * Fetch isolated PII contact details (phone, ID proof, emergency contact) for a job.
 */
export async function fetchJobPrivateContact(
  jobId: string
): Promise<JobPrivateContactPayload | null> {
  if (!auth.currentUser || !isVerifiedFirebaseSession()) return null;
  try {
    const snap = await getDoc(doc(db, 'jobs_private_contact', sanitizeId(jobId)));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      employerPhone: (d.employerPhone as string) || '',
      employerIdProof: (d.employerIdProof as string) || undefined,
      employerAddress: (d.employerAddress as string) || undefined,
      emergencyContactName: (d.emergencyContactName as string) || undefined,
      emergencyContactPhone: (d.emergencyContactPhone as string) || undefined,
    };
  } catch {
    return null;
  }
}
