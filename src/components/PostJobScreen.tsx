import React, { useEffect, useRef, useState } from 'react';
import {
  DetailedJobFacilities,
  FacilityStatus,
  Job,
  Language,
  UserRole,
} from '../types';
import { PROFESSIONS } from '../data/mockData';
import {
  AGRICULTURE_TASKS,
  getAgriUiStrings,
  isAgricultureProfession,
} from '../data/agricultureData';
import { getLanguageMeta } from '../data/languages';
import { getProfessionLabel, getTranslations } from '../data/translations';
import { getPostJobStrings } from '../data/postJobTranslations';
import {
  buildGoogleMapsLink,
  fetchJobPrivateContact,
  publishJobToFirebase,
  updateJobInFirebase,
  uploadWorkplacePhoto,
} from '../services/jobService';
import {
  AlertTriangle,
  Award,
  Bath,
  BedDouble,
  Briefcase,
  Building2,
  Calendar,
  Camera,
  CheckCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Droplets,
  ExternalLink,
  HardHat,
  HeartPulse,
  Home,
  IdCard,
  IndianRupee,
  Languages,
  MapPin,
  Phone,
  PlusCircle,
  Save,
  ShieldAlert,
  ShieldCheck,
  SmartphoneCharging,
  Sprout,
  Trash2,
  Upload,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';

interface PostJobScreenProps {
  currentRole: UserRole;
  language: Language;
  initialAgriMode?: boolean;
  editingJob?: Job | null;
  userMobileVerified?: boolean;
  userIdentityVerified?: boolean;
  defaultEmployerName?: string;
  defaultEmployerPhone?: string;
  onOpenVerificationCenter?: () => void;
  onCancelEdit?: () => void;
  onJobPosted: (savedJob: Job, meta?: { isEdit: boolean; savedToCloud: boolean }) => void;
}

type SectionKey =
  | 'basic'
  | 'verification'
  | 'address'
  | 'salary'
  | 'facilities'
  | 'gender'
  | 'safety'
  | 'benefits';

const SECTION_ORDER: SectionKey[] = [
  'basic',
  'verification',
  'address',
  'salary',
  'facilities',
  'gender',
  'safety',
  'benefits',
];

const DEFAULT_FACILITIES: DetailedJobFacilities = {
  stay: 'free',
  food: 'free',
  cleanWater: 'free',
  electricity: 'free',
  bathroom: 'free',
  toilet: 'free',
  bedding: 'free',
  mobileCharging: 'free',
  medical: 'free',
  paidChargesNote: '',
};

export const PostJobScreen: React.FC<PostJobScreenProps> = ({
  currentRole,
  language,
  initialAgriMode = false,
  editingJob = null,
  userMobileVerified = false,
  userIdentityVerified = false,
  defaultEmployerName,
  defaultEmployerPhone,
  onOpenVerificationCenter,
  onCancelEdit,
  onJobPosted,
}) => {
  const t = getTranslations(language);
  const f = getPostJobStrings(language);
  const agriUi = getAgriUiStrings(language);
  const langMeta = getLanguageMeta(language);
  const isHi = language === 'hi';

  const fallbackEmployerName =
    defaultEmployerName ||
    (currentRole === 'company'
      ? 'Vikram Infra & Construction Pvt Ltd'
      : currentRole === 'contractor'
      ? 'Sunil Sharma Contractors'
      : currentRole === 'workshop_owner'
      ? 'Workshop & Service Center'
      : currentRole === 'farmer'
      ? 'Chaudhary Harpal Singh'
      : 'Anil Verma');

  const [activeSection, setActiveSection] = useState<SectionKey>('basic');
  const [draftJobId] = useState<string>(() => editingJob?.id || `job_${Date.now()}`);

  // 1. Job Basics
  const [jobCategory, setJobCategory] = useState<'general' | 'agriculture'>(
    editingJob?.category ||
      (currentRole === 'farmer' || initialAgriMode ? 'agriculture' : 'general')
  );
  const [title, setTitle] = useState(editingJob?.title || '');
  const [profession, setProfession] = useState(
    editingJob?.profession ||
      (currentRole === 'farmer' || initialAgriMode ? 'agri_farm_labour' : 'electrician')
  );
  const [skillType, setSkillType] = useState<'skilled' | 'unskilled' | 'semi-skilled'>(
    editingJob?.skillType || 'skilled'
  );
  const [vacancies, setVacancies] = useState<number>(editingJob?.vacancies || 3);
  const [workingHours, setWorkingHours] = useState(editingJob?.workingHours || '9 AM - 6 PM');
  const [workDate, setWorkDate] = useState(
    editingJob?.workDate || new Date().toISOString().split('T')[0]
  );
  const [cropOrFarmInfo, setCropOrFarmInfo] = useState(editingJob?.cropOrFarmInfo || '');
  const [requiredSkills, setRequiredSkills] = useState(editingJob?.requiredSkills || '');
  const [description, setDescription] = useState(editingJob?.description || '');
  const [interviewDetails, setInterviewDetails] = useState(
    editingJob?.interviewDetails || 'Walk-in interview at workplace between 10 AM - 2 PM.'
  );
  const [urgent, setUrgent] = useState<boolean>(editingJob?.urgent ?? true);

  // 2. Employer Verification & Contact
  const [employerName, setEmployerName] = useState(
    editingJob?.employerName || fallbackEmployerName
  );
  const [employerPhone, setEmployerPhone] = useState(
    editingJob?.employerPhone || defaultEmployerPhone || '+91 98111 22334'
  );
  const [employerIdProof, setEmployerIdProof] = useState(
    editingJob?.employerIdProof ||
      (currentRole === 'company'
        ? 'GSTIN-07AAACV9876G1Z5'
        : currentRole === 'contractor'
        ? 'Contractor Reg #HR-441'
        : currentRole === 'workshop_owner'
        ? 'Shop / Udyam Reg'
        : 'Aadhaar Masked')
  );
  const [employerAddress, setEmployerAddress] = useState(
    editingJob?.employerAddress || 'Sector 62, Noida, Uttar Pradesh'
  );

  // 3. Workplace & Address + GPS + Google Map + Photos
  const [fullAddress, setFullAddress] = useState(
    editingJob?.workplaceAddress?.fullAddress ||
      editingJob?.location.address ||
      'Sector 62 Industrial Area, Noida'
  );
  const [stateName, setStateName] = useState(
    editingJob?.workplaceAddress?.state || 'Uttar Pradesh'
  );
  const [district, setDistrict] = useState(
    editingJob?.workplaceAddress?.district || 'Gautam Buddha Nagar'
  );
  const [blockName, setBlockName] = useState(editingJob?.workplaceAddress?.block || '');
  const [panchayatName, setPanchayatName] = useState(
    editingJob?.workplaceAddress?.panchayat || ''
  );
  const [villageOrCity, setVillageOrCity] = useState(
    editingJob?.workplaceAddress?.villageOrCity || 'Noida'
  );
  const [pinCode, setPinCode] = useState(editingJob?.workplaceAddress?.pinCode || '');
  const [gpsLat, setGpsLat] = useState<number>(editingJob?.location.lat || 28.6139);
  const [gpsLng, setGpsLng] = useState<number>(editingJob?.location.lng || 77.209);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'detecting' | 'locked' | 'error'>(
    editingJob ? 'locked' : 'idle'
  );
  const [googleMapUrl, setGoogleMapUrl] = useState(
    editingJob?.workplaceAddress?.googleMapUrl || ''
  );
  const [workplacePhotos, setWorkplacePhotos] = useState<string[]>(
    editingJob?.workplacePhotos || []
  );
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // 4. Salary & Payment
  const [salaryDaily, setSalaryDaily] = useState<number>(editingJob?.salaryDaily || 850);
  const [salaryWeekly, setSalaryWeekly] = useState<string>(
    editingJob?.salaryWeekly ? String(editingJob.salaryWeekly) : ''
  );
  const [salaryMonthly, setSalaryMonthly] = useState<string>(
    editingJob?.salaryMonthly ? String(editingJob.salaryMonthly) : '25500'
  );
  const [salaryHourly, setSalaryHourly] = useState<string>(
    editingJob?.salaryHourly ? String(editingJob.salaryHourly) : ''
  );
  const [overtimeAvailable, setOvertimeAvailable] = useState<boolean>(
    editingJob?.paymentDetails?.overtimeAvailable ?? true
  );
  const [overtimeRate, setOvertimeRate] = useState(
    editingJob?.paymentDetails?.overtimeRate || editingJob?.overtimeRate || '₹150 / hr'
  );
  const [advanceAvailable, setAdvanceAvailable] = useState<boolean>(
    editingJob?.paymentDetails?.advanceAvailable ?? false
  );
  const [advanceDetails, setAdvanceDetails] = useState(
    editingJob?.paymentDetails?.advanceDetails || ''
  );
  const [paymentDate, setPaymentDate] = useState(
    editingJob?.paymentDetails?.paymentDate ||
      editingJob?.paymentSchedule ||
      'Every Saturday / 5th of Month'
  );
  const [paymentModes, setPaymentModes] = useState<Array<'upi' | 'bank' | 'cash'>>(
    editingJob?.paymentDetails?.paymentModes || ['upi', 'bank', 'cash']
  );

  // 5. Accommodation & Facilities (Free / Paid / Not Available)
  const [facilities, setFacilities] = useState<DetailedJobFacilities>(
    editingJob?.facilities || DEFAULT_FACILITIES
  );

  // 6. Women & Men Separate Facilities
  const [hiringPreference, setHiringPreference] = useState<'both' | 'men_only' | 'women_only'>(
    editingJob?.genderFacilities?.hiringPreference || 'both'
  );
  const [menVacancies, setMenVacancies] = useState<string>(
    editingJob?.genderFacilities?.menVacancies !== undefined
      ? String(editingJob.genderFacilities.menVacancies)
      : ''
  );
  const [womenVacancies, setWomenVacancies] = useState<string>(
    editingJob?.genderFacilities?.womenVacancies !== undefined
      ? String(editingJob.genderFacilities.womenVacancies)
      : ''
  );
  const [separateWomenToilet, setSeparateWomenToilet] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateWomenToilet || 'free'
  );
  const [separateWomenBathroom, setSeparateWomenBathroom] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateWomenBathroom || 'free'
  );
  const [separateWomenStay, setSeparateWomenStay] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateWomenStay || 'not_available'
  );
  const [womenNightSafetyTransport, setWomenNightSafetyTransport] = useState<boolean>(
    editingJob?.genderFacilities?.womenNightSafetyTransport ?? true
  );
  const [femaleSupervisorAvailable, setFemaleSupervisorAvailable] = useState<boolean>(
    editingJob?.genderFacilities?.femaleSupervisorAvailable ?? false
  );
  const [separateMenToilet, setSeparateMenToilet] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateMenToilet || 'free'
  );
  const [separateMenBathroom, setSeparateMenBathroom] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateMenBathroom || 'free'
  );
  const [separateMenStay, setSeparateMenStay] = useState<FacilityStatus>(
    editingJob?.genderFacilities?.separateMenStay || 'free'
  );

  // 7. Worker Safety
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>(
    editingJob?.safetyDetails?.riskLevel || editingJob?.workplaceRiskLevel || 'medium'
  );
  const [riskNotes, setRiskNotes] = useState(
    editingJob?.safetyDetails?.riskNotes ||
      editingJob?.workplaceRiskNotes ||
      (isHi
        ? 'कार्यस्थल पर सुरक्षा नियमों व उपकरणों का उपयोग अनिवार्य है।'
        : 'Standard site safety precautions and PPE usage required.')
  );
  const [safetyEquipmentProvided, setSafetyEquipmentProvided] = useState<boolean>(
    editingJob?.safetyDetails?.safetyEquipmentProvided ??
      editingJob?.safetyGearProvided ??
      true
  );
  const [safetyEquipmentList, setSafetyEquipmentList] = useState(
    editingJob?.safetyDetails?.safetyEquipmentList || 'Helmet, Safety Gloves, Work Boots'
  );
  const [firstAidAvailable, setFirstAidAvailable] = useState<boolean>(
    editingJob?.safetyDetails?.firstAidAvailable ?? true
  );
  const [emergencyContactName, setEmergencyContactName] = useState(
    editingJob?.safetyDetails?.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    editingJob?.safetyDetails?.emergencyContactPhone || ''
  );
  const [accidentInsuranceAvailable, setAccidentInsuranceAvailable] = useState<boolean>(
    editingJob?.safetyDetails?.accidentInsuranceAvailable ??
      editingJob?.accidentInsuranceAvailable ??
      false
  );
  const [insurancePolicyDetails, setInsurancePolicyDetails] = useState(
    editingJob?.safetyDetails?.insurancePolicyDetails ||
      editingJob?.insurancePolicyDetails ||
      'ESIC / Group Accident Coverage'
  );
  const [safetyTrainingProvided, setSafetyTrainingProvided] = useState<boolean>(
    editingJob?.safetyDetails?.safetyTrainingProvided ?? true
  );
  const [safetyTrainingDetails, setSafetyTrainingDetails] = useState(
    editingJob?.safetyDetails?.safetyTrainingDetails || ''
  );

  // 8. PF, ESIC, Medical & Labour Benefits
  const [pfStatus, setPfStatus] = useState<FacilityStatus>(
    editingJob?.labourBenefits?.pfStatus || (editingJob?.perks?.pf ? 'free' : 'not_available')
  );
  const [esicStatus, setEsicStatus] = useState<FacilityStatus>(
    editingJob?.labourBenefits?.esicStatus ||
      (editingJob?.perks?.esic ? 'free' : 'not_available')
  );
  const [medicalStatus, setMedicalStatus] = useState<FacilityStatus>(
    editingJob?.labourBenefits?.medicalStatus ||
      (editingJob?.perks?.medical ? 'free' : 'not_available')
  );
  const [weeklyHoliday, setWeeklyHoliday] = useState(
    editingJob?.labourBenefits?.weeklyHoliday || editingJob?.weeklyHoliday || 'Sunday'
  );
  const [bonusOrIncentive, setBonusOrIncentive] = useState<boolean>(
    editingJob?.labourBenefits?.bonusOrIncentive ?? false
  );
  const [paidLeave, setPaidLeave] = useState<boolean>(
    editingJob?.labourBenefits?.paidLeave ?? false
  );
  const [travelFareStatus, setTravelFareStatus] = useState<FacilityStatus>(
    editingJob?.labourBenefits?.travelFareStatus || 'free'
  );
  const [travelAllowanceAmount, setTravelAllowanceAmount] = useState<number>(
    editingJob?.perks?.travelAllowance ?? 1000
  );
  const [otherBenefitsNote, setOtherBenefitsNote] = useState(
    editingJob?.labourBenefits?.otherBenefitsNote || ''
  );

  const [legalConfirmed, setLegalConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [saveFeedback, setSaveFeedback] = useState<{
    message: string;
    cloud: boolean;
  } | null>(null);

  useEffect(() => {
    if (!editingJob && (currentRole === 'farmer' || initialAgriMode)) {
      setJobCategory('agriculture');
      setProfession((prev) => (isAgricultureProfession(prev) ? prev : 'agri_farm_labour'));
    }
  }, [currentRole, initialAgriMode, editingJob]);

  useEffect(() => {
    let mounted = true;
    if (editingJob && (!editingJob.employerPhone || !editingJob.employerIdProof)) {
      void fetchJobPrivateContact(editingJob.id).then((priv) => {
        if (!mounted || !priv) return;
        if (priv.employerPhone) setEmployerPhone(priv.employerPhone);
        if (priv.employerIdProof) setEmployerIdProof(priv.employerIdProof);
        if (priv.employerAddress) setEmployerAddress(priv.employerAddress);
        if (priv.emergencyContactName) setEmergencyContactName(priv.emergencyContactName);
        if (priv.emergencyContactPhone) setEmergencyContactPhone(priv.emergencyContactPhone);
      });
    }
    return () => {
      mounted = false;
    };
  }, [editingJob]);

  const effectiveMapUrl =
    googleMapUrl.trim() || buildGoogleMapsLink(gpsLat, gpsLng, fullAddress);

  const handleDetectGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      return;
    }
    setGpsStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setGpsLat(lat);
        setGpsLng(lng);
        setGoogleMapUrl(buildGoogleMapsLink(lat, lng));
        setGpsStatus('locked');
      },
      () => {
        setGpsStatus('error');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const remainingSlots = Math.max(0, 6 - workplacePhotos.length);
      const selectedFiles = Array.from(files).slice(0, remainingSlots);
      const uploaded: string[] = [];
      for (const file of selectedFiles) {
        const res = await uploadWorkplacePhoto(draftJobId, file);
        uploaded.push(res.url);
      }
      setWorkplacePhotos((prev) => [...prev, ...uploaded].slice(0, 6));
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!/^https:\/\/[^\s]+$/i.test(trimmed)) {
      setPhotoError(
        isHi
          ? 'कृपया वैध HTTPS फोटो लिंक (https://...) दर्ज करें।'
          : 'Please enter a valid HTTPS photo URL (https://...).'
      );
      return;
    }
    setPhotoError(null);
    setWorkplacePhotos((prev) => [...prev, trimmed].slice(0, 6));
    setPhotoUrlInput('');
  };

  const togglePaymentMode = (mode: 'upi' | 'bank' | 'cash') => {
    setPaymentModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const renderFacilitySelector = (
    label: string,
    icon: React.ReactNode,
    value: FacilityStatus,
    onChange: (next: FacilityStatus) => void
  ) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
        {icon}
        <span>{label}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => onChange('free')}
          className={`py-1.5 px-2 rounded-lg font-bold border transition ${
            value === 'free'
              ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
          }`}
        >
          {f.statusFree}
        </button>
        <button
          type="button"
          onClick={() => onChange('paid')}
          className={`py-1.5 px-2 rounded-lg font-bold border transition ${
            value === 'paid'
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
          }`}
        >
          {f.statusPaid}
        </button>
        <button
          type="button"
          onClick={() => onChange('not_available')}
          className={`py-1.5 px-2 rounded-lg font-bold border transition ${
            value === 'not_available'
              ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          {f.statusNotAvailable}
        </button>
      </div>
    </div>
  );

  const validateRequiredFields = (): string[] => {
    const missing: string[] = [];
    if (!title.trim() || title.trim().length < 3) missing.push(f.jobTitleLabel.replace(' *', ''));
    if (!employerName.trim() || employerName.trim().length < 2)
      missing.push(f.employerNameLabel.replace(' *', ''));
    if (!employerPhone.trim() || employerPhone.trim().length < 6)
      missing.push(f.employerPhoneLabel.replace(' *', ''));
    if (!fullAddress.trim()) missing.push(f.fullAddressLabel.replace(' *', ''));
    if (!stateName.trim()) missing.push(f.stateLabel.replace(' *', ''));
    if (!district.trim()) missing.push(f.districtLabel.replace(' *', ''));
    if (!villageOrCity.trim()) missing.push(f.villageCityLabel.replace(' *', ''));
    if (!Number.isFinite(Number(salaryDaily)) || Number(salaryDaily) <= 0)
      missing.push(f.dailyLabel.replace(' *', ''));
    if (!vacancies || Number(vacancies) < 1)
      missing.push(f.vacanciesLabel.replace(' *', ''));
    if (!workingHours.trim()) missing.push(f.workHoursLabel.replace(' *', ''));
    if (!paymentDate.trim()) missing.push(f.paymentDateLabel.replace(' *', ''));
    if (paymentModes.length === 0) missing.push(f.paymentModesLabel.replace(' *', ''));
    if (!riskNotes.trim()) missing.push(f.riskNotesLabel.replace(' *', ''));
    if (!weeklyHoliday.trim()) missing.push(f.weeklyHolidayLabel.replace(' *', ''));
    if (!legalConfirmed) missing.push('Legal Declaration');
    return missing;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = validateRequiredFields();
    if (missing.length > 0) {
      setMissingFields(missing);
      return;
    }
    setMissingFields([]);
    setSubmitting(true);

    const resolvedCategory =
      jobCategory === 'agriculture' || isAgricultureProfession(profession) || currentRole === 'farmer'
        ? 'agriculture'
        : 'general';

    const parsedWeekly = salaryWeekly.trim() ? Number(salaryWeekly) : undefined;
    const parsedMonthly = salaryMonthly.trim()
      ? Number(salaryMonthly)
      : Math.round(Number(salaryDaily) * 26);
    const parsedHourly = salaryHourly.trim() ? Number(salaryHourly) : undefined;

    const formattedDisplayAddress = [
      fullAddress.trim(),
      villageOrCity.trim(),
      blockName.trim() ? `Block: ${blockName.trim()}` : '',
      panchayatName.trim() ? `Panchayat: ${panchayatName.trim()}` : '',
      district.trim(),
      stateName.trim(),
      pinCode.trim() ? `PIN ${pinCode.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const anyPaidFacility = Object.values(facilities).some((v) => v === 'paid');

    const jobPayload: Job = {
      id: draftJobId,
      status: editingJob?.status || 'open',
      category: resolvedCategory,
      workDate: workDate || undefined,
      cropOrFarmInfo: cropOrFarmInfo.trim() || undefined,
      title: title.trim(),
      titleHi: title.trim(),
      profession,
      skillType,
      employerId: editingJob?.employerId || 'current_employer',
      employerName: employerName.trim(),
      employerRole:
        editingJob?.employerRole ||
        (currentRole === 'workshop_owner'
          ? 'contractor'
          : currentRole === 'company' ||
            currentRole === 'contractor' ||
            currentRole === 'homeowner' ||
            currentRole === 'farmer'
          ? currentRole
          : resolvedCategory === 'agriculture'
          ? 'farmer'
          : 'homeowner'),
      employerVerified: editingJob
        ? Boolean(editingJob.employerVerified)
        : Boolean(userIdentityVerified || userMobileVerified),
      employerRating: editingJob?.employerRating || 4.8,
      employerPhone: employerPhone.trim(),
      employerIdProof: employerIdProof.trim() || 'Platform KYC',
      employerAddress: employerAddress.trim() || formattedDisplayAddress,
      workplaceRiskLevel: riskLevel,
      workplaceRiskNotes: riskNotes.trim(),
      safetyGearProvided: safetyEquipmentProvided,
      accidentInsuranceAvailable,
      insurancePolicyDetails: accidentInsuranceAvailable
        ? insurancePolicyDetails.trim() || 'Accident Insurance Active'
        : isHi
        ? 'दुर्घटना बीमा उपलब्ध नहीं — नियोक्ता की सीधी कानूनी जिम्मेदारी'
        : 'No Accident Insurance — Direct employer legal responsibility',
      paymentSchedule: `${paymentDate.trim()} (${paymentModes.map((m) => m.toUpperCase()).join('/')})`,
      requiredSkills: requiredSkills.trim() || getProfessionLabel(profession, language),
      facilityConditions:
        facilities.paidChargesNote?.trim() ||
        (anyPaidFacility
          ? isHi
            ? 'कुछ सुविधाएँ सशुल्क (Paid) हैं — विवरण देखें।'
            : 'Some facilities are Paid — see facility breakdown.'
          : isHi
          ? 'सभी चयनित सुविधाएँ मुफ़्त (Free) उपलब्ध हैं।'
          : 'Selected facilities are provided Free on site.'),
      salaryDaily: Number(salaryDaily),
      salaryWeekly: parsedWeekly,
      salaryMonthly: parsedMonthly,
      salaryHourly: parsedHourly,
      workingHours: workingHours.trim(),
      weeklyHoliday: weeklyHoliday.trim(),
      overtimeRate: overtimeAvailable ? overtimeRate.trim() || 'As per extra hours' : 'No Overtime',
      perks: {
        food: facilities.food !== 'not_available',
        accommodation: facilities.stay !== 'not_available',
        drinkingWater: facilities.cleanWater !== 'not_available',
        electricity: facilities.electricity !== 'not_available',
        bathroom: facilities.bathroom !== 'not_available',
        toiletAccess: facilities.toilet !== 'not_available',
        bedProvided: facilities.bedding !== 'not_available',
        travelAllowance:
          travelFareStatus === 'not_available' ? 0 : Math.max(0, Number(travelAllowanceAmount) || 0),
        pf: pfStatus !== 'not_available',
        esic: esicStatus !== 'not_available' || accidentInsuranceAvailable,
        medical: medicalStatus !== 'not_available' || facilities.medical !== 'not_available',
      },
      location: {
        lat: Number(gpsLat) || 28.6139,
        lng: Number(gpsLng) || 77.209,
        address: formattedDisplayAddress,
        distanceKm: editingJob?.location.distanceKm || 0.5,
      },
      workplaceAddress: {
        fullAddress: fullAddress.trim(),
        state: stateName.trim(),
        district: district.trim(),
        block: blockName.trim() || undefined,
        panchayat: panchayatName.trim() || undefined,
        villageOrCity: villageOrCity.trim(),
        pinCode: pinCode.trim() || undefined,
        googleMapUrl: effectiveMapUrl,
      },
      workplacePhotos: workplacePhotos.length > 0 ? workplacePhotos : undefined,
      facilities,
      paymentDetails: {
        daily: Number(salaryDaily),
        weekly: parsedWeekly,
        monthly: parsedMonthly,
        hourly: parsedHourly,
        overtimeAvailable,
        overtimeRate: overtimeAvailable ? overtimeRate.trim() : undefined,
        advanceAvailable,
        advanceDetails: advanceAvailable ? advanceDetails.trim() : undefined,
        paymentDate: paymentDate.trim(),
        paymentModes,
      },
      safetyDetails: {
        riskLevel,
        riskNotes: riskNotes.trim(),
        safetyEquipmentProvided,
        safetyEquipmentList: safetyEquipmentProvided ? safetyEquipmentList.trim() : undefined,
        firstAidAvailable,
        emergencyContactName: emergencyContactName.trim() || undefined,
        emergencyContactPhone: emergencyContactPhone.trim() || undefined,
        accidentInsuranceAvailable,
        insurancePolicyDetails: accidentInsuranceAvailable
          ? insurancePolicyDetails.trim()
          : undefined,
        safetyTrainingProvided,
        safetyTrainingDetails: safetyTrainingProvided ? safetyTrainingDetails.trim() : undefined,
      },
      labourBenefits: {
        pfStatus,
        esicStatus,
        medicalStatus,
        weeklyHoliday: weeklyHoliday.trim(),
        bonusOrIncentive,
        paidLeave,
        travelFareStatus,
        otherBenefitsNote: otherBenefitsNote.trim() || undefined,
      },
      genderFacilities: {
        hiringPreference,
        menVacancies: menVacancies.trim() ? Number(menVacancies) : undefined,
        womenVacancies: womenVacancies.trim() ? Number(womenVacancies) : undefined,
        separateWomenToilet,
        separateWomenBathroom,
        separateWomenStay,
        womenNightSafetyTransport,
        femaleSupervisorAvailable,
        separateMenToilet,
        separateMenBathroom,
        separateMenStay,
      },
      employerVerification: {
        mobileOtpVerified: Boolean(userMobileVerified),
        identityVerified: Boolean(userIdentityVerified),
        companyDetailsVerified: Boolean(employerName.trim() && employerPhone.trim()),
        workplaceVerified: Boolean(fullAddress.trim() && district.trim() && stateName.trim()),
        workplaceVerificationMethod:
          gpsStatus === 'locked' ? 'Live GPS + Address Verified' : 'Address + Map Pin Added',
      },
      description:
        description.trim() ||
        `${title.trim()} (${formattedDisplayAddress}) — ₹${salaryDaily}/day`,
      descriptionHi:
        description.trim() ||
        `${title.trim()} (${formattedDisplayAddress}) — ₹${salaryDaily}/दिन`,
      vacancies: Number(vacancies),
      filledVacancies: editingJob?.filledVacancies || 0,
      interviewDetails: interviewDetails.trim(),
      interviewDetailsHi: interviewDetails.trim(),
      urgent,
      createdAt: editingJob?.createdAt || new Date().toISOString().split('T')[0],
      sourceLanguage: language,
      translations: {
        ...(editingJob?.translations || {}),
        [language]: {
          title: title.trim(),
          description: description.trim(),
          interviewDetails: interviewDetails.trim(),
        },
      },
    };

    try {
      const result = editingJob
        ? await updateJobInFirebase(jobPayload)
        : await publishJobToFirebase(jobPayload);
      setSaveFeedback({
        message: result.savedToCloud ? f.savedCloudNote : f.savedLocalNote,
        cloud: result.savedToCloud,
      });
      onJobPosted(result.job, {
        isEdit: Boolean(editingJob),
        savedToCloud: result.savedToCloud,
      });
    } catch (err) {
      setSaveFeedback({
        message:
          err instanceof Error
            ? err.message
            : isHi
            ? 'जॉब सेव करने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Failed to save job posting. Please try again.',
        cloud: false,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const sectionTabs: { key: SectionKey; label: string; icon: React.ReactNode }[] = [
    { key: 'basic', label: f.secBasic, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { key: 'verification', label: f.secVerification, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { key: 'address', label: f.secAddress, icon: <MapPin className="w-3.5 h-3.5" /> },
    { key: 'salary', label: f.secSalary, icon: <IndianRupee className="w-3.5 h-3.5" /> },
    { key: 'facilities', label: f.secFacilities, icon: <Home className="w-3.5 h-3.5" /> },
    { key: 'gender', label: f.secGender, icon: <Users className="w-3.5 h-3.5" /> },
    { key: 'safety', label: f.secSafety, icon: <HardHat className="w-3.5 h-3.5" /> },
    { key: 'benefits', label: f.secBenefits, icon: <Award className="w-3.5 h-3.5" /> },
  ];

  const currentIdx = SECTION_ORDER.indexOf(activeSection);
  const progressPct = Math.round(((currentIdx + 1) / SECTION_ORDER.length) * 100);

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-[11px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider">
              {currentRole.toUpperCase()}
            </span>
            <span className="bg-white/10 text-white text-[11px] px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1">
              <Languages className="w-3.5 h-3.5 text-emerald-300" />
              {langMeta.nativeName}
            </span>
          </div>
          {editingJob && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition"
            >
              <X className="w-3.5 h-3.5" /> {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
          )}
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-black">
            {editingJob ? f.editTitle : f.formTitle}
          </h2>
          <p className="text-xs text-emerald-100 mt-1">{f.formSubtitle}</p>
        </div>

        {/* Step Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-[11px] text-emerald-200 font-semibold">
            <span>
              {currentIdx + 1} / {SECTION_ORDER.length} •{' '}
              {sectionTabs[currentIdx]?.label}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="w-full bg-white/15 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-400 h-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Mobile Section Selector */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2.5 flex gap-1.5 overflow-x-auto">
        {sectionTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveSection(tab.key)}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 border transition ${
              activeSection === tab.key
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
        {saveFeedback && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs font-semibold">{saveFeedback.message}</div>
          </div>
        )}

        {missingFields.length > 0 && (
          <div className="bg-rose-50 border border-rose-300 text-rose-900 p-4 rounded-2xl space-y-1.5">
            <div className="font-bold text-xs flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>{f.missingRequiredBanner}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {missingFields.map((mf) => (
                <span
                  key={mf}
                  className="bg-white border border-rose-200 text-rose-800 px-2 py-0.5 rounded-md text-[11px] font-bold"
                >
                  • {mf}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 1: JOB BASICS */}
        {activeSection === 'basic' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-700" />
                {f.secBasic}
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                * {f.requiredBadge}
              </span>
            </div>

            {/* Category Switch */}
            <div className="bg-lime-50 border border-lime-200 rounded-2xl p-3 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setJobCategory('general');
                  if (isAgricultureProfession(profession)) setProfession('electrician');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                  jobCategory === 'general'
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                🧰 {agriUi.allJobsTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJobCategory('agriculture');
                  if (!isAgricultureProfession(profession)) setProfession('agri_farm_labour');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold border transition flex items-center justify-center gap-1 ${
                  jobCategory === 'agriculture'
                    ? 'bg-lime-700 text-white border-lime-700 shadow'
                    : 'bg-white text-lime-950 border-lime-300'
                }`}
              >
                <Sprout className="w-3.5 h-3.5" /> {agriUi.agriCategoryTab}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.jobTitleLabel}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isHi
                      ? 'जैसे: साइट इलेक्ट्रीशियन / राजमिस्त्री चाहिए'
                      : 'e.g. Site Electrician / Mason Needed'
                  }
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.professionLabel}
                </label>
                <select
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {jobCategory === 'agriculture'
                    ? AGRICULTURE_TASKS.map((task) => (
                        <option key={task.id} value={task.id}>
                          {task.emoji} {getProfessionLabel(task.id, language)}
                        </option>
                      ))
                    : PROFESSIONS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {getProfessionLabel(p.id, language)} ({p.nameEn})
                        </option>
                      ))}
                </select>
              </div>
            </div>

            {/* Skill Type */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                {t.workerSkillType}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['skilled', 'semi-skilled', 'unskilled'] as const).map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => setSkillType(sk)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      skillType === sk
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {sk === 'skilled'
                      ? t.skilled
                      : sk === 'semi-skilled'
                      ? t.semiSkilled
                      : t.unskilled}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.vacanciesLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  value={vacancies}
                  onChange={(e) => setVacancies(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-sm font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.workHoursLabel}
                </label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  placeholder="9 AM - 6 PM"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.startDateLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="date"
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            {jobCategory === 'agriculture' && (
              <div>
                <label className="block text-xs font-bold text-emerald-900 mb-1 flex items-center justify-between">
                  <span>{agriUi.cropAreaLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={cropOrFarmInfo}
                  onChange={(e) => setCropOrFarmInfo(e.target.value)}
                  placeholder={isHi ? 'जैसे: 10 एकड़ गेहूँ / धान खेत' : 'e.g. 10 Acres Wheat / Farm'}
                  className="w-full bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{f.requiredSkillsLabel}</span>
                <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
              </label>
              <input
                type="text"
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
                placeholder={isHi ? 'जैसे: वायरिंग, पाइप फिटिंग' : 'e.g. House wiring, Panel fitting'}
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{f.descriptionLabel}</span>
                <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isHi ? 'काम से जुड़े अन्य विवरण लिखें...' : 'Add work details or notes...'}
                className="w-full bg-slate-50 border border-slate-300 p-3 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{f.interviewLabel}</span>
                <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
              </label>
              <input
                type="text"
                value={interviewDetails}
                onChange={(e) => setInterviewDetails(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <label className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs font-bold text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => setUrgent(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded"
              />
              <span>🔥 {f.markUrgentLabel}</span>
            </label>
          </div>
        )}

        {/* SECTION 2: EMPLOYER VERIFICATION */}
        {activeSection === 'verification' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <IdCard className="w-4 h-4 text-blue-700" />
              {f.verifTitle}
            </h3>

            {/* Live Verification Checklist Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div
                  className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold ${
                    userMobileVerified
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-blue-200 text-slate-700'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 flex-shrink-0 ${
                      userMobileVerified ? 'text-emerald-600' : 'text-amber-500'
                    }`}
                  />
                  <span>{userMobileVerified ? f.otpVerifiedLabel : f.otpPendingLabel}</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold ${
                    userIdentityVerified
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-blue-200 text-slate-700'
                  }`}
                >
                  <ShieldCheck
                    className={`w-4 h-4 flex-shrink-0 ${
                      userIdentityVerified ? 'text-emerald-600' : 'text-amber-500'
                    }`}
                  />
                  <span>
                    {userIdentityVerified ? f.identityVerifiedLabel : f.identityPendingLabel}
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold ${
                    employerName.trim() && employerPhone.trim()
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-blue-200 text-slate-700'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span>{f.companyVerifiedLabel}</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold ${
                    fullAddress.trim() && district.trim() && stateName.trim()
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-blue-200 text-slate-700'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{f.workplaceVerifiedLabel}</span>
                </div>
              </div>

              {onOpenVerificationCenter && (
                <button
                  type="button"
                  onClick={onOpenVerificationCenter}
                  className="w-full py-2 px-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{f.openVerifCenterBtn}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.employerNameLabel}
                </label>
                <input
                  type="text"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{f.employerPhoneLabel}</span>
                </label>
                <input
                  type="tel"
                  value={employerPhone}
                  onChange={(e) => setEmployerPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.employerIdLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={employerIdProof}
                  onChange={(e) => setEmployerIdProof(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.employerOfficeAddrLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={employerAddress}
                  onChange={(e) => setEmployerAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: WORKPLACE, ADDRESS, GPS, MAP & PHOTOS */}
        {activeSection === 'address' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-700" />
              {f.addrTitle}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {f.fullAddressLabel}
              </label>
              <input
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder={isHi ? 'मकान/प्लॉट नंबर, गली, मुख्य मार्ग, क्षेत्र...' : 'Plot/Site No, Street, Landmark...'}
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.stateLabel}
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.districtLabel}
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.blockLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={blockName}
                  onChange={(e) => setBlockName(e.target.value)}
                  placeholder={isHi ? 'ब्लॉक / तहसील' : 'Block / Tehsil'}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.panchayatLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={panchayatName}
                  onChange={(e) => setPanchayatName(e.target.value)}
                  placeholder={isHi ? 'ग्राम पंचायत / वार्ड' : 'Gram Panchayat / Ward'}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.villageCityLabel}
                </label>
                <input
                  type="text"
                  value={villageOrCity}
                  onChange={(e) => setVillageOrCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.pinCodeLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="201301"
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Live GPS + Google Map Box */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Crosshair className="w-4 h-4 text-emerald-700" />
                  <span>{f.gpsLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>
                    {gpsStatus === 'detecting'
                      ? isHi
                        ? 'GPS खोजा जा रहा है...'
                        : 'Detecting...'
                      : f.detectGpsBtn}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={gpsLat}
                    onChange={(e) => setGpsLat(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-200 px-3 py-2 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={gpsLng}
                    onChange={(e) => setGpsLng(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-200 px-3 py-2 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-emerald-900 mb-1 flex items-center justify-between">
                  <span>{f.googleMapLabel}</span>
                  <span className="text-[10px] text-emerald-700">{f.optionalBadge}</span>
                </label>
                <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                  <input
                    type="url"
                    value={googleMapUrl}
                    onChange={(e) => setGoogleMapUrl(e.target.value)}
                    placeholder={effectiveMapUrl}
                    className="flex-1 bg-white border border-emerald-200 px-3 py-2 rounded-xl text-xs"
                  />
                  <a
                    href={effectiveMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{f.openMapBtn}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Workplace Photos */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-emerald-700" />
                  <span>{f.photosLabel}</span>
                  <span className="text-[10px] text-slate-400 font-medium">({f.optionalBadge})</span>
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleUploadPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto || workplacePhotos.length >= 6}
                  onClick={() => photoInputRef.current?.click()}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? '...' : f.uploadPhotoBtn}</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold whitespace-nowrap"
                >
                  {f.addPhotoUrlBtn}
                </button>
              </div>

              {photoError && (
                <p className="text-[11px] font-bold text-rose-700">{photoError}</p>
              )}

              {workplacePhotos.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                  {workplacePhotos.map((src, i) => (
                    <div
                      key={`${src.slice(0, 32)}_${i}`}
                      className="relative group rounded-xl overflow-hidden border border-slate-300 aspect-square bg-white"
                    >
                      <img
                        src={src}
                        alt={`Workplace ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setWorkplacePhotos((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full shadow"
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 4: SALARY & PAYMENT */}
        {activeSection === 'salary' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-700" />
              {f.salaryTitle}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {f.dailyLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  value={salaryDaily}
                  onChange={(e) => setSalaryDaily(Number(e.target.value))}
                  className="w-full bg-emerald-50 border border-emerald-300 px-3 py-2.5 rounded-xl text-sm font-black text-emerald-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.weeklyLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={salaryWeekly}
                  onChange={(e) => setSalaryWeekly(e.target.value)}
                  placeholder="5500"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.monthlyLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={salaryMonthly}
                  onChange={(e) => setSalaryMonthly(e.target.value)}
                  placeholder="25500"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.hourlyLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={salaryHourly}
                  onChange={(e) => setSalaryHourly(e.target.value)}
                  placeholder="120"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overtimeAvailable}
                    onChange={(e) => setOvertimeAvailable(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded"
                  />
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>{f.overtimeAvailLabel}</span>
                </label>
                {overtimeAvailable && (
                  <input
                    type="text"
                    value={overtimeRate}
                    onChange={(e) => setOvertimeRate(e.target.value)}
                    placeholder={f.overtimeRateLabel}
                    className="w-full bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs font-semibold"
                  />
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={advanceAvailable}
                    onChange={(e) => setAdvanceAvailable(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded"
                  />
                  <IndianRupee className="w-4 h-4 text-emerald-700" />
                  <span>{f.advanceAvailLabel}</span>
                </label>
                {advanceAvailable && (
                  <input
                    type="text"
                    value={advanceDetails}
                    onChange={(e) => setAdvanceDetails(e.target.value)}
                    placeholder={f.advanceDetailsLabel}
                    className="w-full bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs font-semibold"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {f.paymentDateLabel}
              </label>
              <input
                type="text"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                placeholder={isHi ? 'जैसे: हर शनिवार / माह की 5 तारीख' : 'e.g. Every Saturday / 5th of Month'}
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                {f.paymentModesLabel}
              </label>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                {(
                  [
                    { id: 'upi', label: `📱 ${f.modeUpi}` },
                    { id: 'bank', label: `🏦 ${f.modeBank}` },
                    { id: 'cash', label: `💵 ${f.modeCash}` },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => togglePaymentMode(mode.id)}
                    className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                      paymentModes.includes(mode.id)
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: ACCOMMODATION & FACILITIES (Free / Paid / Not Available) */}
        {activeSection === 'facilities' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Home className="w-4 h-4 text-blue-700" />
                {f.facilitiesTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{f.facilitiesHint}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {renderFacilitySelector(
                f.facStay,
                <Home className="w-3.5 h-3.5 text-blue-600" />,
                facilities.stay,
                (v) => setFacilities((prev) => ({ ...prev, stay: v }))
              )}
              {renderFacilitySelector(
                f.facFood,
                <Utensils className="w-3.5 h-3.5 text-amber-600" />,
                facilities.food,
                (v) => setFacilities((prev) => ({ ...prev, food: v }))
              )}
              {renderFacilitySelector(
                f.facWater,
                <Droplets className="w-3.5 h-3.5 text-cyan-600" />,
                facilities.cleanWater,
                (v) => setFacilities((prev) => ({ ...prev, cleanWater: v }))
              )}
              {renderFacilitySelector(
                f.facElectricity,
                <Zap className="w-3.5 h-3.5 text-yellow-600" />,
                facilities.electricity,
                (v) => setFacilities((prev) => ({ ...prev, electricity: v }))
              )}
              {renderFacilitySelector(
                f.facBathroom,
                <Bath className="w-3.5 h-3.5 text-purple-600" />,
                facilities.bathroom,
                (v) => setFacilities((prev) => ({ ...prev, bathroom: v }))
              )}
              {renderFacilitySelector(
                f.facToilet,
                <Building2 className="w-3.5 h-3.5 text-teal-600" />,
                facilities.toilet,
                (v) => setFacilities((prev) => ({ ...prev, toilet: v }))
              )}
              {renderFacilitySelector(
                f.facBedding,
                <BedDouble className="w-3.5 h-3.5 text-indigo-600" />,
                facilities.bedding,
                (v) => setFacilities((prev) => ({ ...prev, bedding: v }))
              )}
              {renderFacilitySelector(
                f.facCharging,
                <SmartphoneCharging className="w-3.5 h-3.5 text-emerald-600" />,
                facilities.mobileCharging,
                (v) => setFacilities((prev) => ({ ...prev, mobileCharging: v }))
              )}
              {renderFacilitySelector(
                f.facMedical,
                <HeartPulse className="w-3.5 h-3.5 text-rose-600" />,
                facilities.medical,
                (v) => setFacilities((prev) => ({ ...prev, medical: v }))
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{f.paidNoteLabel}</span>
                <span className="text-[10px] text-slate-400 font-medium">{f.optionalBadge}</span>
              </label>
              <input
                type="text"
                value={facilities.paidChargesNote || ''}
                onChange={(e) =>
                  setFacilities((prev) => ({ ...prev, paidChargesNote: e.target.value }))
                }
                placeholder={
                  isHi
                    ? 'जैसे: कैंटीन भोजन ₹50/थाली या कमरा किराया ₹500/माह'
                    : 'e.g. Canteen meal ₹50/plate or room ₹500/month'
                }
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>
          </div>
        )}

        {/* SECTION 6: WOMEN & MEN SEPARATE FACILITIES */}
        {activeSection === 'gender' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-700" />
              {f.genderTitle}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                {f.hiringPrefLabel}
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { id: 'both', label: f.prefBoth },
                    { id: 'men_only', label: f.prefMen },
                    { id: 'women_only', label: f.prefWomen },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHiringPreference(opt.id)}
                    className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                      hiringPreference === opt.id
                        ? 'bg-purple-700 text-white border-purple-700 shadow'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.menCountLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={menVacancies}
                  onChange={(e) => setMenVacancies(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.womenCountLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={womenVacancies}
                  onChange={(e) => setWomenVacancies(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 rounded-xl text-xs font-semibold"
                />
              </div>
            </div>

            {/* Women Separate Facilities */}
            <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-black text-purple-950 uppercase tracking-wider">
                👩 {isHi ? 'महिला श्रमिकों के लिए अलग सुविधाएँ' : 'Women Separate Facilities'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {renderFacilitySelector(
                  f.womenToiletLabel,
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />,
                  separateWomenToilet,
                  setSeparateWomenToilet
                )}
                {renderFacilitySelector(
                  f.womenBathroomLabel,
                  <Bath className="w-3.5 h-3.5 text-purple-600" />,
                  separateWomenBathroom,
                  setSeparateWomenBathroom
                )}
                {renderFacilitySelector(
                  f.womenStayLabel,
                  <Home className="w-3.5 h-3.5 text-purple-600" />,
                  separateWomenStay,
                  setSeparateWomenStay
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                <label className="flex items-center gap-2 bg-white border border-purple-200 rounded-xl p-2.5 font-bold text-purple-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={womenNightSafetyTransport}
                    onChange={(e) => setWomenNightSafetyTransport(e.target.checked)}
                    className="w-4 h-4 accent-purple-700 rounded"
                  />
                  <span>{f.womenNightSafetyLabel}</span>
                </label>
                <label className="flex items-center gap-2 bg-white border border-purple-200 rounded-xl p-2.5 font-bold text-purple-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={femaleSupervisorAvailable}
                    onChange={(e) => setFemaleSupervisorAvailable(e.target.checked)}
                    className="w-4 h-4 accent-purple-700 rounded"
                  />
                  <span>{f.femaleSupervisorLabel}</span>
                </label>
              </div>
            </div>

            {/* Men Separate Facilities */}
            <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-black text-blue-950 uppercase tracking-wider">
                👨 {isHi ? 'पुरुष श्रमिकों के लिए अलग सुविधाएँ' : 'Men Separate Facilities'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {renderFacilitySelector(
                  f.menToiletLabel,
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />,
                  separateMenToilet,
                  setSeparateMenToilet
                )}
                {renderFacilitySelector(
                  f.menBathroomLabel,
                  <Bath className="w-3.5 h-3.5 text-blue-600" />,
                  separateMenBathroom,
                  setSeparateMenBathroom
                )}
                {renderFacilitySelector(
                  f.menStayLabel,
                  <Home className="w-3.5 h-3.5 text-blue-600" />,
                  separateMenStay,
                  setSeparateMenStay
                )}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 7: WORKER SAFETY */}
        {activeSection === 'safety' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <HardHat className="w-4 h-4 text-amber-600" />
              {f.safetyTitle}
            </h3>

            {/* Risk Level */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
              <label className="block text-xs font-bold text-amber-950">
                {f.riskLevelLabel}
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setRiskLevel('low')}
                  className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                    riskLevel === 'low'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                      : 'bg-white text-slate-700 border-amber-200'
                  }`}
                >
                  🟢 {f.riskLow}
                </button>
                <button
                  type="button"
                  onClick={() => setRiskLevel('medium')}
                  className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                    riskLevel === 'medium'
                      ? 'bg-amber-600 text-white border-amber-600 shadow'
                      : 'bg-white text-slate-700 border-amber-200'
                  }`}
                >
                  🟡 {f.riskMedium}
                </button>
                <button
                  type="button"
                  onClick={() => setRiskLevel('high')}
                  className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                    riskLevel === 'high'
                      ? 'bg-rose-700 text-white border-rose-700 shadow'
                      : 'bg-white text-slate-700 border-amber-200'
                  }`}
                >
                  🔴 {f.riskHigh}
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-950 mb-1">
                  {f.riskNotesLabel}
                </label>
                <input
                  type="text"
                  value={riskNotes}
                  onChange={(e) => setRiskNotes(e.target.value)}
                  className="w-full bg-white border border-amber-200 px-3 py-2 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Safety Equipment, First Aid, Training */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyEquipmentProvided}
                    onChange={(e) => setSafetyEquipmentProvided(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded"
                  />
                  <span>🪖 {f.safetyEquipLabel}</span>
                </label>
                {safetyEquipmentProvided && (
                  <input
                    type="text"
                    value={safetyEquipmentList}
                    onChange={(e) => setSafetyEquipmentList(e.target.value)}
                    placeholder={f.safetyEquipListLabel}
                    className="w-full bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs"
                  />
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safetyTrainingProvided}
                    onChange={(e) => setSafetyTrainingProvided(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded"
                  />
                  <span>📘 {f.safetyTrainingLabel}</span>
                </label>
                {safetyTrainingProvided && (
                  <input
                    type="text"
                    value={safetyTrainingDetails}
                    onChange={(e) => setSafetyTrainingDetails(e.target.value)}
                    placeholder={f.safetyTrainingDetailsLabel}
                    className="w-full bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-bold text-emerald-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={firstAidAvailable}
                  onChange={(e) => setFirstAidAvailable(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded"
                />
                <HeartPulse className="w-4 h-4 text-rose-600" />
                <span>{f.firstAidLabel}</span>
              </label>

              <label className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-bold text-emerald-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accidentInsuranceAvailable}
                  onChange={(e) => setAccidentInsuranceAvailable(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded"
                />
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>{f.accidentInsLabel}</span>
              </label>
            </div>

            {accidentInsuranceAvailable && (
              <div>
                <label className="block text-xs font-bold text-emerald-950 mb-1 flex items-center justify-between">
                  <span>{f.insuranceDetailsLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={insurancePolicyDetails}
                  onChange={(e) => setInsurancePolicyDetails(e.target.value)}
                  className="w-full bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl text-xs font-medium"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.emergencyContactNameLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="text"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder={isHi ? 'साइट सुरक्षा अधिकारी / सुपरवाइज़र' : 'Site Safety Supervisor'}
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{f.emergencyContactPhoneLabel}</span>
                  <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                </label>
                <input
                  type="tel"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 8: LABOUR BENEFITS (PF, ESIC, Medical, Holiday, Bonus, Leave, TA) */}
        {activeSection === 'benefits' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-700" />
              {f.benefitsTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {renderFacilitySelector(
                f.pfLabel,
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />,
                pfStatus,
                setPfStatus
              )}
              {renderFacilitySelector(
                f.esicLabel,
                <HeartPulse className="w-3.5 h-3.5 text-rose-600" />,
                esicStatus,
                setEsicStatus
              )}
              {renderFacilitySelector(
                f.medicalBenLabel,
                <HeartPulse className="w-3.5 h-3.5 text-teal-600" />,
                medicalStatus,
                setMedicalStatus
              )}
              {renderFacilitySelector(
                f.travelFareLabel,
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />,
                travelFareStatus,
                setTravelFareStatus
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-emerald-700" />
                  {f.weeklyHolidayLabel}
                </label>
                <input
                  type="text"
                  value={weeklyHoliday}
                  onChange={(e) => setWeeklyHoliday(e.target.value)}
                  placeholder="Sunday"
                  className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold"
                />
              </div>

              {travelFareStatus !== 'not_available' && (
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                    <span>{f.travelFareLabel} (₹)</span>
                    <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={travelAllowanceAmount}
                    onChange={(e) => setTravelAllowanceAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bonusOrIncentive}
                  onChange={(e) => setBonusOrIncentive(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded"
                />
                <span>🎁 {f.bonusLabel}</span>
              </label>
              <label className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paidLeave}
                  onChange={(e) => setPaidLeave(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded"
                />
                <span>🗓️ {f.paidLeaveLabel}</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>{f.otherBenefitsLabel}</span>
                <span className="text-[10px] text-slate-400">{f.optionalBadge}</span>
              </label>
              <input
                type="text"
                value={otherBenefitsNote}
                onChange={(e) => setOtherBenefitsNote(e.target.value)}
                placeholder={isHi ? 'जैसे: त्योहार बोनस, मुफ्त यूनिफॉर्म' : 'e.g. Festival bonus, free uniform'}
                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
              />
            </div>

            <label className="flex items-start gap-2.5 bg-slate-900 text-slate-100 rounded-2xl p-3.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={legalConfirmed}
                onChange={(e) => setLegalConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-emerald-500 rounded flex-shrink-0"
              />
              <span className="leading-relaxed">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400 inline mr-1" />
                {f.legalDeclText}
              </span>
            </label>
          </div>
        )}

        {/* Section Step Footer & Publish CTA */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => setActiveSection(SECTION_ORDER[currentIdx - 1])}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{isHi ? 'पिछला' : 'Prev'}</span>
            </button>
            <button
              type="button"
              disabled={currentIdx >= SECTION_ORDER.length - 1}
              onClick={() => setActiveSection(SECTION_ORDER[currentIdx + 1])}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-blue-100 hover:bg-blue-200 disabled:opacity-40 text-blue-900 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
            >
              <span>{isHi ? 'अगला भाग' : 'Next'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl font-black text-sm shadow-lg transition flex items-center justify-center gap-2"
          >
            {editingJob ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            <span>
              {submitting
                ? f.savingBtn
                : editingJob
                ? f.saveChangesBtn
                : f.publishJobBtn}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
