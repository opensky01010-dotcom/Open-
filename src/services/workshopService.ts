import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { app, auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserRole, Workshop } from '../types';

const LOCAL_WORKSHOPS_KEY = 'livejob_workshops_v1';
const LOCAL_DELETED_WORKSHOP_IDS_KEY = 'livejob_deleted_workshop_ids_v1';

const storage = getStorage(app);

export interface WorkshopSaveResult {
  workshop: Workshop;
  savedToCloud: boolean;
  cloudError?: string;
}

function isVerifiedFirebaseSession(): boolean {
  const user = auth.currentUser;
  if (!user) return false;
  return Boolean(user.emailVerified || user.phoneNumber);
}

function sanitizeId(raw: string, fallbackPrefix = 'ws'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  return cleaned.length >= 4 ? cleaned : `${fallbackPrefix}_${Date.now()}`;
}

function clip(val: string | undefined, maxLen: number): string {
  return String(val || '').trim().slice(0, maxLen);
}

export function sanitizeHttpsUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return '';
}

export function isValidWorkshopCoordinates(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  if (!isValidWorkshopCoordinates(lat1, lng1) || !isValidWorkshopCoordinates(lat2, lng2)) {
    return 1.5;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number(Math.max(0.1, R * c).toFixed(1));
}

export function buildWorkshopGoogleMapsUrl(
  lat: number,
  lng: number,
  address?: string
): string {
  if (isValidWorkshopCoordinates(lat, lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
  }
  if (address && address.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
  }
  return 'https://www.google.com/maps';
}

export function isWorkshopOwnedByUser(
  workshop: Workshop,
  firebaseUid?: string | null,
  localOwnerId?: string,
  currentRole?: UserRole
): boolean {
  if (currentRole === 'admin') return true;
  if (firebaseUid && workshop.ownerUid && workshop.ownerUid === firebaseUid) {
    return true;
  }
  if (
    localOwnerId &&
    workshop.ownerUid &&
    workshop.ownerUid === localOwnerId &&
    currentRole !== 'worker'
  ) {
    return true;
  }
  return false;
}

export function canRoleManageWorkshops(role: UserRole): boolean {
  return (
    role === 'workshop_owner' ||
    role === 'contractor' ||
    role === 'company' ||
    role === 'homeowner' ||
    role === 'farmer' ||
    role === 'admin'
  );
}

export function loadLocalWorkshops(): Workshop[] {
  try {
    const raw = localStorage.getItem(LOCAL_WORKSHOPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Workshop[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalWorkshops(workshops: Workshop[]): void {
  try {
    localStorage.setItem(LOCAL_WORKSHOPS_KEY, JSON.stringify(workshops.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalDeletedWorkshopIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_DELETED_WORKSHOP_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markWorkshopDeletedLocally(workshopId: string): void {
  const next = loadLocalWorkshops().filter((w) => w.id !== workshopId);
  saveLocalWorkshops(next);
  const existingDeleted = loadLocalDeletedWorkshopIds();
  if (!existingDeleted.includes(workshopId)) {
    try {
      localStorage.setItem(
        LOCAL_DELETED_WORKSHOP_IDS_KEY,
        JSON.stringify([workshopId, ...existingDeleted].slice(0, 200))
      );
    } catch {
      // Ignore storage error
    }
  }
}

function upsertLocalWorkshop(ws: Workshop): void {
  const existing = loadLocalWorkshops().filter((w) => w.id !== ws.id);
  saveLocalWorkshops([ws, ...existing]);
}

function buildFirestoreWorkshopPayload(
  ws: Workshop,
  ownerUid: string,
  isCreate: boolean,
  preservedVerified?: boolean,
  preservedRating?: number
): Record<string, unknown> {
  const safeLat = isValidWorkshopCoordinates(ws.lat, ws.lng) ? ws.lat : 28.6139;
  const safeLng = isValidWorkshopCoordinates(ws.lat, ws.lng) ? ws.lng : 77.209;
  const cleanName = clip(ws.name, 140);
  const cleanAddress = clip(ws.address, 300);
  const cleanOwner = clip(ws.ownerName, 100);
  const cleanPhone = clip(ws.phone, 32);
  const safePhoto = sanitizeHttpsUrl(ws.photoUrl);
  const safeMapUrl =
    sanitizeHttpsUrl(ws.googleMapUrl) || buildWorkshopGoogleMapsUrl(safeLat, safeLng, cleanAddress);

  const payload: Record<string, unknown> = {
    workshopId: sanitizeId(ws.id),
    ownerUid: sanitizeId(ownerUid, 'owner'),
    ownerName: cleanOwner.length >= 2 ? cleanOwner : 'Workshop Owner',
    name: cleanName.length >= 2 ? cleanName : 'Local Workshop',
    nameHi: (() => {
      const nh = clip(ws.nameHi || cleanName, 140);
      if (nh.length >= 2) return nh;
      return cleanName.length >= 2 ? cleanName : 'स्थानीय वर्कशॉप';
    })(),
    category: clip(ws.category || 'mechanic', 64),
    phone: cleanPhone.length >= 6 ? cleanPhone : '+91 0000000000',
    address: cleanAddress.length >= 3 ? cleanAddress : 'India',
    lat: safeLat,
    lng: safeLng,
    distanceKm: Number.isFinite(ws.distanceKm) ? Math.max(0.1, Number(ws.distanceKm)) : 1.0,
    rating:
      typeof preservedRating === 'number'
        ? preservedRating
        : Number.isFinite(ws.rating)
        ? Math.max(0, Math.min(5, Number(ws.rating)))
        : 4.8,
    openTime: clip(ws.openTime || '9:00 AM - 8:00 PM', 80),
    isOpen: ws.isOpen !== false,
    vacancies: Math.max(0, Math.min(200, Math.round(Number(ws.vacancies) || 0))),
    availableWorkersCount: Math.max(
      0,
      Math.min(500, Math.round(Number(ws.availableWorkersCount ?? 1)))
    ),
    workerSkills: (ws.workerSkills || [])
      .map((s) => clip(s, 60))
      .filter(Boolean)
      .slice(0, 20),
    services: (ws.services || [])
      .map((s) => clip(s, 80))
      .filter(Boolean)
      .slice(0, 25),
    description: clip(ws.description || '', 800),
    photoUrl: safePhoto,
    googleMapUrl: safeMapUrl,
    verified:
      typeof preservedVerified === 'boolean' ? preservedVerified : Boolean(ws.verified),
    status: ws.status === 'closed' ? 'closed' : 'active',
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAtDate = ws.createdAt || new Date().toISOString().split('T')[0];
    payload.createdAt = serverTimestamp();
  }

  return payload;
}

const ALLOWED_WORKSHOP_PHOTO_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export async function uploadWorkshopPhoto(
  workshopId: string,
  file: File
): Promise<{ url: string; storedInCloud: boolean }> {
  if (!ALLOWED_WORKSHOP_PHOTO_TYPES.has(file.type)) {
    throw new Error('Only JPG, PNG, WEBP, or HEIC photo files are allowed.');
  }
  if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
    throw new Error('Photo size must be under 10 MB.');
  }

  const user = auth.currentUser;
  if (user && isVerifiedFirebaseSession()) {
    const safeWsId = sanitizeId(workshopId);
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100)}`;
    const storageRef = ref(storage, `workshop_photos/${safeWsId}/${user.uid}/${safeName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, storedInCloud: true };
  }

  // Local preview DataURL fallback when signed-in Storage session is not active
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

export async function publishWorkshopToFirebase(
  workshop: Workshop
): Promise<WorkshopSaveResult> {
  const safeId = sanitizeId(workshop.id);
  const user = auth.currentUser;
  const ownerUid =
    user && isVerifiedFirebaseSession()
      ? user.uid
      : workshop.ownerUid || 'local_workshop_owner';

  const normalized: Workshop = {
    ...workshop,
    id: safeId,
    ownerUid,
    status: workshop.status === 'closed' ? 'closed' : 'active',
    googleMapUrl:
      sanitizeHttpsUrl(workshop.googleMapUrl) ||
      buildWorkshopGoogleMapsUrl(workshop.lat, workshop.lng, workshop.address),
    createdAt: workshop.createdAt || new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0],
  };

  upsertLocalWorkshop(normalized);

  if (!user || !isVerifiedFirebaseSession()) {
    return {
      workshop: normalized,
      savedToCloud: false,
      cloudError: 'NOT_VERIFIED_SESSION',
    };
  }

  try {
    const wsRef = doc(db, 'workshops', safeId);
    const payload = buildFirestoreWorkshopPayload(normalized, user.uid, true);
    await setDoc(wsRef, payload);
    return { workshop: normalized, savedToCloud: true };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, `workshops/${safeId}`);
    } catch (wrappedErr) {
      return {
        workshop: normalized,
        savedToCloud: false,
        cloudError: wrappedErr instanceof Error ? wrappedErr.message : String(err),
      };
    }
    return { workshop: normalized, savedToCloud: false };
  }
}

export async function updateWorkshopInFirebase(
  workshop: Workshop
): Promise<WorkshopSaveResult> {
  const safeId = sanitizeId(workshop.id);
  const normalized: Workshop = {
    ...workshop,
    id: safeId,
    googleMapUrl:
      sanitizeHttpsUrl(workshop.googleMapUrl) ||
      buildWorkshopGoogleMapsUrl(workshop.lat, workshop.lng, workshop.address),
    updatedAt: new Date().toISOString().split('T')[0],
  };

  upsertLocalWorkshop(normalized);

  const user = auth.currentUser;
  if (!user || !isVerifiedFirebaseSession() || workshop.ownerUid !== user.uid) {
    return { workshop: normalized, savedToCloud: false };
  }

  try {
    const wsRef = doc(db, 'workshops', safeId);
    const snap = await getDoc(wsRef);
    if (!snap.exists()) {
      return await publishWorkshopToFirebase(normalized);
    }
    const existingData = snap.data();
    const payload = {
      ...buildFirestoreWorkshopPayload(
        normalized,
        user.uid,
        false,
        Boolean(existingData.verified),
        typeof existingData.rating === 'number' ? existingData.rating : 4.8
      ),
      createdAt: existingData.createdAt,
      ...(typeof existingData.createdAtDate === 'string'
        ? { createdAtDate: existingData.createdAtDate }
        : {}),
      ...(typeof existingData.lastAuditActionId === 'string' && existingData.lastAuditActionId
        ? { lastAuditActionId: existingData.lastAuditActionId }
        : {}),
    };
    await setDoc(wsRef, payload);
    return { workshop: normalized, savedToCloud: true };
  } catch (err) {
    return {
      workshop: normalized,
      savedToCloud: false,
      cloudError: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function deleteWorkshopFromFirebase(
  workshop: Workshop
): Promise<{ deletedFromCloud: boolean }> {
  markWorkshopDeletedLocally(workshop.id);

  const user = auth.currentUser;
  if (!user || !isVerifiedFirebaseSession() || workshop.ownerUid !== user.uid) {
    return { deletedFromCloud: false };
  }

  try {
    await deleteDoc(doc(db, 'workshops', sanitizeId(workshop.id)));
    return { deletedFromCloud: true };
  } catch {
    return { deletedFromCloud: false };
  }
}

export async function fetchWorkshopsFromFirebase(): Promise<Workshop[]> {
  const byId = new Map<string, Workshop>();

  const mapDoc = (id: string, d: Record<string, unknown>): Workshop => {
    const lat = Number(d.lat) || 28.6139;
    const lng = Number(d.lng) || 77.209;
    const address = (d.address as string) || 'India';
    return {
      id: (d.workshopId as string) || id,
      ownerUid: (d.ownerUid as string) || undefined,
      ownerName: (d.ownerName as string) || 'Workshop Owner',
      name: (d.name as string) || 'Local Workshop',
      nameHi: (d.nameHi as string) || (d.name as string) || 'वर्कशॉप',
      category: (d.category as string) || 'mechanic',
      phone: (d.phone as string) || '',
      address,
      lat,
      lng,
      distanceKm: Number(d.distanceKm) || 1.2,
      rating: Number(d.rating) || 4.8,
      openTime: (d.openTime as string) || '9:00 AM - 8:00 PM',
      isOpen: d.isOpen !== false,
      vacancies: typeof d.vacancies === 'number' ? d.vacancies : 0,
      availableWorkersCount:
        typeof d.availableWorkersCount === 'number' ? d.availableWorkersCount : 2,
      workerSkills: Array.isArray(d.workerSkills)
        ? (d.workerSkills as string[])
        : undefined,
      services: Array.isArray(d.services) ? (d.services as string[]) : [],
      description: (d.description as string) || undefined,
      photoUrl: (d.photoUrl as string) || undefined,
      googleMapUrl:
        (d.googleMapUrl as string) || buildWorkshopGoogleMapsUrl(lat, lng, address),
      verified: Boolean(d.verified),
      status: (d.status as Workshop['status']) || 'active',
      createdAt: (d.createdAtDate as string) || undefined,
    };
  };

  try {
    const qActive = query(
      collection(db, 'workshops'),
      where('status', 'in', ['active', 'closed']),
      limit(60)
    );
    const snap = await getDocs(qActive);
    snap.forEach((docSnap) => {
      const ws = mapDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
      byId.set(ws.id, ws);
    });
  } catch {
    // Graceful fallback to local/offline workshops
  }

  const user = auth.currentUser;
  if (user) {
    try {
      const qMine = query(
        collection(db, 'workshops'),
        where('ownerUid', '==', user.uid),
        limit(30)
      );
      const mineSnap = await getDocs(qMine);
      mineSnap.forEach((docSnap) => {
        const ws = mapDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
        if (ws.status !== 'removed') {
          byId.set(ws.id, ws);
        }
      });
    } catch {
      // Ignore query errors
    }
  }

  return Array.from(byId.values());
}
