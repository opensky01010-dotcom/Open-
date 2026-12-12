import React, { useState, useEffect } from 'react';
import { FarmerSubRole, Language, UserRole } from '../types';
import { getTranslations } from '../data/translations';
import { getAgriUiStrings } from '../data/agricultureData';
import { FARMER_TERMS_RULES, getFarmerTermsStrings } from '../data/farmerTermsData';
import { getLocalizedRuleText } from '../data/termsData';
import { TermsSectionFilter } from './TermsScreen';
import {
  Smartphone,
  Mail,
  ArrowRight,
  CheckCircle,
  Scale,
  X,
  UserPlus,
} from 'lucide-react';

interface LoginScreenProps {
  language: Language;
  termsAccepted?: boolean;
  currentTermsVersion?: string;
  acceptedTermsVersion?: string;
  initialFarmerSubRole?: FarmerSubRole;
  onOpenTerms?: (section?: TermsSectionFilter) => void;
  onClose?: () => void;
  onLoginSuccess: (
    name: string,
    phoneOrEmail: string,
    role: UserRole,
    consentedVersion: string,
    farmerSubRole?: FarmerSubRole
  ) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  termsAccepted = false,
  currentTermsVersion = '1.1',
  acceptedTermsVersion,
  initialFarmerSubRole = 'both',
  onOpenTerms,
  onClose,
  onLoginSuccess,
}) => {
  const t = getTranslations(language);
  const farmerUi = getFarmerTermsStrings(language);
  const isHi = language === 'hi';

  const [loginMethod, setLoginMethod] = useState<'phone' | 'gmail'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker');
  const [farmerSubRole, setFarmerSubRole] = useState<FarmerSubRole>(initialFarmerSubRole);
  const [name, setName] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(
    Boolean(termsAccepted && (!acceptedTermsVersion || acceptedTermsVersion === currentTermsVersion))
  );

  useEffect(() => {
    if (termsAccepted && (!acceptedTermsVersion || acceptedTermsVersion === currentTermsVersion)) {
      setAgreedToTerms(true);
    }
  }, [termsAccepted, acceptedTermsVersion, currentTermsVersion]);

  const relevantFarmerPreviewRules = FARMER_TERMS_RULES.filter((r) => {
    if (r.category === 'common_agri') return true;
    if (farmerSubRole === 'both') return true;
    return r.category === farmerSubRole;
  }).slice(0, 4);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) return;
    if (loginMethod === 'phone' && phone.trim().length < 10) return;
    if (loginMethod === 'gmail' && !email.includes('@')) return;
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) return;
    onLoginSuccess(
      name.trim() || 'Ramesh Kumar',
      loginMethod === 'phone' ? phone.trim() : email.trim(),
      selectedRole,
      currentTermsVersion,
      selectedRole === 'farmer' ? farmerSubRole : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-emerald-700 p-6 sm:p-8 space-y-5 relative my-auto">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* App Logo & Title */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden shadow-lg border-2 border-emerald-500 flex items-center justify-center bg-slate-900">
            <img
              src="/assets/aistudio/IMG_20261206_101250_6fdc4b21.jpg"
              alt="Live Job Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3 py-0.5 rounded-full text-[11px] font-bold">
            <UserPlus className="w-3.5 h-3.5" />
            {isHi ? 'नया रजिस्ट्रेशन / लॉगिन' : 'Registration & Login'}
          </div>
          <h2 className="text-2xl font-black text-slate-900">Live Job (लाइव जॉब)</h2>
          <p className="text-xs text-slate-500">
            {isHi
              ? 'फोन नंबर या जीमेल से सुरक्षित रजिस्ट्रेशन व लॉगिन करें'
              : 'Secure Registration & Login via Phone or Gmail'}
          </p>
        </div>

        {/* Login Method Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setLoginMethod('phone')}
            className={`flex-1 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              loginMethod === 'phone' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
            }`}
          >
            <Smartphone className="w-4 h-4" /> {isHi ? 'मोबाइल नंबर' : 'Phone Number'}
          </button>
          <button
            type="button"
            onClick={() => setLoginMethod('gmail')}
            className={`flex-1 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              loginMethod === 'gmail' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
            }`}
          >
            <Mail className="w-4 h-4" /> Gmail / Google
          </button>
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
            {isHi ? 'अपनी भूमिका चुनें (Select Role)' : 'Select Your Role'}
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as UserRole)}
            className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600"
          >
            <option value="worker">👷 Worker ({getAgriUiStrings(language).farmWorkerRoleLabel} / कामगार)</option>
            <option value="farmer">🌾 {getAgriUiStrings(language).farmerRoleLabel}</option>
            <option value="workshop_owner">🛠️ Workshop Owner (वर्कशॉप / सर्विस सेंटर मालिक)</option>
            <option value="homeowner">🏡 Homeowner (मकान मालिक)</option>
            <option value="contractor">🔨 Contractor (ठेकेदार)</option>
            <option value="company">🏢 Company (कंपनी)</option>
          </select>
        </div>

        {/* Farmer Dual Role & Relevant Farmer Terms Preview */}
        {selectedRole === 'farmer' && (
          <div className="bg-lime-50 border border-lime-300 rounded-2xl p-3 space-y-2.5 text-xs">
            <label className="block font-black text-lime-950">
              🌾 {farmerUi.dualRolePrompt}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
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
                  onClick={() => setFarmerSubRole(opt.id)}
                  className={`text-left px-3 py-2 rounded-xl font-bold border transition ${
                    farmerSubRole === opt.id
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-800 border-lime-200 hover:bg-lime-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="bg-white/90 border border-lime-200 rounded-xl p-2.5 space-y-1.5 text-[11px]">
              <p className="font-bold text-emerald-900">
                📜 {farmerUi.keyConditionsTitle}:
              </p>
              <ul className="space-y-1 text-slate-700 list-none pl-0">
                {relevantFarmerPreviewRules.map((rule) => {
                  const loc = getLocalizedRuleText(rule, language);
                  return (
                    <li key={rule.id} className="leading-snug">
                      <span className="font-black text-emerald-800">{rule.number}.</span>{' '}
                      <strong>{loc.title}:</strong> {loc.description}
                    </li>
                  );
                })}
              </ul>
              {onOpenTerms && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(farmerSubRole === 'farmer_worker' || farmerSubRole === 'both') && (
                    <button
                      type="button"
                      onClick={() => onOpenTerms('farmer_worker')}
                      className="px-2 py-1 bg-lime-100 hover:bg-lime-200 text-lime-900 rounded-lg font-bold underline"
                    >
                      🌱 {farmerUi.farmerWorkerTab}
                    </button>
                  )}
                  {(farmerSubRole === 'farmer_employer' || farmerSubRole === 'both') && (
                    <button
                      type="button"
                      onClick={() => onOpenTerms('farmer_employer')}
                      className="px-2 py-1 bg-teal-100 hover:bg-teal-200 text-teal-900 rounded-lg font-bold underline"
                    >
                      🚜 {farmerUi.farmerEmployerTab}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenTerms('common_agri')}
                    className="px-2 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-900 rounded-lg font-bold underline"
                  >
                    🤝 {farmerUi.commonAgriTab}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'input' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                {isHi ? 'पूरा नाम *' : 'Your Full Name *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isHi ? 'जैसे: रमेश कुमार' : 'Ramesh Kumar'}
                className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-900"
              />
            </div>

            {loginMethod === 'phone' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'मोबाइल नंबर (+91) *' : 'Mobile Number (+91) *'}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-slate-100 pl-12 pr-4 py-2.5 rounded-xl text-sm font-medium text-slate-900"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'जीमेल पता (@gmail.com) *' : 'Gmail Address (@gmail.com) *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-900"
                />
              </div>
            )}

            {/* Mandatory Terms & DPDP Act 2025 Consent Checkbox */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-800">
                <input
                  type="checkbox"
                  required
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-700 rounded cursor-pointer flex-shrink-0"
                />
                <span className="font-semibold leading-relaxed">
                  {selectedRole === 'farmer'
                    ? isHi
                      ? 'मैंने संबंधित किसान नियम (Farmer Worker / Farmer Employer / Common Terms), मजदूरी, समय पर भुगतान, घंटे, पानी, सुरक्षा और दुर्घटना जिम्मेदारियाँ पढ़ ली हैं और मैं सहमत हूँ।'
                      : 'I have read and agree to the applicable Farmer Worker / Farmer Employer / Common Terms (Wages, Timely Payment, Hours, Water, Safety & Accidents) and DPDP Act 2025 data consent.'
                    : isHi
                    ? 'मैं Live Job की नियम व शर्तों, श्रम सुरक्षा और DPDP Act 2025 के तहत केवल जरूरी जानकारी (नाम व संपर्क) के उपयोग से सहमत हूँ।'
                    : 'I agree to Live Job Terms & Conditions and give explicit consent under DPDP Act & 2025 Rules for using necessary details (Name & Contact) for job matching.'}
                </span>
              </label>
              <p className="text-[11px] text-amber-900 ml-6 leading-snug">
                {isHi
                  ? `सक्रिय संस्करण: v${currentTermsVersion} • आप प्रोफ़ाइल से कभी भी सहमति वापस ले सकते हैं और डेटा हटा सकते हैं।`
                  : `Active Terms Version: v${currentTermsVersion} • You may withdraw consent or delete saved data anytime from Profile.`}
              </p>
              {onOpenTerms && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenTerms(
                      selectedRole === 'farmer'
                        ? farmerSubRole === 'both'
                          ? 'all'
                          : farmerSubRole
                        : 'all'
                    )
                  }
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline inline-flex items-center gap-1 ml-6"
                >
                  <Scale className="w-3.5 h-3.5" />
                  {isHi
                    ? `पूरे नियम और शर्तें पढ़ें (v${currentTermsVersion})`
                    : `Read Full ${t.termsTitle} (v${currentTermsVersion})`}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!agreedToTerms}
              className={`w-full py-3.5 rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2 ${
                agreedToTerms
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isHi ? 'OTP प्राप्त करें / आगे बढ़ें' : 'Get OTP / Continue'}{' '}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-950 leading-relaxed">
              {isHi
                ? `संपर्क रिकॉर्ड तैयार है (${loginMethod === 'phone' ? `+91 ${phone}` : email})। ध्यान दें: असली मोबाइल OTP और Verified बैज केवल Profile -> Verification Center में Firebase OTP से ही मिलेगा।`
                : `Profile prepared for ${loginMethod === 'phone' ? `+91 ${phone}` : email}. Note: Real Mobile OTP & Verified badges require Firebase verification inside Verification Center.`}
            </div>

            <label className="flex items-start gap-2 text-left bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-emerald-700 rounded flex-shrink-0"
              />
              <span>
                {isHi
                  ? 'मैं नियम और शर्तों से सहमत हूँ'
                  : 'I agree to Terms & Conditions'}
              </span>
            </label>

            <button
              type="submit"
              disabled={!agreedToTerms}
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
            >
              {isHi ? 'प्रोफाइल सहेजें व आगे बढ़ें' : 'Save Profile & Continue'}{' '}
              <CheckCircle className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="text-center text-[11px] text-slate-400">
          {isHi
            ? 'Live Job जॉब मार्केटप्लेस प्लेटफ़ॉर्म • सुरक्षित पहचान सत्यापन'
            : 'Live Job Marketplace Platform • Verified Identity Protection'}
        </div>
      </div>
    </div>
  );
};
