import React, { useState, useEffect } from 'react';
import { ContactRequest, Job, Language, User, UserRole } from '../types';
import { PROFESSIONS } from '../data/mockData';
import {
  AGRICULTURE_TASKS,
  getAgriUiStrings,
  isAgricultureProfession,
} from '../data/agricultureData';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import {
  canEmployerViewWorkerContact,
  isWorkerVisibleOnPublicMap,
  maskHomeAddress,
  maskPhoneNumber,
} from '../utils/locationPrivacy';
import {
  Search,
  Filter,
  MapPin,
  ShieldCheck,
  Utensils,
  Home,
  Briefcase,
  Sprout,
  PhoneCall,
  Calendar,
  Send,
} from 'lucide-react';

interface SearchScreenProps {
  jobs: Job[];
  workers?: User[];
  language: Language;
  currentRole?: UserRole;
  viewerId?: string;
  contactRequests?: ContactRequest[];
  onSelectJob: (job: Job) => void;
  onSelectWorker?: (worker: User) => void;
  initialProfession?: string;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  jobs,
  workers = [],
  language,
  currentRole = 'worker',
  viewerId = 'current_employer',
  contactRequests = [],
  onSelectJob,
  onSelectWorker,
  initialProfession = 'all',
}) => {
  const t = getTranslations(language);
  const agriUi = getAgriUiStrings(language);
  const isHi = language === 'hi';

  const [categoryTab, setCategoryTab] = useState<'all' | 'agriculture' | 'farm_workers'>(
    isAgricultureProfession(initialProfession) ? 'agriculture' : 'all'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProf, setSelectedProf] = useState(initialProfession);
  const [maxDist, setMaxDist] = useState(25);
  const [foodOnly, setFoodOnly] = useState(false);
  const [stayOnly, setStayOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    setSelectedProf(initialProfession);
    if (isAgricultureProfession(initialProfession)) {
      setCategoryTab('agriculture');
    }
  }, [initialProfession]);

  const filteredJobs = jobs.filter((job) => {
    const isClosed =
      job.status === 'closed' ||
      job.status === 'removed' ||
      (job.filledVacancies && job.vacancies && job.filledVacancies >= job.vacancies);
    if (isClosed) return false;

    const isAgriJob = job.category === 'agriculture' || isAgricultureProfession(job.profession);
    if (categoryTab === 'agriculture' && !isAgriJob) return false;

    const locJob = getLocalizedJob(job, language);
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      job.title.toLowerCase().includes(q) ||
      job.titleHi.toLowerCase().includes(q) ||
      locJob.title.toLowerCase().includes(q) ||
      job.location.address.toLowerCase().includes(q) ||
      job.employerName.toLowerCase().includes(q) ||
      (job.cropOrFarmInfo || '').toLowerCase().includes(q) ||
      getProfessionLabel(job.profession, language).toLowerCase().includes(q);

    const matchesProf =
      selectedProf === 'all' ||
      job.profession === selectedProf ||
      (selectedProf === 'farmer' && isAgriJob);
    const matchesDist = job.location.distanceKm <= maxDist;
    const matchesFood = !foodOnly || job.perks.food;
    const matchesStay = !stayOnly || job.perks.accommodation;
    const matchesVer = !verifiedOnly || job.employerVerified;

    return matchesSearch && matchesProf && matchesDist && matchesFood && matchesStay && matchesVer;
  });

  const agriProfiles = workers.filter((w) => {
    const isAgriProfile =
      w.role === 'farmer' ||
      isAgricultureProfession(w.profession || '') ||
      Boolean(w.farmDetails?.agriSkills && w.farmDetails.agriSkills.length > 0);
    if (!isAgriProfile) return false;
    if (w.role !== 'farmer' && !isWorkerVisibleOnPublicMap(w)) return false;

    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      w.name.toLowerCase().includes(q) ||
      maskHomeAddress(w.location.address, language).toLowerCase().includes(q) ||
      (w.skills || []).some((s) => s.toLowerCase().includes(q)) ||
      (w.farmDetails?.mainCrops || '').toLowerCase().includes(q);

    const matchesProf =
      selectedProf === 'all' ||
      w.profession === selectedProf ||
      Boolean(w.farmDetails?.agriSkills?.includes(selectedProf));

    return matchesSearch && matchesProf;
  });

  const activePillList =
    categoryTab === 'agriculture' || categoryTab === 'farm_workers'
      ? AGRICULTURE_TASKS.map((a) => ({ id: a.id, emoji: a.emoji }))
      : [
          ...PROFESSIONS.map((p) => ({ id: p.id, emoji: '' })),
          ...AGRICULTURE_TASKS.map((a) => ({ id: a.id, emoji: a.emoji })),
        ];

  return (
    <div className="space-y-4 pb-16">
      {/* Search Input & Category Mode Switcher */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 sticky top-16 z-30 space-y-3">
        {/* Category Tabs: All vs Agriculture vs Farm Workers/Farmers */}
        <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setCategoryTab('all');
              setSelectedProf('all');
            }}
            className={`flex-1 py-2 px-3 rounded-xl whitespace-nowrap transition ${
              categoryTab === 'all'
                ? 'bg-emerald-700 text-white shadow'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            🌐 {agriUi.allJobsTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setCategoryTab('agriculture');
              if (!isAgricultureProfession(selectedProf)) setSelectedProf('all');
            }}
            className={`flex-1 py-2 px-3 rounded-xl whitespace-nowrap transition flex items-center justify-center gap-1 ${
              categoryTab === 'agriculture'
                ? 'bg-lime-700 text-white shadow'
                : 'text-lime-900 hover:bg-lime-100'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>🌾 {agriUi.agriCategoryTab}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCategoryTab('farm_workers');
              if (!isAgricultureProfession(selectedProf)) setSelectedProf('all');
            }}
            className={`flex-1 py-2 px-3 rounded-xl whitespace-nowrap transition ${
              categoryTab === 'farm_workers'
                ? 'bg-teal-700 text-white shadow'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            👨‍🌾 {agriUi.farmWorkersTab}
          </button>
        </div>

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

        {/* Profession / 10 Agriculture Tasks Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedProf('all')}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
              selectedProf === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {categoryTab === 'all' ? t.allProfessions : agriUi.allAgriTasks}
          </button>
          {activePillList.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProf(p.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition flex items-center gap-1 ${
                selectedProf === p.id
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {p.emoji && <span>{p.emoji}</span>}
              <span>{getProfessionLabel(p.id, language)}</span>
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        {categoryTab !== 'farm_workers' && (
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
        )}
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center text-xs text-slate-500 px-1">
        <span>
          <strong className="text-emerald-700">
            {categoryTab === 'farm_workers' ? agriProfiles.length : filteredJobs.length}
          </strong>{' '}
          {categoryTab === 'farm_workers'
            ? isHi
              ? 'किसान व कृषि मजदूर प्रोफाइल'
              : 'Farmer & Farm Worker Profiles'
            : t.showingJobs}
        </span>
        <span>Live GPS</span>
      </div>

      {/* Results List */}
      {categoryTab === 'farm_workers' ? (
        <div className="space-y-3">
          {agriProfiles.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
              <Sprout className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 text-base">{t.noJobsFound}</h4>
            </div>
          ) : (
            agriProfiles.map((person) => {
              const { allowed, request } = canEmployerViewWorkerContact(
                person.id,
                viewerId,
                contactRequests,
                currentRole
              );
              return (
                <div
                  key={person.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-200 flex flex-col sm:flex-row justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          person.role === 'farmer'
                            ? 'bg-lime-100 text-lime-900'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {person.role === 'farmer'
                          ? `🌾 ${agriUi.farmerRoleLabel}`
                          : `🧑‍🌾 ${agriUi.farmWorkerRoleLabel}`}
                      </span>
                      {person.verified && (
                        <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          ✓ {t.verifiedBadge}
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 text-base">{person.name}</h4>
                    <p className="text-xs text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />{' '}
                      {maskHomeAddress(person.location.address, language)}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600">
                      {allowed ? person.phone : maskPhoneNumber(person.phone)}
                    </p>
                    {person.farmDetails?.farmSize && (
                      <p className="text-xs text-lime-900 font-semibold">
                        🚜 {person.farmDetails.farmSize} • {person.farmDetails.machinery}
                      </p>
                    )}
                    {(person.skills || person.farmDetails?.agriSkills) && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(person.farmDetails?.agriSkills || []).map((sid) => (
                          <span
                            key={sid}
                            className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold px-2 py-0.5 rounded-md"
                          >
                            {getProfessionLabel(sid, language)}
                          </span>
                        ))}
                        {(person.skills || []).map((sk) => (
                          <span
                            key={sk}
                            className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-md"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex sm:flex-col justify-between items-end border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-4 gap-2">
                    <span className="text-xs font-bold text-amber-600">⭐ {person.rating}</span>
                    {allowed ? (
                      <a
                        href={`tel:${person.phone.replace(/\s+/g, '')}`}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> {t.call}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectWorker?.(person)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow ${
                          request?.status === 'pending'
                            ? 'bg-blue-100 text-blue-900'
                            : 'bg-blue-700 hover:bg-blue-800 text-white'
                        }`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {request?.status === 'pending'
                            ? isHi
                              ? '⏳ अनुरोध भेजा'
                              : 'Sent'
                            : isHi
                            ? 'Contact Request'
                            : 'Send Request'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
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
                      {(job.category === 'agriculture' || isAgricultureProfession(job.profession)) && (
                        <span className="bg-lime-100 text-lime-900 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          🌾 {agriUi.agriCategoryTab}
                        </span>
                      )}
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
                    <p className="text-[11px] text-slate-600 font-medium">
                      👤 {job.employerName} {job.employerPhone ? `• 📞 ${job.employerPhone}` : ''}
                    </p>
                    {(job.workDate || job.cropOrFarmInfo) && (
                      <p className="text-[11px] text-lime-900 font-semibold flex items-center gap-2 flex-wrap">
                        {job.workDate && (
                          <span className="inline-flex items-center gap-1 bg-lime-50 border border-lime-200 px-2 py-0.5 rounded-md">
                            <Calendar className="w-3 h-3 text-lime-700" /> {job.workDate}
                          </span>
                        )}
                        {job.cropOrFarmInfo && <span>🌾 {job.cropOrFarmInfo}</span>}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {(job.accidentInsuranceAvailable ?? job.perks.esic) ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                          🛡️ {t.insuranceAvailableBadge}
                        </span>
                      ) : (
                        <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-md font-semibold">
                          ⚠️ {t.noInsuranceBadge}
                        </span>
                      )}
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
      )}
    </div>
  );
};
