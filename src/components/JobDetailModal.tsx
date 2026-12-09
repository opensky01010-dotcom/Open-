import React, { useState } from 'react';
import { Job, Language } from '../types';
import { getLanguageMeta } from '../data/languages';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getAgriUiStrings } from '../data/agricultureData';
import { getLocalizedJob, getLocalizedRole } from '../utils/translateJob';
import {
  X,
  MapPin,
  ShieldCheck,
  Clock,
  Calendar,
  Utensils,
  Home,
  Droplets,
  Zap,
  Bath,
  Bus,
  Award,
  HeartPulse,
  Phone,
  MessageSquare,
  Video,
  Building2,
  Languages,
  AlertTriangle,
  HardHat,
  ShieldAlert,
  BellRing,
  Scale,
  IdCard,
  FileSignature,
  CheckCircle2,
} from 'lucide-react';

interface JobDetailModalProps {
  job: Job;
  language: Language;
  alreadyApplied?: boolean;
  signedAgreementId?: string | null;
  onClose: () => void;
  onApply: (jobId: string, note?: string, workerLanguage?: Language) => void;
  onOpenChat: (jobTitle: string, employerName: string) => void;
  onOpenVideoInterview: (jobTitle: string) => void;
  onOpenEmergencyHelp?: () => void;
  onOpenComplaint?: (job: Job) => void;
  onOpenInsuranceClaim?: (job: Job) => void;
  onOpenWorkAgreement?: (job: Job) => void;
  onOpenFraudReport?: (job: Job) => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  language,
  alreadyApplied = false,
  signedAgreementId = null,
  onClose,
  onApply,
  onOpenChat,
  onOpenVideoInterview,
  onOpenEmergencyHelp,
  onOpenComplaint,
  onOpenInsuranceClaim,
  onOpenWorkAgreement,
  onOpenFraudReport,
}) => {
  const t = getTranslations(language);
  const langMeta = getLanguageMeta(language);
  const localizedJob = getLocalizedJob(job, language);
  const isHi = language === 'hi';

  const [applied, setApplied] = useState(alreadyApplied);
  const [offlineBooked, setOfflineBooked] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [applicationNote, setApplicationNote] = useState('');

  const handleApplyClick = () => {
    setApplied(true);
    onApply(job.id, applicationNote.trim() || undefined, language);
  };

  const displayTitle = showOriginal ? job.title : localizedJob.title;
  const displayDesc = showOriginal ? job.description : localizedJob.description;
  const displayInterview = showOriginal ? job.interviewDetails : localizedJob.interviewDetails;

  const employerPhone = job.employerPhone || '+91 98111 22334';
  const riskLevel = job.workplaceRiskLevel || 'medium';
  const isInsured = job.accidentInsuranceAvailable ?? Boolean(job.perks.esic);

  const riskBadgeStyle =
    riskLevel === 'high'
      ? 'bg-rose-100 text-rose-800 border-rose-300'
      : riskLevel === 'low'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : 'bg-amber-100 text-amber-800 border-amber-300';

  const riskLabel =
    riskLevel === 'high' ? t.riskHigh : riskLevel === 'low' ? t.riskLow : t.riskMedium;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-2">
          <div>
            <span className="bg-emerald-900 text-emerald-200 text-xs px-2.5 py-1 rounded-full font-semibold">
              {getProfessionLabel(job.profession, language)} • {getLocalizedRole(job.employerRole, language)}
            </span>
            <h2 className="text-lg font-bold mt-2">{displayTitle}</h2>
            <p className="text-xs text-emerald-100 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.location.address} ({job.location.distanceKm} km {t.awayLabel})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-emerald-800/80 hover:bg-emerald-900 rounded-full text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-5">
          {/* Free Cross-Language Translation Banner */}
          {localizedJob.isTranslated && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-teal-900">
                <Languages className="w-4 h-4 text-teal-700 flex-shrink-0" />
                <span>
                  {t.translatedNotice} ({langMeta.nativeName})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowOriginal(!showOriginal)}
                className="text-teal-800 font-bold underline whitespace-nowrap"
              >
                {showOriginal ? t.viewTranslated : t.viewOriginal}
              </button>
            </div>
          )}

          {/* Salary Highlight Card */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex justify-between items-center">
            <div>
              <span className="text-xs text-emerald-700 font-semibold uppercase">{t.dailySalary}</span>
              <div className="text-2xl font-black text-emerald-900">
                ₹{job.salaryDaily} <span className="text-xs font-normal text-emerald-700">{t.perDay}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-700 font-semibold uppercase">{t.monthlySalary}</span>
              <div className="text-2xl font-black text-emerald-900">
                ₹{job.salaryMonthly} <span className="text-xs font-normal text-emerald-700">{t.perMonth}</span>
              </div>
            </div>
          </div>

          {/* 1. Employer Identity & Contact Verification */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex justify-between items-start gap-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-emerald-200 text-emerald-800 font-bold flex items-center justify-center flex-shrink-0">
                  {job.employerName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1 flex-wrap">
                    {job.employerName}
                    {job.employerVerified && (
                      <span className="inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                        <ShieldCheck className="w-3 h-3 text-emerald-700" /> {t.verifiedBadge}
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {getLocalizedRole(job.employerRole, language)} • ⭐ {job.employerRating} / 5.0 •{' '}
                    <span className="text-blue-700 font-semibold">
                      {isHi ? 'दोनों पक्ष सत्यापित' : 'Dual Verified'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => onOpenChat(localizedJob.title, job.employerName)}
                  className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-xl transition"
                  title={t.chat}
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <a
                  href={`tel:${employerPhone.replace(/\s+/g, '')}`}
                  className="p-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition"
                  title={t.call}
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-2 text-[11px] text-slate-700 space-y-1">
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                <span>
                  {isHi ? 'संपर्क नंबर:' : 'Contact:'} <strong>{employerPhone}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <span>
                  {isHi ? 'पहचान / पंजीकरण:' : 'Verified ID:'}{' '}
                  <strong>{job.employerIdProof || 'Platform KYC Verified'}</strong>
                </span>
              </div>
              {job.employerAddress && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  <span>
                    {isHi ? 'नियोक्ता पता:' : 'Employer Address:'} {job.employerAddress}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 2 & 3. Workplace Risk & Accident Insurance Disclosure */}
          <div className="space-y-3">
            {/* Workplace Risk Card */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {t.workplaceRiskTitle}
                </h4>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${riskBadgeStyle}`}>
                  {riskLabel}
                </span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">
                {job.workplaceRiskNotes ||
                  (isHi
                    ? 'कार्यस्थल पर सामान्य सुरक्षा सावधानियों और सुरक्षा उपकरणों का पालन आवश्यक है।'
                    : 'Standard site safety precautions and protective gear apply at this location.')}
              </p>
              <div className="text-[11px] font-semibold text-amber-950 flex items-center gap-1.5 pt-1">
                <HardHat className="w-3.5 h-3.5 text-amber-700" />
                <span>
                  {job.safetyGearProvided !== false
                    ? isHi
                      ? '✓ सुरक्षा उपकरण (हेलमेट/दस्ताने) साइट पर उपलब्ध'
                      : '✓ Protective safety gear provided on site'
                    : isHi
                    ? '⚠️ सुरक्षा उपकरण के संबंध में नियोक्ता से पहले बात करें'
                    : '⚠️ Confirm safety gear availability with employer'}
                </span>
              </div>
            </div>

            {/* Accident Insurance Status Card */}
            <div
              className={`rounded-xl p-3.5 border space-y-2 ${
                isInsured
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4
                  className={`font-bold text-xs flex items-center gap-1.5 ${
                    isInsured ? 'text-emerald-950' : 'text-rose-950'
                  }`}
                >
                  <ShieldCheck
                    className={`w-4 h-4 ${isInsured ? 'text-emerald-700' : 'text-rose-600'}`}
                  />
                  {isInsured ? t.insuranceAvailableBadge : t.noInsuranceBadge}
                </h4>
                {onOpenInsuranceClaim && (
                  <button
                    type="button"
                    onClick={() => onOpenInsuranceClaim(job)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 transition shadow-sm"
                  >
                    🏥 {t.insuranceClaimBtn}
                  </button>
                )}
              </div>
              <p className={`text-xs ${isInsured ? 'text-emerald-900' : 'text-rose-900'}`}>
                {job.insurancePolicyDetails ||
                  (isInsured
                    ? 'ESIC / Group Accident Coverage Active'
                    : isHi
                    ? 'इस काम के साथ दुर्घटना बीमा पॉलिसी नहीं है। दुर्घटना होने पर कानूनी जिम्मेदारी नियोक्ता की होगी।'
                    : 'No accident insurance policy attached. Legal responsibility rests with the employer.')}
              </p>
            </div>
          </div>

            <div className="bg-slate-900 text-white rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-emerald-300 font-bold">
              <span>🛡️ {isHi ? 'मजदूर सुरक्षा, अनुबंध और अधिकार सहायता' : 'Worker Safety, Agreement & Rights'}</span>
              <span>24×7 Support</span>
            </div>
            {onOpenWorkAgreement && (
              <button
                type="button"
                onClick={() => onOpenWorkAgreement(job)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow ${
                  signedAgreementId
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
                }`}
              >
                {signedAgreementId ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isHi
                        ? `डिजिटल Work Agreement स्वीकृत (${signedAgreementId})`
                        : `Digital Work Agreement Signed (${signedAgreementId})`}
                    </span>
                  </>
                ) : (
                  <>
                    <FileSignature className="w-4 h-4" />
                    <span>
                      {isHi
                        ? '📄 काम शुरू होने से पहले डिजिटल Work Agreement देखें/स्वीकार करें'
                        : '📄 Review & Accept Digital Work Agreement'}
                    </span>
                  </>
                )}
              </button>
            )}
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {onOpenEmergencyHelp && (
                <button
                  type="button"
                  onClick={onOpenEmergencyHelp}
                  className="py-2 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold flex items-center justify-center gap-1 transition"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span className="truncate">{t.emergencyHelpShort}</span>
                </button>
              )}
              {onOpenComplaint && (
                <button
                  type="button"
                  onClick={() => onOpenComplaint(job)}
                  className="py-2 px-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center justify-center gap-1 transition"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span className="truncate">{isHi ? 'शिकायत दर्ज' : 'Complaint'}</span>
                </button>
              )}
              {onOpenInsuranceClaim && (
                <button
                  type="button"
                  onClick={() => onOpenInsuranceClaim(job)}
                  className="py-2 px-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold flex items-center justify-center gap-1 transition"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span className="truncate">{isHi ? 'क्लेम मदद' : 'Claim Help'}</span>
                </button>
              )}
            </div>
            {onOpenFraudReport && (
              <button
                type="button"
                onClick={() => onOpenFraudReport(job)}
                className="w-full py-2 px-3 bg-rose-950/70 hover:bg-rose-900 border border-rose-500/60 text-rose-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{isHi ? '🚫 नकली नौकरी / धोखाधड़ी रिपोर्ट करें' : '🚫 Report Fake Job / Fraud'}</span>
              </button>
            )}
          </div>

          {/* Complete Job Perks & Facilities */}
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" /> {t.perksAndBenefits}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.food ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Utensils className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>{t.food}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.accommodation ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Home className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span>{t.accommodation}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.drinkingWater ? 'bg-cyan-50 border-cyan-200 text-cyan-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Droplets className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                <span>{t.water}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.electricity ? 'bg-yellow-50 border-yellow-200 text-yellow-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Zap className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                <span>{t.electricity}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.bathroom ? 'bg-purple-50 border-purple-200 text-purple-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Bath className="w-4 h-4 text-purple-600 flex-shrink-0" />
                <span>{t.bathroom}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.travelAllowance > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Bus className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>TA: ₹{job.perks.travelAllowance}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.pf ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <ShieldCheck className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span>{t.pf}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.esic ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <HeartPulse className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{t.esic}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.medical ? 'bg-teal-50 border-teal-200 text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <HeartPulse className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span>{t.medical}</span>
              </div>
            </div>
          </div>

          {/* Timing, Fixed Payment Date, Skills & Work Schedule */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block mb-1">{t.workingHours}</span>
              <strong className="text-slate-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" /> {localizedJob.workingHours}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block mb-1">{t.weeklyHoliday}</span>
              <strong className="text-slate-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" /> {localizedJob.weeklyHoliday}
              </strong>
            </div>
            <div className="col-span-2 pt-2 border-t border-slate-200 space-y-1">
              <div>
                <span className="text-slate-500">{t.overtimeRate}: </span>
                <strong className="text-emerald-700">{job.overtimeRate}</strong>
              </div>
              <div>
                <span className="text-slate-500">
                  {isHi ? 'भुगतान तिथि / चक्र: ' : 'Fixed Payment Date: '}
                </span>
                <strong className="text-slate-800">
                  {job.paymentSchedule || (isHi ? 'काम समाप्ति / तय साप्ताहिक तिथि' : 'On completion / weekly pay date')}
                </strong>
              </div>
              {job.requiredSkills && (
                <div>
                  <span className="text-slate-500">{isHi ? 'जरूरी कौशल: ' : 'Required Skills: '}</span>
                  <strong className="text-slate-800">{job.requiredSkills}</strong>
                </div>
              )}
              {job.workDate && (
                <div>
                  <span className="text-slate-500">
                    🌾 {getAgriUiStrings(language).workDateLabel}:{' '}
                  </span>
                  <strong className="text-emerald-800">{job.workDate}</strong>
                </div>
              )}
              {job.cropOrFarmInfo && (
                <div>
                  <span className="text-slate-500">
                    {getAgriUiStrings(language).cropAreaLabel}:{' '}
                  </span>
                  <strong className="text-slate-800">{job.cropOrFarmInfo}</strong>
                </div>
              )}
              {job.facilityConditions && (
                <div>
                  <span className="text-slate-500">{isHi ? 'सुविधा शर्तें: ' : 'Facility Conditions: '}</span>
                  <span className="text-slate-700 font-medium">{job.facilityConditions}</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">{t.jobDescription}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{displayDesc}</p>
          </div>

          {/* Interview Options */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3">
            <h4 className="font-bold text-amber-900 text-xs uppercase flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-700" />
              {t.interviewOptions}
            </h4>
            <p className="text-xs text-amber-800">{displayInterview}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => onOpenVideoInterview(localizedJob.title)}
                className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow"
              >
                <Video className="w-4 h-4" />
                <span>🎥 {t.liveVideoInterview}</span>
              </button>

              <button
                onClick={() => setOfflineBooked(true)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow ${
                  offlineBooked ? 'bg-emerald-700 text-white' : 'bg-slate-800 hover:bg-slate-900 text-white'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{offlineBooked ? `✓ ${t.offlineBooked}` : `🏢 ${t.offlineWalkIn}`}</span>
              </button>
            </div>
          </div>

          {/* Marketplace Legal Responsibility Disclaimer */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-700 flex items-start gap-2">
            <Scale className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t.marketplaceDisclaimer}{' '}
              {isHi
                ? 'कार्यस्थल सुरक्षा व दुर्घटना की कानूनी जिम्मेदारी संबंधित कंपनी, ठेकेदार या काम देने वाले की होगी।'
                : 'Legal responsibility for workplace safety rests with the company, contractor, or employer.'}
            </p>
          </div>

          {/* Worker Application Note in Chosen Language */}
          {!applied && (
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                {t.applyInYourLang} ({langMeta.nativeName})
              </label>
              <input
                type="text"
                value={applicationNote}
                onChange={(e) => setApplicationNote(e.target.value)}
                placeholder={t.applicationNotePlaceholder}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          )}
        </div>

        {/* Modal Footer / Apply Button */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex gap-3 sticky bottom-0">
          <button
            onClick={() => onOpenChat(localizedJob.title, job.employerName)}
            className="flex-1 py-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" /> {t.chat}
          </button>
          <button
            onClick={handleApplyClick}
            disabled={applied}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg ${
              applied
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            {applied ? `✓ ${t.appliedSubmitted}` : t.applyNow}
          </button>
        </div>
      </div>
    </div>
  );
};
