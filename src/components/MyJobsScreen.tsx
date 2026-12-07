import React from 'react';
import { Job, Language, UserRole } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Briefcase, Calendar, CheckCircle2, Clock, MapPin, Video, Trash2, XCircle } from 'lucide-react';

interface MyJobsScreenProps {
  jobs: Job[];
  appliedJobIds: string[];
  currentRole: UserRole;
  language: Language;
  onSelectJob: (job: Job) => void;
  onOpenVideoInterview: (jobTitle: string) => void;
  onCloseJob: (jobId: string) => void;
}

export const MyJobsScreen: React.FC<MyJobsScreenProps> = ({
  jobs,
  appliedJobIds,
  currentRole,
  language,
  onSelectJob,
  onOpenVideoInterview,
  onCloseJob,
}) => {
  const t = TRANSLATIONS[language];

  const myAppliedJobs = jobs.filter(j => appliedJobIds.includes(j.id));
  const myPostedJobs = jobs.filter(j => (j.employerId === 'current_employer' || j.employerRole === currentRole) && (!j.filledVacancies || j.filledVacancies < j.vacancies));

  const isEmployer = currentRole === 'company' || currentRole === 'contractor' || currentRole === 'homeowner';

  return (
    <div className="space-y-6 pb-20 max-w-2xl mx-auto">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-black text-slate-900">
          {isEmployer ? t.postedVacancies : t.myApplications}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {isEmployer 
            ? (language === 'hi' ? 'अपनी सक्रिय जॉब पोस्टिंग और उम्मीदवारों के आवेदन प्रबंधित करें।' : 'Manage your active job postings and candidate applications.')
            : (language === 'hi' ? 'आपके द्वारा आवेदन की गई नौकरियों और आगामी इंटरव्यू की स्थिति ट्रैक करें।' : 'Track the status of jobs you have applied to and upcoming interview schedules.')}
        </p>
      </div>

      {isEmployer ? (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">
            {language === 'hi' ? `सक्रिय जॉब लिस्टिंग (${myPostedJobs.length})` : `Your Active Job Listings (${myPostedJobs.length})`}
          </h3>
          {myPostedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'आपने अभी तक कोई नौकरी पोस्ट नहीं की है। पोस्ट करने के लिए "नौकरी डालें" टैब का उपयोग करें।' : 'You haven\'t posted any jobs yet. Use the \'Post Job\' tab to create one.'}
              </p>
            </div>
          ) : (
            myPostedJobs.map((job) => (
              <div key={job.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">{job.profession}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{language === 'hi' ? job.titleHi : job.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">₹{job.salaryDaily}/day • Vacancies: {job.vacancies} ({job.filledVacancies || 0} filled)</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => onSelectJob(job)}
                    className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-xs font-bold transition"
                  >
                    {language === 'hi' ? 'विवरण' : 'Manage'}
                  </button>
                  <button
                    onClick={() => onCloseJob(job.id)}
                    className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold transition flex items-center gap-1"
                    title="Mark Vacancy Closed"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'नौकरी बंद करें (Close)' : 'Close Vacancy'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">
            {language === 'hi' ? `मेरे आवेदन (${myAppliedJobs.length})` : `Applied Jobs (${myAppliedJobs.length})`}
          </h3>
          {myAppliedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'आपने अभी तक किसी नौकरी के लिए आवेदन नहीं किया है। मैप या सर्च टैब से खोजें।' : 'You have not applied to any jobs yet. Explore nearby jobs on the map or search tab.'}
              </p>
            </div>
          ) : (
            myAppliedJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-md font-bold uppercase">
                      {job.profession}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                      {language === 'hi' ? job.titleHi : job.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {job.location.address}
                    </p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {language === 'hi' ? 'आवेदित' : 'Applied'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">{language === 'hi' ? 'वेतन प्रस्ताव' : 'Salary Offer'}</span>
                    <strong className="text-emerald-900 text-sm">₹{job.salaryDaily} / day</strong>
                  </div>
                  <button
                    onClick={() => onOpenVideoInterview(job.title)}
                    className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center gap-1.5 transition shadow"
                  >
                    <Video className="w-3.5 h-3.5" /> {language === 'hi' ? 'वीडियो इंटरव्यू' : 'Join Video Interview'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
