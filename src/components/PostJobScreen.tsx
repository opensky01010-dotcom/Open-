import React, { useState, useEffect } from 'react';
import { Job, Language, UserRole } from '../types';
import { PROFESSIONS } from '../data/mockData';
import {
  AGRICULTURE_TASKS,
  getAgriUiStrings,
  isAgricultureProfession,
} from '../data/agricultureData';
import { getLanguageMeta } from '../data/languages';
import { getTranslations, getProfessionLabel } from '../data/translations';
import {
  PlusCircle,
  CheckCircle,
  Utensils,
  Home,
  Droplets,
  Zap,
  Bath,
  ShieldCheck,
  HeartPulse,
  Languages,
  AlertTriangle,
  Phone,
  IdCard,
  ShieldAlert,
  HardHat,
  Sprout,
  Calendar,
} from 'lucide-react';

interface PostJobScreenProps {
  currentRole: UserRole;
  language: Language;
  initialAgriMode?: boolean;
  onJobPosted: (newJob: Job) => void;
}

export const PostJobScreen: React.FC<PostJobScreenProps> = ({
  currentRole,
  language,
  initialAgriMode = false,
  onJobPosted,
}) => {
  const t = getTranslations(language);
  const agriUi = getAgriUiStrings(language);
  const langMeta = getLanguageMeta(language);
  const isHi = language === 'hi';

  const defaultEmployerName =
    currentRole === 'company'
      ? 'Vikram Infra & Construction Pvt Ltd'
      : currentRole === 'contractor'
      ? 'Sunil Sharma Contractors'
      : currentRole === 'farmer'
      ? 'Chaudhary Harpal Singh (किसान)'
      : 'Anil Verma (Homeowner)';

  const [jobCategory, setJobCategory] = useState<'general' | 'agriculture'>(
    currentRole === 'farmer' || initialAgriMode ? 'agriculture' : 'general'
  );
  const [title, setTitle] = useState('');
  const [profession, setProfession] = useState(
    currentRole === 'farmer' || initialAgriMode ? 'agri_farm_labour' : 'electrician'
  );
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropOrFarmInfo, setCropOrFarmInfo] = useState('');
  const [skillType, setSkillType] = useState<'skilled' | 'unskilled' | 'semi-skilled'>('skilled');
  const [salaryDaily, setSalaryDaily] = useState(900);
  const [salaryMonthly, setSalaryMonthly] = useState(27000);
  const [vacancies, setVacancies] = useState(3);
  const [address, setAddress] = useState('Sector 62, Noida');
  const [workingHours, setWorkingHours] = useState('9 AM - 6 PM');
  const [paymentSchedule, setPaymentSchedule] = useState('हर दिन काम समाप्ति पर / साप्ताहिक शनिवार को (UPI/नकद)');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [facilityConditions, setFacilityConditions] = useState('साइट पर साफ पीने का पानी, बिजली और बाथरूम उपलब्ध (कोई छिपा शुल्क नहीं)');
  const [weeklyHoliday] = useState('Sunday');
  const [overtimeRate] = useState('₹150 / hour');
  const [description, setDescription] = useState('');
  const [interviewDetails, setInterviewDetails] = useState(
    'Walk-in interview at site office between 10 AM - 2 PM.'
  );
  const [urgent, setUrgent] = useState(true);

  // 1. Employer Identity & Contact
  const [employerName, setEmployerName] = useState(defaultEmployerName);
  const [employerPhone, setEmployerPhone] = useState('+91 98111 22334');
  const [employerIdProof, setEmployerIdProof] = useState(
    currentRole === 'company'
      ? 'GSTIN-07AAACV9876G1Z5'
      : currentRole === 'contractor'
      ? 'PAN / Contractor Reg #HR-441'
      : 'Aadhaar Verified (XXXX-XXXX-8888)'
  );
  const [employerAddress, setEmployerAddress] = useState('Sector 62, Noida, UP');

  // 2. Workplace Risk & Safety Gear
  const [workplaceRiskLevel, setWorkplaceRiskLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [workplaceRiskNotes, setWorkplaceRiskNotes] = useState(
    isHi
      ? 'सीढ़ी/ऊँचाई या मशीनरी कार्य — सुरक्षा हेलमेट और दस्ताने आवश्यक'
      : 'Ladder/elevation or power tool work — helmet and protective gloves required'
  );
  const [safetyGearProvided, setSafetyGearProvided] = useState(true);

  // 3. Accident Insurance Disclosure
  const [accidentInsuranceAvailable, setAccidentInsuranceAvailable] = useState<boolean>(false);
  const [insurancePolicyDetails, setInsurancePolicyDetails] = useState(
    'ESIC / Group Accident Policy (₹2,00,000 Coverage)'
  );
  const [legalConfirmed, setLegalConfirmed] = useState(true);

  // Perks
  const [food, setFood] = useState(true);
  const [accommodation, setAccommodation] = useState(true);
  const [drinkingWater, setDrinkingWater] = useState(true);
  const [electricity, setElectricity] = useState(true);
  const [bathroom, setBathroom] = useState(true);
  const [travelAllowance] = useState(1500);
  const [pf, setPf] = useState(true);
  const [esic, setEsic] = useState(false);
  const [medical, setMedical] = useState(true);

  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (currentRole === 'farmer' || initialAgriMode) {
      setJobCategory('agriculture');
      setProfession((prev) => (isAgricultureProfession(prev) ? prev : 'agri_farm_labour'));
    }
  }, [currentRole, initialAgriMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !employerName.trim() || !employerPhone.trim() || !legalConfirmed) return;

    const resolvedCategory =
      jobCategory === 'agriculture' || isAgricultureProfession(profession) || currentRole === 'farmer'
        ? 'agriculture'
        : 'general';

    const newJob: Job = {
      id: `job_${Date.now()}`,
      category: resolvedCategory,
      workDate: workDate || undefined,
      cropOrFarmInfo: cropOrFarmInfo.trim() || undefined,
      title,
      titleHi: title,
      profession,
      skillType,
      employerId: 'current_employer',
      employerName: employerName.trim(),
      employerRole:
        currentRole === 'company' ||
        currentRole === 'contractor' ||
        currentRole === 'homeowner' ||
        currentRole === 'farmer'
          ? currentRole
          : resolvedCategory === 'agriculture'
          ? 'farmer'
          : 'homeowner',
      employerVerified: true,
      employerRating: 4.8,
      employerPhone: employerPhone.trim(),
      employerIdProof: employerIdProof.trim() || 'ID Verified on Platform',
      employerAddress: employerAddress.trim() || address,
      workplaceRiskLevel,
      workplaceRiskNotes: workplaceRiskNotes.trim(),
      safetyGearProvided,
      accidentInsuranceAvailable,
      insurancePolicyDetails: accidentInsuranceAvailable
        ? insurancePolicyDetails.trim() || 'Employer Accident Insurance Active'
        : isHi
        ? 'दुर्घटना बीमा उपलब्ध नहीं — नियोक्ता की सीधी कानूनी जिम्मेदारी'
        : 'No Accident Insurance — Direct employer legal responsibility',
      paymentSchedule: paymentSchedule.trim(),
      requiredSkills: requiredSkills.trim() || profession,
      facilityConditions: facilityConditions.trim(),
      salaryDaily: Number(salaryDaily),
      salaryMonthly: Number(salaryMonthly),
      workingHours,
      weeklyHoliday,
      overtimeRate,
      perks: {
        food,
        accommodation,
        drinkingWater,
        electricity,
        bathroom,
        travelAllowance: Number(travelAllowance),
        pf,
        esic: esic || accidentInsuranceAvailable,
        medical,
      },
      location: {
        lat: 28.6139,
        lng: 77.209,
        address,
        distanceKm: 0.5,
      },
      description,
      descriptionHi: description,
      vacancies: Number(vacancies),
      filledVacancies: 0,
      interviewDetails,
      interviewDetailsHi: interviewDetails,
      urgent,
      createdAt: new Date().toISOString().split('T')[0],
      sourceLanguage: language,
      translations: {
        [language]: {
          title,
          description,
          interviewDetails,
        },
      },
    };

    onJobPosted(newJob);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-6 pb-20">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            {currentRole.toUpperCase()} PORTAL
          </span>
          <span className="bg-teal-50 text-teal-800 border border-teal-200 text-[11px] px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
            <Languages className="w-3.5 h-3.5" /> {langMeta.nativeName} → 22 Languages
          </span>
        </div>
        <h2 className="text-xl font-black text-slate-900 mt-2">{t.postNewJobTitle}</h2>
        <p className="text-xs text-slate-500 mt-1">{t.jobPublishedDesc}</p>
      </div>

      {/* Marketplace Role Notice */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {isHi
            ? 'Live Job एक जॉब मार्केटप्लेस प्लेटफ़ॉर्म है (स्वयं नियोक्ता नहीं)। काम देने वाले को अपनी सही पहचान, संपर्क नंबर, कार्यस्थल जोखिम और दुर्घटना बीमा की स्थिति स्पष्ट बताना अनिवार्य है।'
            : t.marketplaceDisclaimer}
        </p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-center space-x-3">
          <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-sm">{t.jobPublishedTitle}</h4>
            <p className="text-xs">{t.jobPublishedDesc}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Employer Identity & Contact Verification */}
        <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3">
          <h3 className="font-bold text-blue-950 text-sm flex items-center gap-1.5">
            <IdCard className="w-4 h-4 text-blue-700" />
            {t.employerIdentityTitle} *
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isHi ? 'काम देने वाले का नाम / कंपनी *' : 'Employer / Company Name *'}
              </label>
              <input
                type="text"
                required
                value={employerName}
                onChange={(e) => setEmployerName(e.target.value)}
                className="w-full bg-white border border-blue-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-blue-600" />
                {isHi ? 'संपर्क मोबाइल नंबर *' : 'Contact Phone Number *'}
              </label>
              <input
                type="tel"
                required
                value={employerPhone}
                onChange={(e) => setEmployerPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full bg-white border border-blue-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isHi ? 'पहचान / GST / लाइसेंस नंबर *' : 'ID / GST / Contractor License *'}
              </label>
              <input
                type="text"
                required
                value={employerIdProof}
                onChange={(e) => setEmployerIdProof(e.target.value)}
                className="w-full bg-white border border-blue-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isHi ? 'कार्यालय / मालिक का पता' : 'Employer / Office Address'}
              </label>
              <input
                type="text"
                value={employerAddress}
                onChange={(e) => setEmployerAddress(e.target.value)}
                className="w-full bg-white border border-blue-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Main Job Category Switch: General vs Agriculture & Farming */}
        <div className="bg-lime-50 border border-lime-200 rounded-2xl p-3.5 space-y-2.5">
          <label className="block text-xs font-bold text-lime-950 uppercase flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-emerald-700" />
            {isHi ? 'मुख्य कार्य श्रेणी चुनें (Main Job Category)' : 'Select Main Job Category'}
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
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
              className={`py-2.5 px-3 rounded-xl font-bold border transition ${
                jobCategory === 'agriculture'
                  ? 'bg-lime-700 text-white border-lime-700 shadow'
                  : 'bg-white text-lime-950 border-lime-300'
              }`}
            >
              🌾 {agriUi.agriCategoryTab}
            </button>
          </div>
        </div>

        {/* Basic Job Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.jobTitleEn} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                jobCategory === 'agriculture'
                  ? isHi
                    ? 'जैसे: धान रोपाई / फसल कटाई के लिए मजदूर चाहिए'
                    : 'e.g. Workers needed for crop sowing / tractor driving'
                  : 'e.g. Electrician needed / इलेक्ट्रीशियन चाहिए'
              }
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.professionType}
            </label>
            <select
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
            >
              {jobCategory === 'agriculture' ? (
                AGRICULTURE_TASKS.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.emoji} {getProfessionLabel(task.id, language)} ({task.labels.en})
                  </option>
                ))
              ) : (
                PROFESSIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {getProfessionLabel(p.id, language)} ({p.nameEn})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Agriculture-specific Date & Crop/Farm Size fields */}
        {jobCategory === 'agriculture' && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-emerald-950 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                {agriUi.workDateLabel} *
              </label>
              <input
                type="date"
                required
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                className="w-full bg-white border border-emerald-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-950 mb-1">
                {agriUi.cropAreaLabel}
              </label>
              <input
                type="text"
                value={cropOrFarmInfo}
                onChange={(e) => setCropOrFarmInfo(e.target.value)}
                placeholder={isHi ? 'जैसे: 10 एकड़ गेहूँ / सब्जी खेत' : 'e.g. 10 Acres Wheat / Dairy Farm'}
                className="w-full bg-white border border-emerald-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-900"
              />
            </div>
          </div>
        )}

        {/* Skill vs Unskilled selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
            {t.workerSkillType}
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSkillType('skilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'skilled'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {t.skilled}
            </button>
            <button
              type="button"
              onClick={() => setSkillType('semi-skilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'semi-skilled'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {t.semiSkilled}
            </button>
            <button
              type="button"
              onClick={() => setSkillType('unskilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'unskilled'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {t.unskilled}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.dailySalary} (₹)
            </label>
            <input
              type="number"
              value={salaryDaily}
              onChange={(e) => setSalaryDaily(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.monthlySalary} (₹)
            </label>
            <input
              type="number"
              value={salaryMonthly}
              onChange={(e) => setSalaryMonthly(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.vacanciesCount}
            </label>
            <input
              type="number"
              value={vacancies}
              onChange={(e) => setVacancies(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.workLocation} *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {t.workingHours}
            </label>
            <input
              type="text"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              placeholder="9 AM - 6 PM"
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
        </div>

        {/* Fixed Payment Date & Required Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {isHi ? 'भुगतान की तय तारीख / समय *' : 'Fixed Payment Date / Cycle *'}
            </label>
            <input
              type="text"
              required
              value={paymentSchedule}
              onChange={(e) => setPaymentSchedule(e.target.value)}
              placeholder={isHi ? 'जैसे: हर शनिवार / हर माह 5 तारीख' : 'e.g. Daily / Every Saturday / 5th of Month'}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              {isHi ? 'जरूरी कौशल (Required Skills)' : 'Required Skills'}
            </label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              placeholder={isHi ? 'जैसे: वायरिंग, पैनल फिटिंग' : 'e.g. Wiring, Panel Fitting'}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
            {isHi ? 'रहने, खाने और पानी की वास्तविक शर्तें' : 'Real Food, Water & Stay Conditions'}
          </label>
          <input
            type="text"
            value={facilityConditions}
            onChange={(e) => setFacilityConditions(e.target.value)}
            className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900"
          />
        </div>

        {/* 2. Workplace Risk Level & Safety Disclosure */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
          <h3 className="font-bold text-amber-950 text-sm flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            {t.workplaceRiskTitle} *
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setWorkplaceRiskLevel('low')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                workplaceRiskLevel === 'low'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                  : 'bg-white text-slate-700 border-amber-200'
              }`}
            >
              🟢 {t.riskLow}
            </button>
            <button
              type="button"
              onClick={() => setWorkplaceRiskLevel('medium')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                workplaceRiskLevel === 'medium'
                  ? 'bg-amber-600 text-white border-amber-600 shadow'
                  : 'bg-white text-slate-700 border-amber-200'
              }`}
            >
              🟡 {t.riskMedium}
            </button>
            <button
              type="button"
              onClick={() => setWorkplaceRiskLevel('high')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                workplaceRiskLevel === 'high'
                  ? 'bg-rose-600 text-white border-rose-600 shadow'
                  : 'bg-white text-slate-700 border-amber-200'
              }`}
            >
              🔴 {t.riskHigh}
            </button>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-amber-900 mb-1">
              {isHi
                ? 'कार्यस्थल के संभावित खतरे व सुरक्षा निर्देश (Risk Details) *'
                : 'Workplace Hazards & Safety Instructions *'}
            </label>
            <input
              type="text"
              required
              value={workplaceRiskNotes}
              onChange={(e) => setWorkplaceRiskNotes(e.target.value)}
              className="w-full bg-white border border-amber-200 px-3 py-2 rounded-xl text-xs font-medium text-slate-900"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer">
            <input
              type="checkbox"
              checked={safetyGearProvided}
              onChange={(e) => setSafetyGearProvided(e.target.checked)}
              className="w-4 h-4 accent-amber-700 rounded"
            />
            <HardHat className="w-4 h-4 text-amber-700" />
            <span>
              {isHi
                ? 'सुरक्षा उपकरण (हेलमेट / दस्ताने / जूते / बेल्ट) साइट पर उपलब्ध हैं'
                : 'Safety gear (Helmet / Gloves / Boots / Harness) provided on site'}
            </span>
          </label>
        </div>

        {/* 3. Mandatory Accident Insurance Disclosure */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
          <h3 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            {isHi
              ? 'मजदूर दुर्घटना बीमा की स्थिति (Accident Insurance Disclosure) *'
              : 'Worker Accident Insurance Availability *'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAccidentInsuranceAvailable(true)}
              className={`p-3 rounded-xl border text-left text-xs font-bold transition ${
                accidentInsuranceAvailable
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                  : 'bg-white text-slate-700 border-emerald-200'
              }`}
            >
              ✅ {isHi ? 'हाँ, दुर्घटना बीमा उपलब्ध है' : 'Yes, Accident Insurance Available'}
            </button>
            <button
              type="button"
              onClick={() => setAccidentInsuranceAvailable(false)}
              className={`p-3 rounded-xl border text-left text-xs font-bold transition ${
                !accidentInsuranceAvailable
                  ? 'bg-rose-700 text-white border-rose-700 shadow'
                  : 'bg-white text-slate-700 border-emerald-200'
              }`}
            >
              ⚠️ {isHi ? 'नहीं, दुर्घटना बीमा उपलब्ध नहीं है' : 'No, Accident Insurance Not Available'}
            </button>
          </div>

          {accidentInsuranceAvailable ? (
            <div>
              <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                {isHi ? 'बीमा योजना / पॉलिसी विवरण (ESIC / ग्रुप बीमा / राशि)' : 'Insurance Policy / ESIC Details'}
              </label>
              <input
                type="text"
                value={insurancePolicyDetails}
                onChange={(e) => setInsurancePolicyDetails(e.target.value)}
                className="w-full bg-white border border-emerald-300 px-3 py-2 rounded-xl text-xs font-medium text-slate-900"
              />
            </div>
          ) : (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-[11px] text-rose-900 font-medium">
              {isHi
                ? '⚠️ स्पष्ट सूचना: यदि दुर्घटना बीमा उपलब्ध नहीं है, तो दुर्घटना की स्थिति में चिकित्सा व मुआवज़े की कानूनी जिम्मेदारी सीधे काम देने वाले नियोक्ता/ठेकेदार/कंपनी की होगी। Live Job बिना वास्तविक बीमा व्यवस्था के मुआवज़े की गारंटी नहीं देता।'
                : '⚠️ Clear Disclosure: Without accident insurance, legal liability for workplace injury rests solely with the employer/contractor/company. Live Job does not guarantee uninsured compensation.'}
            </div>
          )}
        </div>

        {/* Perks & Facilities Checklist */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
            {t.perksAndBenefits}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={food} onChange={(e) => setFood(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Utensils className="w-3.5 h-3.5 text-amber-600" /> {t.food}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={accommodation} onChange={(e) => setAccommodation(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Home className="w-3.5 h-3.5 text-blue-600" /> {t.accommodation}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={drinkingWater} onChange={(e) => setDrinkingWater(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-cyan-600" /> {t.water}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={electricity} onChange={(e) => setElectricity(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-600" /> {t.electricity}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={bathroom} onChange={(e) => setBathroom(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Bath className="w-3.5 h-3.5 text-purple-600" /> {t.bathroom}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={pf} onChange={(e) => setPf(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> {t.pf}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={esic} onChange={(e) => setEsic(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><HeartPulse className="w-3.5 h-3.5 text-rose-600" /> {t.esic}</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={medical} onChange={(e) => setMedical(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><HeartPulse className="w-3.5 h-3.5 text-teal-600" /> {t.medical}</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
            {t.jobDescription}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.jobDescription}
            className="w-full bg-slate-100 p-3.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
          ></textarea>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
            {t.interviewInfo}
          </label>
          <input
            type="text"
            value={interviewDetails}
            onChange={(e) => setInterviewDetails(e.target.value)}
            className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="urgent"
            checked={urgent}
            onChange={(e) => setUrgent(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-600"
          />
          <label htmlFor="urgent" className="text-xs font-bold text-slate-800">
            {t.markUrgent}
          </label>
        </div>

        <label className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={legalConfirmed}
            onChange={(e) => setLegalConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-emerald-700 rounded flex-shrink-0"
          />
          <span>
            {isHi
              ? 'मैं घोषणा करता हूँ कि मेरी पहचान, संपर्क, कार्यस्थल जोखिम और बीमा संबंधी जानकारी सत्य है। नियोक्ता के रूप में कार्यस्थल सुरक्षा व मजदूरी भुगतान की कानूनी जिम्मेदारी मेरी है।'
              : 'I declare that employer identity, workplace risk, and insurance disclosures are accurate, and legal responsibility for site safety and wages rests with me as the employer.'}
          </span>
        </label>

        <button
          type="submit"
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-5 h-5" /> {t.publishJob}
        </button>
      </form>
    </div>
  );
};
