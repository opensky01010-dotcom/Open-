import React, { useState } from 'react';
import {
  Job,
  Language,
  UserRole,
  Application,
  WorkAgreement,
  GpsCheckIn,
  ContactRequest,
  WorkerPrivacySettings,
} from '../types';
import { getLanguageMeta } from '../data/languages';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import { getPrivacyStrings } from '../utils/locationPrivacy';
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  Video,
  XCircle,
  Navigation,
  FileSignature,
  ShieldCheck,
  PowerOff,
  Ban,
} from 'lucide-react';

interface MyJobsScreenProps {
  jobs: Job[];
  appliedJobIds: string[];
  applications?: Application[];
  currentRole: UserRole;
  language: Language;
  workAgreements?: WorkAgreement[];
  gpsCheckIns?: GpsCheckIn[];
  contactRequests?: ContactRequest[];
  currentUserId?: string;
  currentUserAvailable?: boolean;
  workerPrivacy?: WorkerPrivacySettings;
  completedJobIds?: string[];
  onCompleteWork?: (job: Job) => void;
  onRespondContactRequest?: (requestId: string, action: 'accepted' | 'rejected' | 'revoked') => void;
  onToggleAvailability?: (val: boolean) => void;
  onSelectJob: (job: Job) => void;
  onOpenVideoInterview: (jobTitle: string) => void;
  onCloseJob: (jobId: string) => void;
  onOpenWorkAgreement?: (job: Job) => void;
  onGpsCheckIn?: (job: Job) => void;
}

export const MyJobsScreen: React.FC<MyJobsScreenProps> = ({
  jobs,
  appliedJobIds,
  applications = [],
  currentRole,
  language,
  workAgreements = [],
  gpsCheckIns = [],
  contactRequests = [],
  currentUserId = 'user_1',
  currentUserAvailable = true,
  workerPrivacy,
  completedJobIds = [],
  onCompleteWork,
  onRespondContactRequest,
  onToggleAvailability,
  onSelectJob,
  onOpenVideoInterview,
  onCloseJob,
  onOpenWorkAgreement,
  onGpsCheckIn,
}) => {
  const t = getTranslations(language);
  const p = getPrivacyStrings(language);
  const isHi = language === 'hi';
  const [checkingInId, setCheckingInId] = useState<string | null>(null);

  const myAppliedJobs = jobs.filter((j) => appliedJobIds.includes(j.id));
  const myPostedJobs = jobs.filter(
    (j) =>
      (j.employerId === 'current_employer' || j.employerRole === currentRole) &&
      (!j.filledVacancies || j.filledVacancies < j.vacancies)
  );

  const isEmployer =
    currentRole === 'company' ||
    currentRole === 'contractor' ||
    currentRole === 'homeowner' ||
    currentRole === 'farmer';

  const triggerCheckIn = (job: Job) => {
    if (!onGpsCheckIn) return;
    setCheckingInId(job.id);
    setTimeout(() => {
      onGpsCheckIn(job);
      setCheckingInId(null);
    }, 350);
  };

  return (
    <div className="space-y-6 pb-20 max-w-2xl mx-auto">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h2 className="text-xl font-black text-slate-900">
            {isEmployer ? t.postedVacancies : t.myApplications}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isEmployer ? t.manageJobsSub : t.trackAppsSub}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] px-2.5 py-1 rounded-full font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          {isHi ? 'दोनों पक्ष सत्यापित' : 'Verified Account'}
        </span>
      </div>

      {isEmployer ? (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">
            {t.postedVacancies} ({myPostedJobs.length})
          </h3>
          {myPostedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">{t.noJobsFound}</p>
            </div>
          ) : (
            myPostedJobs.map((job) => {
              const locJob = getLocalizedJob(job, language);
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">
                      {getProfessionLabel(job.profession, language)}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{locJob.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      ₹{job.salaryDaily}
                      {t.perDay} • {t.vacanciesLabel}: {job.vacancies} ({job.filledVacancies || 0})
                    </p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => onSelectJob(job)}
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-xs font-bold transition"
                    >
                      {t.manageBtn}
                    </button>
                    <button
                      onClick={() => onCloseJob(job.id)}
                      className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold transition flex items-center gap-1"
                      title={t.closeVacancy}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{t.closeVacancy}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Worker Availability & Contact Request Quick Inbox */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-2.5 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h4 className="font-bold text-blue-950">
                  🛡️ {isHi ? 'उपलब्धता व संपर्क अनुमति स्थिति' : 'Availability & Contact Consent Status'}
                </h4>
                <p className="text-[11px] text-blue-800">
                  {currentUserAvailable
                    ? workerPrivacy?.autoDisableAvailabilityOnComplete
                      ? isHi
                        ? 'उपलब्धता ON • काम पूरा होने पर अपने आप OFF सक्रिय है'
                        : 'Available ON • Auto-OFF on job completion enabled'
                      : isHi
                      ? 'उपलब्धता ON'
                      : 'Available ON'
                    : isHi
                    ? 'उपलब्धता OFF (काम पूरा होने पर / मैन्युअल रूप से बंद)'
                    : 'Availability OFF (Auto-disabled / Paused)'}
                </p>
              </div>
              {onToggleAvailability && (
                <button
                  type="button"
                  onClick={() => onToggleAvailability(!currentUserAvailable)}
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    currentUserAvailable ? 'bg-emerald-700 text-white' : 'bg-slate-700 text-white'
                  }`}
                >
                  {currentUserAvailable ? 'Available ON' : 'Available OFF (Turn ON)'}
                </button>
              )}
            </div>

            {contactRequests.filter((r) => r.workerId === currentUserId && r.status === 'pending').length > 0 && (
              <div className="space-y-2 pt-2 border-t border-blue-200">
                <p className="font-bold text-amber-900">
                  📩 {isHi ? 'नए संपर्क अनुरोध (Contact Requests):' : 'Pending Contact Requests:'}
                </p>
                {contactRequests
                  .filter((r) => r.workerId === currentUserId && r.status === 'pending')
                  .map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-amber-200 rounded-xl p-2.5 flex flex-col sm:flex-row justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {req.employerName} • {req.jobTitle} (₹{req.proposedDailyWage}/{isHi ? 'दिन' : 'day'})
                        </p>
                        <p className="text-[11px] text-slate-600">{req.workAreaApprox}</p>
                      </div>
                      {onRespondContactRequest && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRespondContactRequest(req.id, 'accepted')}
                            className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg font-bold"
                          >
                            ✓ {isHi ? 'स्वीकारें' : 'Accept'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRespondContactRequest(req.id, 'rejected')}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold inline-flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" /> {isHi ? 'अस्वीकारें' : 'Reject'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <h3 className="font-bold text-slate-800 text-sm">
            {t.myApplications} ({myAppliedJobs.length})
          </h3>
          {myAppliedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">{t.trackAppsSub}</p>
            </div>
          ) : (
            myAppliedJobs.map((job) => {
              const locJob = getLocalizedJob(job, language);
              const appRecord = applications.find((a) => a.jobId === job.id);
              const appLangMeta = appRecord?.workerLanguage
                ? getLanguageMeta(appRecord.workerLanguage)
                : null;
              const signedAgreement = workAgreements.find((a) => a.jobId === job.id);
              const latestCheckIn = gpsCheckIns.find((c) => c.jobId === job.id);

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-md font-bold">
                        {getProfessionLabel(job.profession, language)}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1.5">{locJob.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {job.location.address}
                      </p>
                      {appRecord?.note && (
                        <p className="text-xs text-slate-600 mt-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                          "{appRecord.note}" {appLangMeta ? `(${appLangMeta.nativeName})` : ''}
                        </p>
                      )}
                    </div>
                    <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1 whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {t.appliedBadge}
                    </span>
                  </div>

                  {/* GPS Check-In & Digital Work Agreement Action Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {onGpsCheckIn && (
                      <button
                        type="button"
                        onClick={() => triggerCheckIn(job)}
                        className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition ${
                          latestCheckIn
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-blue-600 hover:bg-blue-700 border-blue-600 text-white'
                        }`}
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>
                          {checkingInId === job.id
                            ? isHi
                              ? 'GPS जांच हो रही...'
                              : 'Checking GPS...'
                            : latestCheckIn
                            ? `✓ GPS Check-In (${latestCheckIn.checkedInAt})`
                            : isHi
                            ? '📍 साइट GPS चेक-इन करें'
                            : '📍 GPS Site Check-In'}
                        </span>
                      </button>
                    )}

                    {onOpenWorkAgreement && (
                      <button
                        type="button"
                        onClick={() => onOpenWorkAgreement(job)}
                        className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition ${
                          signedAgreement
                            ? 'bg-teal-50 border-teal-300 text-teal-900'
                            : 'bg-slate-900 hover:bg-black border-slate-900 text-white'
                        }`}
                      >
                        <FileSignature className="w-3.5 h-3.5" />
                        <span>
                          {signedAgreement
                            ? `✓ Work Agreement (${signedAgreement.id})`
                            : isHi
                            ? '📄 Work Agreement देखें'
                            : '📄 View Work Agreement'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.salaryOffer}</span>
                      <strong className="text-emerald-900 text-sm">
                        ₹{job.salaryDaily} {t.perDay}
                      </strong>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {onCompleteWork && (
                        <button
                          type="button"
                          disabled={completedJobIds.includes(job.id)}
                          onClick={() => onCompleteWork(job)}
                          className={`py-1.5 px-3 rounded-lg font-bold flex items-center gap-1.5 transition shadow ${
                            completedJobIds.includes(job.id)
                              ? 'bg-emerald-100 text-emerald-900 cursor-default'
                              : 'bg-slate-900 hover:bg-black text-white'
                          }`}
                        >
                          <PowerOff className="w-3.5 h-3.5" />
                          <span>
                            {completedJobIds.includes(job.id)
                              ? isHi
                                ? '✓ काम पूरा हुआ (Auto-OFF)'
                                : '✓ Completed (Auto-OFF)'
                              : p.markWorkDoneBtn}
                          </span>
                        </button>
                      )}
                      <button
                        onClick={() => onOpenVideoInterview(locJob.title)}
                        className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 transition shadow"
                      >
                        <Video className="w-3.5 h-3.5" /> {t.joinVideoInterview}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
