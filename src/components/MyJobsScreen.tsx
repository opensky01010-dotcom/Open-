import React from 'react';
import { Job, Language, UserRole, Application } from '../types';
import { getLanguageMeta } from '../data/languages';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import { Briefcase, CheckCircle2, MapPin, Video, XCircle } from 'lucide-react';

interface MyJobsScreenProps {
  jobs: Job[];
  appliedJobIds: string[];
  applications?: Application[];
  currentRole: UserRole;
  language: Language;
  onSelectJob: (job: Job) => void;
  onOpenVideoInterview: (jobTitle: string) => void;
  onCloseJob: (jobId: string) => void;
}

export const MyJobsScreen: React.FC<MyJobsScreenProps> = ({
  jobs,
  appliedJobIds,
  applications = [],
  currentRole,
  language,
  onSelectJob,
  onOpenVideoInterview,
  onCloseJob,
}) => {
  const t = getTranslations(language);

  const myAppliedJobs = jobs.filter((j) => appliedJobIds.includes(j.id));
  const myPostedJobs = jobs.filter(
    (j) =>
      (j.employerId === 'current_employer' || j.employerRole === currentRole) &&
      (!j.filledVacancies || j.filledVacancies < j.vacancies)
  );

  const isEmployer =
    currentRole === 'company' || currentRole === 'contractor' || currentRole === 'homeowner';

  return (
    <div className="space-y-6 pb-20 max-w-2xl mx-auto">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-black text-slate-900">
          {isEmployer ? t.postedVacancies : t.myApplications}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {isEmployer ? t.manageJobsSub : t.trackAppsSub}
        </p>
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

                  <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.salaryOffer}</span>
                      <strong className="text-emerald-900 text-sm">
                        ₹{job.salaryDaily} {t.perDay}
                      </strong>
                    </div>
                    <button
                      onClick={() => onOpenVideoInterview(locJob.title)}
                      className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <Video className="w-3.5 h-3.5" /> {t.joinVideoInterview}
                    </button>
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
