import React, { useState } from 'react';
import { Job, Language, WorkAgreement } from '../types';
import {
  X,
  FileSignature,
  CheckCircle,
  ShieldCheck,
  MapPin,
  Clock,
  IndianRupee,
  Calendar,
  HardHat,
  Utensils,
} from 'lucide-react';

interface WorkAgreementModalProps {
  job: Job;
  workerName: string;
  workerVerified?: boolean;
  language: Language;
  existingAgreement?: WorkAgreement | null;
  onSignAgreement: (agreement: WorkAgreement) => void;
  onClose: () => void;
}

export const WorkAgreementModal: React.FC<WorkAgreementModalProps> = ({
  job,
  workerName,
  workerVerified = true,
  language,
  existingAgreement,
  onSignAgreement,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [checked, setChecked] = useState<boolean>(Boolean(existingAgreement));

  const paymentSchedule =
    job.paymentSchedule ||
    (isHi ? 'काम समाप्ति पर / तय साप्ताहिक तारीख को' : 'Upon completion / fixed weekly pay date');
  const facilityConditions =
    job.facilityConditions ||
    (job.perks.food || job.perks.accommodation
      ? isHi
        ? 'पोस्ट में बताए अनुसार भोजन/आवास/पानी बिना अतिरिक्त कटौती के उपलब्ध'
        : 'Food/Stay/Water as disclosed in job post with no hidden deductions'
      : isHi
      ? 'साइट पर पीने का पानी और बाथरूम सुविधा उपलब्ध'
      : 'Drinking water & bathroom access on site');

  const handleSign = () => {
    if (!checked) return;
    const agreement: WorkAgreement = {
      id: existingAgreement?.id || `AGR-${Math.floor(10000 + Math.random() * 90000)}`,
      jobId: job.id,
      jobTitle: isHi ? job.titleHi || job.title : job.title,
      employerName: job.employerName,
      workerName,
      salaryDaily: job.salaryDaily,
      workingHours: job.workingHours,
      paymentSchedule,
      siteAddress: job.location.address,
      facilityConditions,
      safetyGearProvided: job.safetyGearProvided !== false,
      insuranceStatus:
        job.accidentInsuranceAvailable ?? job.perks.esic
          ? job.insurancePolicyDetails || 'Accident Insurance Available'
          : isHi
          ? 'बीमा उपलब्ध नहीं — नियोक्ता की जिम्मेदारी'
          : 'No Policy — Employer Direct Responsibility',
      signedAt: new Date().toLocaleString(),
    };
    onSignAgreement(agreement);
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[60] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-emerald-200 flex flex-col my-auto">
        <div className="bg-gradient-to-r from-slate-900 to-emerald-900 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-400/40">
              <FileSignature className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg">
                📄 {isHi ? 'डिजिटल कार्य अनुबंध (Work Agreement)' : 'Digital Work Agreement'}
              </h3>
              <p className="text-xs text-emerald-200">
                {isHi
                  ? 'काम शुरू करने से पहले मजदूरी, समय, भुगतान तिथि और शर्तें पक्की करें'
                  : 'Lock wage, work hours, pay date & site safety terms before work starts'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Dual Verified Parties */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                {isHi ? 'काम देने वाला (Employer)' : 'Job Provider'}
              </span>
              <strong className="text-slate-900 text-xs block mt-0.5">{job.employerName}</strong>
              {job.employerVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Badge
                </span>
              )}
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <span className="text-[10px] font-bold text-blue-700 uppercase block">
                {isHi ? 'कामगार (Worker)' : 'Worker'}
              </span>
              <strong className="text-slate-900 text-xs block mt-0.5">{workerName}</strong>
              {workerVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 mt-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Badge
                </span>
              )}
            </div>
          </div>

          {/* Core Fixed Terms */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-start gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'तय मजदूरी:' : 'Fixed Wage:'} ₹{job.salaryDaily} / {isHi ? 'दिन' : 'day'} (₹{job.salaryMonthly}/{isHi ? 'माह' : 'mo'})
                </strong>
                <p className="text-[11px] text-slate-600">
                  {isHi
                    ? 'बिना दोनों पक्षों की सहमति के बाद में मजदूरी कम नहीं की जाएगी।'
                    : 'Agreed wage cannot be reduced later without mutual consent.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'भुगतान की तारीख / चक्र:' : 'Payment Schedule:'}
                </strong>{' '}
                <span className="text-slate-700">{paymentSchedule}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'काम का समय:' : 'Work Hours:'}
                </strong>{' '}
                <span className="text-slate-700">{job.workingHours} ({job.overtimeRate} OT)</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'सटीक कार्य स्थान:' : 'Exact Work Location:'}
                </strong>{' '}
                <span className="text-slate-700">{job.location.address}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Utensils className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'रहने/खाने/पानी की शर्तें:' : 'Facility Conditions:'}
                </strong>{' '}
                <span className="text-slate-700">{facilityConditions}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <HardHat className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">
                  {isHi ? 'सुरक्षा व बीमा स्थिति:' : 'Safety & Insurance:'}
                </strong>{' '}
                <span className="text-slate-700">
                  {job.insurancePolicyDetails || (job.perks.esic ? 'ESIC Insured' : 'No Policy')}
                </span>
              </div>
            </div>
          </div>

          {/* Mutual Commitments */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-1.5 text-[11px] text-amber-950">
            <p className="font-bold">
              ⚖️ {isHi ? 'दोनों पक्षों की आपसी शर्तें:' : 'Mutual Obligations:'}
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                {isHi
                  ? 'कामगार: कार्य ईमानदारी व तय गुणवत्ता से करेगा, औजार/मशीन/सामान की सुरक्षा रखेगा, और अनुपस्थिति से पहले सूचना देगा।'
                  : 'Worker: Perform work honestly to agreed quality, safeguard employer tools/property, and give advance notice before absence.'}
              </li>
              <li>
                {isHi
                  ? 'नियोक्ता: तय समय पर डिजिटल रिकॉर्ड सहित पूरा भुगतान करेगा, सुरक्षा उपकरण देगा और कोई अवैध कटौती नहीं करेगा।'
                  : 'Employer: Pay full agreed wages on time with digital record, provide safety gear, and deduct no illegal fees.'}
              </li>
            </ul>
          </div>

          {existingAgreement ? (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center gap-3 text-emerald-900">
              <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <div className="font-bold text-sm">
                  ✓ {isHi ? 'डिजिटल Work Agreement सुरक्षित है' : 'Digital Work Agreement Signed'}
                </div>
                <div className="text-[11px]">
                  ID: <strong>{existingAgreement.id}</strong> • {existingAgreement.signedAt}
                </div>
              </div>
            </div>
          ) : (
            <>
              <label className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-700 rounded flex-shrink-0"
                />
                <span className="font-semibold text-slate-800">
                  {isHi
                    ? 'मैंने तय मजदूरी, भुगतान की तारीख, सुरक्षा शर्तें व काम के नियम पढ़ लिए हैं और इस डिजिटल Work Agreement को स्वीकार करता हूँ।'
                    : 'I have reviewed the fixed wage, payment date, safety disclosures, and agree to sign this Digital Work Agreement.'}
                </span>
              </label>

              <button
                type="button"
                disabled={!checked}
                onClick={handleSign}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 ${
                  checked
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <FileSignature className="w-5 h-5" />
                {isHi ? 'डिजिटल Work Agreement स्वीकार करें' : 'Accept & Save Digital Work Agreement'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
