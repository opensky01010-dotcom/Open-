import React, { useState } from 'react';
import { Job, Language } from '../types';
import { PROFESSIONS } from '../data/mockData';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import { Search, Filter, MapPin, ShieldCheck, Utensils, Home, Briefcase } from 'lucide-react';

interface SearchScreenProps {
  jobs: Job[];
  language: Language;
  onSelectJob: (job: Job) => void;
  initialProfession?: string;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  jobs,
  language,
  onSelectJob,
  initialProfession = 'all',
}) => {
  const t = getTranslations(language);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProf, setSelectedProf] = useState(initialProfession);
  const [maxDist, setMaxDist] = useState(25);
  const [foodOnly, setFoodOnly] = useState(false);
  const [stayOnly, setStayOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filteredJobs = jobs.filter((job) => {
    const isClosed = job.filledVacancies && job.vacancies && job.filledVacancies >= job.vacancies;
    if (isClosed) return false;
    const locJob = getLocalizedJob(job, language);
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      job.title.toLowerCase().includes(q) ||
      job.titleHi.toLowerCase().includes(q) ||
      locJob.title.toLowerCase().includes(q) ||
      job.location.address.toLowerCase().includes(q) ||
      job.employerName.toLowerCase().includes(q) ||
      getProfessionLabel(job.profession, language).toLowerCase().includes(q);
    const matchesProf = selectedProf === 'all' || job.profession === selectedProf;
    const matchesDist = job.location.distanceKm <= maxDist;
    const matchesFood = !foodOnly || job.perks.food;
    const matchesStay = !stayOnly || job.perks.accommodation;
    const matchesVer = !verifiedOnly || job.employerVerified;

    return matchesSearch && matchesProf && matchesDist && matchesFood && matchesStay && matchesVer;
  });

  return (
    <div className="space-y-4 pb-16">
      {/* Search Input Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 sticky top-16 z-30 space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-slate-100 pl-11 pr-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
          />
        </div>

        {/* Profession Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedProf('all')}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
              selectedProf === 'all' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.allProfessions}
          </button>
          {PROFESSIONS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProf(p.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
                selectedProf === p.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {getProfessionLabel(p.id, language)}
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> {t.filtersLabel}:
          </span>
          <select
            value={maxDist}
            onChange={(e) => setMaxDist(Number(e.target.value))}
            className="bg-slate-100 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg border-none focus:ring-1 focus:ring-emerald-600"
          >
            <option value={5}>≤ 5 km</option>
            <option value={10}>≤ 10 km</option>
            <option value={25}>≤ 25 km</option>
            <option value={50}>≤ 50 km</option>
          </select>

          <button
            onClick={() => setFoodOnly(!foodOnly)}
            className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition ${
              foodOnly ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" /> {t.freeFoodShort}
          </button>

          <button
            onClick={() => setStayOnly(!stayOnly)}
            className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition ${
              stayOnly ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Home className="w-3.5 h-3.5" /> {t.stayShort}
          </button>

          <button
            onClick={() => setVerifiedOnly(!verifiedOnly)}
            className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition ${
              verifiedOnly ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> {t.verifiedEmployer}
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center text-xs text-slate-500 px-1">
        <span>
          <strong className="text-emerald-700">{filteredJobs.length}</strong> {t.showingJobs}
        </span>
        <span>Live GPS</span>
      </div>

      {/* Jobs List */}
      <div className="space-y-3">
        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-800 text-base">{t.noJobsFound}</h4>
          </div>
        ) : (
          filteredJobs.map((job) => {
            const locJob = getLocalizedJob(job, language);
            return (
              <div
                key={job.id}
                onClick={() => onSelectJob(job)}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 hover:border-emerald-500 cursor-pointer transition flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-lg font-semibold">
                      {getProfessionLabel(job.profession, language)}
                    </span>
                    {job.employerVerified && (
                      <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                        <ShieldCheck className="w-3 h-3 text-blue-600" /> {t.verifiedBadge}
                      </span>
                    )}
                    {job.urgent && (
                      <span className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                        {t.urgentBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{locJob.title}</h3>

                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {job.location.address} •{' '}
                    <strong className="text-emerald-700">
                      {job.location.distanceKm} km {t.awayLabel}
                    </strong>
                  </p>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {job.perks.food && (
                      <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        🍛 {t.freeFoodShort}
                      </span>
                    )}
                    {job.perks.accommodation && (
                      <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                        🏠 {t.stayShort}
                      </span>
                    )}
                    {job.perks.pf && (
                      <span className="bg-purple-50 text-purple-800 px-2 py-0.5 rounded-md font-medium">
                        🛡️ {t.pf}
                      </span>
                    )}
                    {job.perks.esic && (
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                        💊 {t.esic}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col justify-between sm:justify-center items-end border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block">{t.dailySalary}</span>
                    <div className="text-lg font-black text-emerald-900">₹{job.salaryDaily}</div>
                    <span className="text-xs text-slate-500">
                      ₹{job.salaryMonthly} {t.perMonth}
                    </span>
                  </div>
                  <span className="mt-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition">
                    {t.applyNow} →
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
