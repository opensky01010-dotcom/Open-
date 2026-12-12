import React, { useState } from 'react';
import {
  AdminLocationAccessRequest,
  ConsentRecord,
  ContactRequest,
  FarmerSubRole,
  Language,
  User,
  UserRole,
  WorkerPrivacySettings,
} from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { AGRICULTURE_TASKS, getAgriUiStrings } from '../data/agricultureData';
import { getFarmerTermsStrings } from '../data/farmerTermsData';
import { getProfessionLabel } from '../data/translations';
import { DEFAULT_WORKER_PRIVACY } from '../utils/locationPrivacy';
import { PrivacySafetyPanel } from './PrivacySafetyPanel';
import { TermsSectionFilter } from './TermsScreen';
import { ShieldCheck, Camera, BookOpen, ExternalLink, Code, Droplet, FileText, CreditCard, Truck, GraduationCap, QrCode, Video, Lock, Trash2, Share2 } from 'lucide-react';

interface ProfileScreenProps {
  currentUser: User;
  currentRole: UserRole;
  farmerSubRole?: FarmerSubRole;
  onChangeFarmerSubRole?: (sub: FarmerSubRole) => void;
  language: Language;
  workerPrivacy?: WorkerPrivacySettings;
  contactRequests?: ContactRequest[];
  adminAccessRequests?: AdminLocationAccessRequest[];
  onToggleLocationConsent?: (allow: boolean) => void;
  onRevokeLocationConsent?: () => void;
  onToggleAvailability?: (val: boolean) => void;
  onToggleAutoDisableOnComplete?: (val: boolean) => void;
  onToggleAdminEmergencyAccess?: (val: boolean) => void;
  onRespondContactRequest?: (requestId: string, action: 'accepted' | 'rejected' | 'revoked') => void;
  onRespondAdminAccessRequest?: (requestId: string, action: 'approved' | 'denied') => void;
  onOpenFirebaseGuide: () => void;
  onOpenTerms: (section?: TermsSectionFilter) => void;
  onOpenInsuranceClaim?: () => void;
  onOpenComplaint?: () => void;
  onOpenRegistration?: () => void;
  onOpenVerificationCenter?: () => void;
  onOpenFraudReport?: () => void;
  onOpenDisputeCenter?: () => void;
  onOpenAdminCharter?: (tab?: 'charter' | 'report') => void;
  termsAccepted?: boolean;
  currentTermsVersion?: string;
  latestConsent?: ConsentRecord | null;
  onWithdrawConsent?: () => void;
  onOpenShareApp?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  currentUser,
  currentRole,
  farmerSubRole = 'both',
  onChangeFarmerSubRole,
  language,
  workerPrivacy = DEFAULT_WORKER_PRIVACY,
  contactRequests = [],
  adminAccessRequests = [],
  onToggleLocationConsent,
  onRevokeLocationConsent,
  onToggleAvailability,
  onToggleAutoDisableOnComplete,
  onToggleAdminEmergencyAccess,
  onRespondContactRequest,
  onRespondAdminAccessRequest,
  onOpenFirebaseGuide,
  onOpenTerms,
  onOpenInsuranceClaim,
  onOpenComplaint,
  onOpenRegistration,
  onOpenVerificationCenter,
  onOpenFraudReport,
  onOpenDisputeCenter,
  onOpenAdminCharter,
  termsAccepted = false,
  currentTermsVersion = '1.1',
  latestConsent = null,
  onWithdrawConsent,
  onOpenShareApp,
}) => {
  const t = TRANSLATIONS[language];
  const farmerUi = getFarmerTermsStrings(language);
  const available = currentUser.available;
  const [bloodGroup, setBloodGroup] = useState(currentUser.bloodGroup || 'O+');
  const [donorRegistered, setDonorRegistered] = useState(true);

  const [aadhaar, setAadhaar] = useState(
    currentUser.aadhaarNumber ? `XXXX-XXXX-${currentUser.aadhaarNumber.slice(-4)}` : 'Optional (Not shared)'
  );
  const [pan, setPan] = useState(
    currentUser.panNumber && currentUser.panNumber.length === 10
      ? `XXXXX${currentUser.panNumber.slice(5)}`
      : 'Optional (Masked)'
  );
  const [dl, setDl] = useState(currentUser.drivingLicense || 'DL-1420190012345');
  const [education, setEducation] = useState(currentUser.education || 'ITI Electrician & 12th Pass');

  const [videoKycDone, setVideoKycDone] = useState(false);
  const [showQrCard, setShowQrCard] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(currentUser.photos?.[0] || null);
  const [confirmClearData, setConfirmClearData] = useState(false);

  const agriUi = getAgriUiStrings(language);
  const [farmSize, setFarmSize] = useState(currentUser.farmDetails?.farmSize || '15 एकड़ / Acres');
  const [mainCrops, setMainCrops] = useState(
    currentUser.farmDetails?.mainCrops || 'गेहूँ, धान, मौसमी सब्जियाँ (Wheat, Paddy, Vegetables)'
  );
  const [farmMachinery, setFarmMachinery] = useState(
    currentUser.farmDetails?.machinery || 'ट्रैक्टर, रोटावेटर, ट्यूबवेल (Tractor, Rotavator, Tube-well)'
  );
  const [selectedAgriSkills, setSelectedAgriSkills] = useState<string[]>(
    currentUser.farmDetails?.agriSkills || ['agri_farm_labour', 'agri_sowing', 'agri_harvesting']
  );

  const toggleAgriSkill = (skillId: string) => {
    setSelectedAgriSkills((prev) =>
      prev.includes(skillId) ? prev.filter((s) => s !== skillId) : [...prev, skillId]
    );
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-6 text-white text-center relative">
          <div className="relative inline-block mx-auto">
            <div className="w-20 h-20 bg-white text-emerald-800 rounded-full mx-auto flex items-center justify-center font-black text-2xl shadow-lg border-4 border-emerald-600 overflow-hidden">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                currentUser.name.charAt(0)
              )}
            </div>
            <label className="absolute bottom-0 right-0 bg-emerald-900 text-white p-1.5 rounded-full cursor-pointer shadow hover:bg-black transition" title="Upload Photo">
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setProfilePhoto(URL.createObjectURL(e.target.files[0]));
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          <h2 className="text-lg font-bold mt-3 flex items-center justify-center gap-1.5 flex-wrap">
            {currentUser.name}
            {currentUser.identityVerified ? (
              <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                ✓ {currentRole === 'worker' ? 'Verified Worker' : 'Verified Employer'}
              </span>
            ) : currentUser.mobileVerified ? (
              <span className="bg-emerald-900 text-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                ✓ Mobile OTP Verified
              </span>
            ) : (
              <span className="bg-amber-400 text-slate-950 text-[10px] px-2 py-0.5 rounded-full font-bold">
                {language === 'hi' ? 'असत्यापित (Unverified)' : 'Unverified'}
              </span>
            )}
          </h2>
          <p className="text-xs text-emerald-100 uppercase tracking-wider font-semibold mt-0.5">
            Role: {currentRole} • {currentUser.phone}
          </p>

          {/* QR Code & Registration Triggers */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setShowQrCard(!showQrCard)}
              className="px-4 py-1.5 bg-emerald-900/80 hover:bg-emerald-900 text-emerald-100 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shadow"
            >
              <QrCode className="w-4 h-4" /> {showQrCard ? 'Hide ID QR Card' : 'Show ID Card & QR Code'}
            </button>
            {onOpenVerificationCenter && (
              <button
                onClick={onOpenVerificationCenter}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shadow"
              >
                <ShieldCheck className="w-4 h-4" />
                {language === 'hi' ? 'सत्यापन / OTP केंद्र' : 'Verify ID & OTP'}
              </button>
            )}
            {onOpenRegistration && (
              <button
                onClick={onOpenRegistration}
                className="px-4 py-1.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shadow"
              >
                📝 {language === 'hi' ? 'रजिस्ट्रेशन / लॉगिन' : 'Register / Login'}
              </button>
            )}
          </div>
        </div>

        {/* QR Card Modal Preview */}
        {showQrCard && (
          <div className="bg-slate-900 text-white p-6 m-4 rounded-2xl text-center space-y-3 border border-emerald-500 shadow-2xl">
            <div className="w-32 h-32 bg-white rounded-2xl mx-auto flex items-center justify-center p-2 shadow-inner">
              <div className="w-full h-full bg-slate-950 rounded-lg flex items-center justify-center text-emerald-400 font-mono text-[10px] font-bold tracking-wider text-center p-2 border-2 border-dashed border-emerald-500">
                [ LIVE JOB QR ]<br />
                ID: LJ-{currentUser.id.toUpperCase()}<br />
                OTP: {currentUser.mobileVerified ? 'VERIFIED' : 'PENDING'}<br />
                KYC: {currentUser.identityVerified ? 'VERIFIED' : 'PENDING'}
              </div>
            </div>
            <h3 className="font-black text-base">{currentUser.name}</h3>
            <p className="text-xs text-emerald-300">ID: LJ-2026-8842 • Blood: {bloodGroup}</p>
            <p className="text-[10px] text-slate-400">Scan this QR code on site for instant attendance & verification.</p>
          </div>
        )}

        <div className="p-6 space-y-5">
          {/* Worker & Employer Verification + Fraud Protection Summary Card */}
          {(onOpenVerificationCenter || onOpenFraudReport) && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <h4 className="font-black text-blue-950 text-sm flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-700" />
                    {language === 'hi'
                      ? 'मजदूर और नियोक्ता सत्यापन केंद्र (Verification Center)'
                      : 'Worker & Employer Verification System'}
                  </h4>
                  <p className="text-[11px] text-blue-800 mt-0.5">
                    {language === 'hi'
                      ? 'मोबाइल OTP, वैकल्पिक Aadhaar/PAN (मास्क सहित), Verified बैज व धोखाधड़ी शिकायत स्थिति देखें।'
                      : 'Verify mobile OTP, optional masked Aadhaar/PAN, and check Verification or Fraud Report status.'}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    currentUser.identityVerified
                      ? 'bg-blue-700 text-white'
                      : currentUser.mobileVerified
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  {currentUser.identityVerified
                    ? '✓ ID Verified'
                    : currentUser.mobileVerified
                    ? '✓ OTP Only'
                    : 'Unverified'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {onOpenVerificationCenter && (
                  <button
                    type="button"
                    onClick={onOpenVerificationCenter}
                    className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold shadow-sm"
                  >
                    🪪 {language === 'hi' ? 'OTP व पहचान सत्यापन खोलें' : 'Open Verification Center'}
                  </button>
                )}
                {onOpenFraudReport && (
                  <button
                    type="button"
                    onClick={onOpenFraudReport}
                    className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold shadow-sm"
                  >
                    🚫 {language === 'hi' ? 'नकली नौकरी/प्रोफाइल रिपोर्ट व स्टेटस' : 'Fraud Report & Status'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Worker Location Privacy, Contact Requests & Safety Panel */}
          <PrivacySafetyPanel
            language={language}
            privacy={workerPrivacy}
            available={available}
            contactRequests={contactRequests.filter((r) => r.workerId === currentUser.id)}
            adminAccessRequests={adminAccessRequests.filter((r) => r.workerId === currentUser.id)}
            onToggleLocationConsent={(allow) => onToggleLocationConsent?.(allow)}
            onRevokeLocationConsent={() => onRevokeLocationConsent?.()}
            onToggleAutoDisableOnComplete={(val) => onToggleAutoDisableOnComplete?.(val)}
            onToggleAdminEmergencyAccess={(val) => onToggleAdminEmergencyAccess?.(val)}
            onRespondContactRequest={(id, action) => onRespondContactRequest?.(id, action)}
            onRespondAdminAccessRequest={(id, action) =>
              onRespondAdminAccessRequest?.(id, action)
            }
          />

          {/* Video / Identity Verification Link */}
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex justify-between items-center gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-xl text-purple-700">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-purple-900 text-sm">
                  {language === 'hi' ? 'वीडियो व पहचान सत्यापन (Admin KYC)' : 'Identity & Video KYC Review'}
                </h4>
                <p className="text-xs text-purple-700">
                  {currentUser.identityVerified
                    ? (language === 'hi' ? 'Admin द्वारा पहचान सत्यापित ✓' : 'Identity Approved by Admin ✓')
                    : (language === 'hi' ? 'सत्यापित बैज के लिए Verification Center में आवेदन करें' : 'Submit details in Verification Center for Admin approval')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenVerificationCenter?.()}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm whitespace-nowrap ${
                currentUser.identityVerified
                  ? 'bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              {currentUser.identityVerified
                ? 'Verified ✓'
                : language === 'hi'
                ? 'सत्यापन खोलें'
                : 'Open Verification'}
            </button>
          </div>

          {/* Blood Group & Emergency Donor System Card (Voluntary under DPDP Act) */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center gap-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-rose-100 rounded-xl text-rose-600">
                  <Droplet className="w-5 h-5 fill-rose-600" />
                </div>
                <div>
                  <h4 className="font-bold text-rose-900 text-sm">
                    {language === 'hi' ? 'रक्त समूह (स्वैच्छिक आपातकालीन सहमति)' : 'Blood Group (Voluntary Emergency Opt-In)'}
                  </h4>
                  <p className="text-xs text-rose-700">
                    {donorRegistered
                      ? (language === 'hi' ? 'आपातकाल डोनर सहमति सक्रिय (स्वैच्छिक)' : 'Emergency donor opt-in active (Voluntary)')
                      : (language === 'hi' ? 'ब्लड ग्रुप साझा करना बंद है' : 'Blood group sharing paused')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDonorRegistered(!donorRegistered)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition ${
                    donorRegistered ? 'bg-rose-700 text-white' : 'bg-white border border-rose-300 text-rose-800'
                  }`}
                >
                  {donorRegistered ? 'ON' : 'OFF'}
                </button>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="bg-rose-600 text-white font-black text-sm px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer shadow"
                >
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>
          </div>

          {/* Separate Farmer vs Agricultural Worker Profile Section + Farmer Dual Role Switcher */}
          <div className="bg-lime-50 border border-lime-300 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div>
                <h4 className="font-bold text-lime-950 text-sm flex items-center gap-1.5">
                  🌾 {farmerUi.dualRolePrompt}
                </h4>
                <p className="text-[11px] text-lime-800 mt-0.5">
                  {language === 'hi'
                    ? 'किसान अपनी जरूरत अनुसार कामगार (Worker), मालिक (Employer) या दोनों भूमिकाएँ एक साथ चुन सकते हैं।'
                    : 'Farmers can choose Worker, Employer, or Both roles anytime.'}
                </p>
              </div>
              {currentRole !== 'farmer' && onChangeFarmerSubRole && (
                <button
                  type="button"
                  onClick={() => onChangeFarmerSubRole(farmerSubRole)}
                  className="px-3 py-1 bg-lime-700 hover:bg-lime-800 text-white rounded-xl text-[11px] font-bold"
                >
                  {language === 'hi' ? 'किसान मोड चालू करें' : 'Switch to Farmer Mode'}
                </button>
              )}
            </div>

            {onChangeFarmerSubRole && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { id: 'farmer_worker', label: `🌱 ${farmerUi.dualRoleWorkerOpt}` },
                    { id: 'farmer_employer', label: `🚜 ${farmerUi.dualRoleEmployerOpt}` },
                    { id: 'both', label: `🤝 ${farmerUi.dualRoleBothOpt}` },
                  ] as { id: FarmerSubRole; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeFarmerSubRole(opt.id)}
                    className={`px-3 py-2 rounded-xl font-bold border text-left transition ${
                      currentRole === 'farmer' && farmerSubRole === opt.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                        : 'bg-white text-slate-800 border-lime-200 hover:bg-lime-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {currentRole === 'farmer' ? (
            <div className="bg-lime-50 border border-lime-300 rounded-2xl p-4 space-y-3">
              <div>
                <h4 className="font-bold text-lime-950 text-sm flex items-center gap-1.5">
                  🌾 {agriUi.farmerProfileTitle}
                </h4>
                <p className="text-[11px] text-lime-800 mt-0.5">
                  {language === 'hi'
                    ? 'किसान खाता सक्रिय — मजदूरों को फसल, खेत क्षेत्रफल और कृषि मशीनरी की जानकारी दिखती है।'
                    : 'Farmer profile active — farm size, main crops & machinery details are visible to farm workers.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-lime-200 space-y-1">
                  <span className="text-[11px] text-slate-500 font-semibold">{agriUi.cropAreaLabel}</span>
                  <input
                    type="text"
                    value={farmSize}
                    onChange={(e) => setFarmSize(e.target.value)}
                    className="w-full font-bold text-slate-800 bg-lime-50/40 px-2 py-1 rounded"
                  />
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-lime-200 space-y-1">
                  <span className="text-[11px] text-slate-500 font-semibold">
                    {language === 'hi' ? 'मुख्य फसलें (Main Crops)' : 'Main Crops'}
                  </span>
                  <input
                    type="text"
                    value={mainCrops}
                    onChange={(e) => setMainCrops(e.target.value)}
                    className="w-full font-bold text-slate-800 bg-lime-50/40 px-2 py-1 rounded"
                  />
                </div>
                <div className="sm:col-span-2 bg-white p-2.5 rounded-xl border border-lime-200 space-y-1">
                  <span className="text-[11px] text-slate-500 font-semibold">
                    {language === 'hi' ? 'कृषि मशीनरी व सिंचाई साधन' : 'Farm Machinery & Irrigation'}
                  </span>
                  <input
                    type="text"
                    value={farmMachinery}
                    onChange={(e) => setFarmMachinery(e.target.value)}
                    className="w-full font-bold text-slate-800 bg-lime-50/40 px-2 py-1 rounded"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2.5">
              <div>
                <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                  🌱 {agriUi.workerAgriProfileTitle}
                </h4>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  {language === 'hi'
                    ? 'आप जो कृषि / खेती के काम जानते हैं उन्हें चुनें ताकि किसान आपको सीधे खोज सकें।'
                    : 'Select your agricultural skills so farmers can find & hire you easily.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AGRICULTURE_TASKS.map((task) => {
                  const selected = selectedAgriSkills.includes(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleAgriSkill(task.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                        selected
                          ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                          : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      {task.emoji} {getProfessionLabel(task.id, language)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Need-Based Document & ID Verification Section (DPDP Data Minimization) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {language === 'hi'
                  ? 'जरूरत अनुसार दस्तावेज़ सत्यापन (DPDP Data Minimization)'
                  : 'Need-Based ID Verification (DPDP Data Minimization)'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {language === 'hi'
                  ? 'केवल काम के लिए आवश्यक जानकारी ही दें — जैसे ड्राइविंग लाइसेंस केवल ड्राइवर पदों के लिए।'
                  : 'Provide only job-relevant records (e.g., Driving License only for driver roles).'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><FileText className="w-3.5 h-3.5 text-blue-600" /> Aadhaar / ID (Masked)</span>
                <input
                  type="text"
                  value={aadhaar}
                  onChange={(e) => setAadhaar(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><CreditCard className="w-3.5 h-3.5 text-emerald-600" /> PAN (Optional / Tax)</span>
                <input
                  type="text"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><Truck className="w-3.5 h-3.5 text-amber-600" /> Driving License (Drivers Only)</span>
                <input
                  type="text"
                  value={dl}
                  onChange={(e) => setDl(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><GraduationCap className="w-3.5 h-3.5 text-purple-600" /> Education / Skill</span>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>
            </div>
          </div>

          {/* DPDP Act & Rules 2025 Consent & Data Control Card */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Lock className="w-5 h-5 text-indigo-700 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-indigo-950 text-sm">
                  {language === 'hi'
                    ? '🔐 निजी डेटा सुरक्षा व सहमति अधिकार (DPDP Act 2025)'
                    : '🔐 Personal Data Rights & Consent (DPDP Act & 2025 Rules)'}
                </h4>
                <p className="text-xs text-indigo-900 mt-0.5 leading-relaxed">
                  {language === 'hi'
                    ? 'आपका डेटा आपकी सहमति से केवल नौकरी व सुरक्षा मिलान के लिए उपयोग होता है। आप कभी भी अपनी सहमति वापस लेकर सुरक्षित लोकल डेटा हटा सकते हैं।'
                    : 'Your data is used only with your consent for job matching & safety. You can withdraw consent and erase locally stored data anytime.'}
                </p>
              </div>
            </div>

            {onWithdrawConsent && !confirmClearData && (
              <button
                type="button"
                onClick={() => setConfirmClearData(true)}
                className="px-3.5 py-2 bg-white border border-indigo-300 hover:bg-rose-50 hover:border-rose-300 text-indigo-900 hover:text-rose-800 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {language === 'hi'
                  ? 'सहमति वापस लें और सहेजा गया डेटा हटाएं'
                  : 'Withdraw Consent & Clear Saved Data'}
              </button>
            )}

            {onWithdrawConsent && confirmClearData && (
              <div className="bg-white border border-rose-300 rounded-xl p-3 space-y-2">
                <p className="text-xs font-semibold text-rose-900">
                  {language === 'hi'
                    ? 'क्या आप रजिस्ट्रेशन, स्वीकृति और शिकायत/क्लेम का लोकल डेटा हटाना चाहते हैं?'
                    : 'Confirm erasing locally stored registration, consent, complaint, and claim data?'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onWithdrawConsent();
                      onRevokeLocationConsent?.();
                      setDonorRegistered(false);
                      setConfirmClearData(false);
                    }}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold"
                  >
                    {language === 'hi' ? 'हाँ, डेटा हटाएं' : 'Yes, Delete Data'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearData(false)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Status Toggles */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">
                {language === 'hi' ? 'कार्य उपलब्धता स्थिति' : 'Work Availability Status'}
              </h4>
              <p className="text-xs text-slate-500">
                {available
                  ? language === 'hi'
                    ? 'उपलब्ध — काम पूरा होने पर स्वतः OFF करने का विकल्प सक्रिय है'
                    : 'Ready for hiring & Contact Requests'
                  : language === 'hi'
                  ? 'फिलहाल OFF / व्यस्त — पब्लिक मैप पर नहीं दिखेगा'
                  : 'Currently OFF / Busy — hidden from Available Workers map'}
              </p>
            </div>
            <button
              onClick={() => onToggleAvailability?.(!available)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                available ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {available ? 'Available (उपलब्ध)' : 'OFF / Busy (व्यस्त)'}
            </button>
          </div>

          {/* Android Kotlin & Firebase Guide Trigger */}
          <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-5 rounded-2xl shadow-lg space-y-3">
            <div className="flex items-center space-x-2 text-emerald-300">
              <Code className="w-5 h-5" />
              <h3 className="font-bold text-sm">
                {language === 'hi' ? 'एंड्रॉइड कोटलिन और फायरबेस गाइड' : 'Android Kotlin & Firebase Setup Guide'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {language === 'hi'
                ? 'इस वेब ऐप को एंड्रॉइड स्टूडियो में जेटपैक कंपोज, फायरबेस ऑथ और क्लाउड फायरस्टोर के साथ नेटिव एंड्रॉइड ऐप में बदलने के लिए गाइड देखें।'
                : 'Click below to view step-by-step instructions in Hindi & English for building this exact app in Android Studio with Jetpack Compose & Firebase.'}
            </p>
            <button
              onClick={onOpenFirebaseGuide}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow"
            >
              <BookOpen className="w-4 h-4" /> {t.connectFirebaseGuide} <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Professional Share App Card */}
          {onOpenShareApp && (
            <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-5 rounded-2xl shadow-lg space-y-3">
              <div className="flex items-center space-x-2 text-emerald-200">
                <Share2 className="w-5 h-5 text-emerald-300" />
                <h3 className="font-bold text-sm">
                  {language === 'hi' ? '🔗 Live Job ऐप शेयर करें (Share App)' : '🔗 Share Live Job App with Friends'}
                </h3>
              </div>
              <p className="text-xs text-emerald-100 leading-relaxed">
                {language === 'hi'
                  ? 'WhatsApp, Telegram, SMS या एंड्रॉइड शेयर शीट के माध्यम से अपने दोस्तों, साथियों और नियोक्ताओं को यह ऐप भेजें।'
                  : 'Send this app via WhatsApp, Telegram, SMS or Android Share Sheet to friends, workers and employers.'}
              </p>
              <button
                onClick={onOpenShareApp}
                className="w-full py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition shadow"
              >
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>{language === 'hi' ? '📲 ऐप शेयर करें (Share Now)' : 'Share App Now'}</span>
              </button>
            </div>
          )}

          {/* Insurance Claim & Worker Safety Help Card */}
          {(onOpenInsuranceClaim || onOpenComplaint) && (
            <div className="bg-teal-50 border border-teal-200 p-4 rounded-2xl space-y-2.5">
              <div>
                <h4 className="font-bold text-teal-950 text-sm">
                  {language === 'hi'
                    ? '🏥 दुर्घटना बीमा क्लेम सहायता और शिकायत केंद्र'
                    : '🏥 Accident Insurance Claim & Safety Help'}
                </h4>
                <p className="text-xs text-teal-800">
                  {language === 'hi'
                    ? 'ESIC / PMSBY क्लेम प्रक्रिया या कार्यस्थल शिकायत के लिए तुरंत सहायता लें।'
                    : 'Get free assistance with ESIC/PMSBY claims or file a workplace safety complaint.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {onOpenInsuranceClaim && (
                  <button
                    onClick={onOpenInsuranceClaim}
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold transition shadow"
                  >
                    🏥 {language === 'hi' ? 'बीमा क्लेम सहायता' : 'Insurance Claim Help'}
                  </button>
                )}
                {onOpenComplaint && (
                  <button
                    onClick={onOpenComplaint}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow"
                  >
                    ⚠️ {language === 'hi' ? 'शिकायत दर्ज करें' : 'File Complaint'}
                  </button>
                )}
                {onOpenDisputeCenter && (
                  <button
                    onClick={onOpenDisputeCenter}
                    className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold transition shadow"
                  >
                    ⚖️ {language === 'hi' ? 'विवाद व सबूत केंद्र (Disputes)' : 'Dispute & Evidence Portal'}
                  </button>
                )}
                {onOpenAdminCharter && (
                  <button
                    onClick={() => onOpenAdminCharter('charter')}
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold transition shadow"
                  >
                    🛡️ {language === 'hi' ? 'Admin जवाबदेही व एंटी-रिश्वत' : 'Admin Charter & Anti-Bribery'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Terms & Conditions Trigger (Including Farmer Worker, Farmer Employer & Common Terms) */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-amber-900 text-sm">
                    {language === 'hi'
                      ? `📜 सभी नियम और शर्तें पढ़ें (v${currentTermsVersion})`
                      : `📜 Read All Terms & Conditions (v${currentTermsVersion})`}
                  </h4>
                  {termsAccepted && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ {t.termsAccepted}
                      {latestConsent ? ` (v${latestConsent.acceptedVersion})` : ''}
                    </span>
                  )}
                </div>
                <p className="text-xs text-amber-700 mt-0.5">
                  {language === 'hi'
                    ? 'मजदूर, किसान मजदूर, किसान मालिक, सामान्य कृषि नियम, PDF डाउनलोड, प्रिंट व इतिहास'
                    : 'Worker, Farmer Worker, Farmer Employer, Common Terms, PDF download, print & history'}
                </p>
                {latestConsent && (
                  <p className="text-[11px] text-emerald-800 font-semibold mt-1">
                    {language === 'hi'
                      ? `सहमति रिकॉर्ड: ${latestConsent.acceptedAt} • संस्करण v${latestConsent.acceptedVersion}`
                      : `Consent logged: ${latestConsent.acceptedAt} • v${latestConsent.acceptedVersion}`}
                    {latestConsent.farmerSubRole ? ` • ${latestConsent.farmerSubRole}` : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenTerms('all')}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow whitespace-nowrap"
              >
                {language === 'hi' ? 'सभी नियम पढ़ें' : 'Read All Rules'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold pt-1 border-t border-amber-200/80">
              <button
                type="button"
                onClick={() => onOpenTerms('farmer_worker')}
                className="px-2.5 py-1 bg-lime-100 hover:bg-lime-200 text-lime-950 rounded-lg border border-lime-300"
              >
                🌱 {farmerUi.farmerWorkerTab}
              </button>
              <button
                type="button"
                onClick={() => onOpenTerms('farmer_employer')}
                className="px-2.5 py-1 bg-teal-100 hover:bg-teal-200 text-teal-950 rounded-lg border border-teal-300"
              >
                🚜 {farmerUi.farmerEmployerTab}
              </button>
              <button
                type="button"
                onClick={() => onOpenTerms('common_agri')}
                className="px-2.5 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-950 rounded-lg border border-cyan-300"
              >
                🤝 {farmerUi.commonAgriTab}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
