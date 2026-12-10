import React, { useState } from 'react';
import { ContactRequest, Job, Language, User, UserRole, WorkerPrivacySettings } from '../types';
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
  getApproximateCoords,
  getPrivacyStrings,
  getPublicJobAddress,
  isWorkerVisibleOnPublicMap,
  maskHomeAddress,
  maskPhoneNumber,
} from '../utils/locationPrivacy';
import { MapPin, Navigation, Filter, ShieldCheck, Zap, Hammer, Wrench, Paintbrush, Truck, Users, Home, Flame, Compass, Map as MapIcon, List, Sprout, Lock, Ban, Power, Send, PhoneCall } from 'lucide-react';

interface MapViewProps {
  jobs: Job[];
  workers: User[];
  language: Language;
  currentRole?: UserRole;
  viewerId?: string;
  contactRequests?: ContactRequest[];
  workerPrivacy?: WorkerPrivacySettings;
  onToggleLocationConsent?: (allow: boolean) => void;
  onRevokeLocationConsent?: () => void;
  onSelectJob: (job: Job) => void;
  onSelectWorker?: (worker: User) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  jobs,
  workers,
  language,
  currentRole = 'worker',
  viewerId = 'current_employer',
  contactRequests = [],
  workerPrivacy,
  onToggleLocationConsent,
  onRevokeLocationConsent,
  onSelectJob,
  onSelectWorker,
}) => {
  const t = getTranslations(language);
  const agriUi = getAgriUiStrings(language);
  const privStrings = getPrivacyStrings(language);
  const isHi = language === 'hi';
  const [selectedDistance, setSelectedDistance] = useState<number>(10); // km
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'agriculture'>('all');
  const [selectedProfession, setSelectedProfession] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'jobs' | 'workers'>('jobs');
  const [displayStyle, setDisplayStyle] = useState<'canvas' | 'list'>('canvas');
  const [searchQuery] = useState<string>('');

  const getProfessionIcon = (prof: string) => {
    if (isAgricultureProfession(prof)) {
      return <Sprout className="w-4 h-4 text-lime-700" />;
    }
    switch (prof) {
      case 'carpenter': return <Hammer className="w-4 h-4 text-amber-700" />;
      case 'plumber': return <Wrench className="w-4 h-4 text-blue-600" />;
      case 'electrician': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'painter': return <Paintbrush className="w-4 h-4 text-purple-600" />;
      case 'driver': return <Truck className="w-4 h-4 text-emerald-600" />;
      case 'helper': return <Users className="w-4 h-4 text-indigo-600" />;
      case 'mason': return <Home className="w-4 h-4 text-stone-600" />;
      case 'welder': return <Flame className="w-4 h-4 text-red-600" />;
      default: return <MapPin className="w-4 h-4 text-emerald-700" />;
    }
  };

  const filteredJobs = jobs.filter(job => {
    const isClosed =
      job.status === 'closed' ||
      job.status === 'removed' ||
      (job.filledVacancies && job.vacancies && job.filledVacancies >= job.vacancies);
    if (isClosed) return false;
    const isAgri = job.category === 'agriculture' || isAgricultureProfession(job.profession);
    if (categoryFilter === 'agriculture' && !isAgri) return false;
    const matchesDist = job.location.distanceKm <= selectedDistance;
    const matchesProf = selectedProfession === 'all' || job.profession === selectedProfession;
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.location.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDist && matchesProf && matchesSearch;
  });

  const filteredWorkers = workers.filter(w => {
    if (!isWorkerVisibleOnPublicMap(w)) return false;
    const isAgriWorker =
      isAgricultureProfession(w.profession || '') || Boolean(w.farmDetails?.agriSkills?.length);
    if (categoryFilter === 'agriculture' && !isAgriWorker) return false;
    const matchesProf =
      selectedProfession === 'all' ||
      w.profession === selectedProfession ||
      Boolean(w.farmDetails?.agriSkills?.includes(selectedProfession));
    return matchesProf;
  });

  return (
    <div className="bg-slate-100 rounded-2xl overflow-hidden shadow-lg border border-slate-200 flex flex-col h-[560px] relative">
      {/* Map Header / Filter Bar */}
      <div className="bg-white/95 backdrop-blur p-3 border-b border-slate-200 z-10 flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Compass className="w-5 h-5 text-emerald-600 animate-spin-slow" />
            <span className="font-bold text-slate-800 text-sm">
              {t.nearbyJobs}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {/* Display style toggle: Canvas Map vs List */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setDisplayStyle('canvas')}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 ${displayStyle === 'canvas' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600'}`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Map
              </button>
              <button
                onClick={() => setDisplayStyle('list')}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 ${displayStyle === 'list' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600'}`}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
            </div>

            {/* View Mode: Jobs vs Workers */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setViewMode('jobs')}
                className={`px-2.5 py-1 rounded-md transition ${viewMode === 'jobs' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'}`}
              >
                Jobs
              </button>
              <button
                onClick={() => setViewMode('workers')}
                className={`px-2.5 py-1 rounded-md transition ${viewMode === 'workers' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'}`}
              >
                {t.workersMap}
              </button>
            </div>
          </div>
        </div>

        {/* Distance Filter Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-500 font-medium whitespace-nowrap flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> {t.distanceFilter}:
          </span>
          {[1, 5, 10, 25, 50].map((dist) => (
            <button
              key={dist}
              onClick={() => setSelectedDistance(dist)}
              className={`px-2.5 py-1 rounded-full font-medium whitespace-nowrap transition ${
                selectedDistance === dist
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              ≤ {dist} km
            </button>
          ))}
        </div>

        {/* Category + Profession Filter */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => {
              setCategoryFilter('all');
              setSelectedProfession('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap border ${
              categoryFilter === 'all' && selectedProfession === 'all'
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {t.allProfessions}
          </button>
          <button
            onClick={() => {
              setCategoryFilter('agriculture');
              setSelectedProfession('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap border flex items-center gap-1 ${
              categoryFilter === 'agriculture'
                ? 'bg-lime-700 text-white border-lime-700 shadow-sm'
                : 'bg-lime-50 text-lime-800 border-lime-200 hover:bg-lime-100'
            }`}
          >
            🌾 {agriUi.agriCategoryTab}
          </button>
          {categoryFilter === 'agriculture'
            ? AGRICULTURE_TASKS.map((task) => (
                <button
                  key={task.id}
                  onClick={() => setSelectedProfession(task.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap flex items-center gap-1 ${
                    selectedProfession === task.id
                      ? 'bg-lime-800 text-white'
                      : 'bg-lime-50 text-lime-900 border border-lime-200'
                  }`}
                >
                  <span>{task.emoji}</span>
                  <span>{getProfessionLabel(task.id, language)}</span>
                </button>
              ))
            : (
              <>
                {PROFESSIONS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProfession(p.id)}
                    className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap flex items-center gap-1 ${
                      selectedProfession === p.id ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {getProfessionLabel(p.id, language)}
                  </button>
                ))}
                {AGRICULTURE_TASKS.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => setSelectedProfession(task.id)}
                    className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap flex items-center gap-1 ${
                      selectedProfession === task.id
                        ? 'bg-lime-800 text-white'
                        : 'bg-lime-50 text-lime-900 border border-lime-200'
                    }`}
                  >
                    <span>{task.emoji}</span>
                    <span>{getProfessionLabel(task.id, language)}</span>
                  </button>
                ))}
              </>
            )}
        </div>

        {/* Location Privacy Bar */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-blue-950 font-semibold">
            <Lock className="w-3.5 h-3.5 text-blue-700 flex-shrink-0" />
            <span>{privStrings.publicMapNotice}</span>
          </div>
          {currentRole === 'worker' && workerPrivacy && onToggleLocationConsent && onRevokeLocationConsent && (
            <div className="flex items-center gap-1.5">
              {workerPrivacy.locationSharingConsent ? (
                <button
                  type="button"
                  onClick={onRevokeLocationConsent}
                  className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold inline-flex items-center gap-1"
                >
                  <Ban className="w-3 h-3" /> {isHi ? 'Location OFF / वापस लें' : 'Revoke OFF'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleLocationConsent(true)}
                  className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold inline-flex items-center gap-1"
                >
                  <Power className="w-3 h-3" /> {isHi ? 'अनुमति से Location ON' : 'Allow Location ON'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] bg-slate-200 overflow-hidden">
        {/* Radar Concentric Circles */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <div className="w-64 h-64 rounded-full border-2 border-emerald-400 absolute"></div>
          <div className="w-96 h-96 rounded-full border border-emerald-300 absolute"></div>
          <div className="w-[500px] h-[500px] rounded-full border border-dashed border-emerald-300 absolute"></div>
          <div className="w-4 h-4 rounded-full bg-blue-600 animate-ping absolute"></div>
          <div className="w-5 h-5 rounded-full bg-blue-700 absolute shadow-lg border-2 border-white flex items-center justify-center z-30">
            <span className="text-[7px] text-white font-bold">GPS</span>
          </div>
        </div>

        {/* Canvas Visual Map Pin View */}
        {displayStyle === 'canvas' ? (
          <div className="absolute inset-0 p-4 overflow-auto">
            <div className="w-full h-full min-h-[400px] relative flex items-center justify-center">
              {/* Center User GPS Pin */}
              <div className="absolute z-30 flex flex-col items-center animate-bounce">
                <div className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg flex items-center gap-1">
                  <Navigation className="w-3 h-3" /> Live GPS
                </div>
                <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow"></div>
              </div>

              {/* Scattered Interactive Pins */}
              {viewMode === 'jobs' && filteredJobs.map((job, idx) => {
                const angle = (idx * (360 / Math.max(1, filteredJobs.length))) * (Math.PI / 180);
                const radius = 60 + (job.location.distanceKm * 18);
                const topOffset = Math.sin(angle) * radius;
                const leftOffset = Math.cos(angle) * radius;
                const locJob = getLocalizedJob(job, language);

                return (
                  <div
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    style={{ transform: `translate(${leftOffset}px, ${topOffset}px)` }}
                    className="absolute z-20 cursor-pointer group flex flex-col items-center"
                  >
                    <div className="bg-white hover:bg-emerald-700 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl shadow-lg border border-emerald-300 flex items-center space-x-1.5 transition transform hover:scale-110">
                      {getProfessionIcon(job.profession)}
                      <div className="text-left">
                        <span className="text-[11px] font-bold block leading-tight truncate max-w-[110px]">
                          {locJob.title}
                        </span>
                        <span className="text-[9px] text-emerald-600 group-hover:text-emerald-200 font-bold">
                          ₹{job.salaryDaily}{t.perDay} • ~{job.location.distanceKm} km
                        </span>
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-emerald-600 rotate-45 -mt-1 shadow"></div>
                  </div>
                );
              })}

              {viewMode === 'workers' && filteredWorkers.map((worker, idx) => {
                const approx = getApproximateCoords(worker.location.lat, worker.location.lng, worker.id);
                const angle = (idx * (360 / Math.max(1, filteredWorkers.length))) * (Math.PI / 180);
                const radius = 85 + (idx * 28);
                const topOffset = Math.sin(angle) * radius;
                const leftOffset = Math.cos(angle) * radius;
                const { allowed } = canEmployerViewWorkerContact(
                  worker.id,
                  viewerId,
                  contactRequests,
                  currentRole
                );

                return (
                  <div
                    key={worker.id}
                    onClick={() => onSelectWorker && onSelectWorker(worker)}
                    style={{ transform: `translate(${leftOffset}px, ${topOffset}px)` }}
                    className="absolute z-20 cursor-pointer group flex flex-col items-center"
                  >
                    {/* Approximate Zone Radius Ring */}
                    <div className="p-2 rounded-full border-2 border-dashed border-blue-400/80 bg-blue-400/15">
                      <div className="bg-white hover:bg-blue-700 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl shadow-lg border border-blue-300 flex items-center space-x-1.5 transition transform hover:scale-105">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs">
                          {worker.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <span className="text-[11px] font-bold block leading-tight">
                            {worker.name} {allowed ? '✓' : '🔒'}
                          </span>
                          <span className="text-[9px] text-blue-700 group-hover:text-blue-200 font-bold">
                            {worker.profession ? getProfessionLabel(worker.profession, language) : ''} • ~{approx.zoneRadiusKm} km Zone
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-blue-600 rotate-45 -mt-1 shadow"></div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* List Cards View */
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 z-20 relative overflow-y-auto h-full">
            {viewMode === 'jobs' && filteredJobs.map((job) => {
              const locJob = getLocalizedJob(job, language);
              return (
              <div
                key={job.id}
                onClick={() => onSelectJob(job)}
                className="bg-white rounded-xl p-3.5 shadow-md border border-emerald-100 hover:border-emerald-500 cursor-pointer transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <div
                        className={`p-2 rounded-lg ${
                          job.category === 'agriculture' || isAgricultureProfession(job.profession)
                            ? 'bg-lime-100'
                            : 'bg-emerald-50'
                        }`}
                      >
                        {getProfessionIcon(job.profession)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                          {locJob.title}
                        </h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600" /> {getPublicJobAddress(job, false, language)} • <strong className="text-emerald-700">~{job.location.distanceKm} km</strong>
                        </p>
                        {(job.workDate || job.cropOrFarmInfo) && (
                          <p className="text-[11px] text-lime-800 font-semibold mt-0.5 line-clamp-1">
                            🌾 {job.workDate ? `${job.workDate}` : ''}
                            {job.workDate && job.cropOrFarmInfo ? ' • ' : ''}
                            {job.cropOrFarmInfo || ''}
                          </p>
                        )}
                      </div>
                    </div>
                    {job.urgent && (
                      <span className="bg-red-100 text-red-700 font-bold text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                        URGENT
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 bg-emerald-50/60 p-2 rounded-lg text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.dailySalary}</span>
                      <strong className="text-emerald-800 text-sm">₹{job.salaryDaily} /day</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{t.monthlySalary}</span>
                      <strong className="text-slate-800 text-sm">₹{job.salaryMonthly}</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-gray-100 flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium truncate max-w-[150px]">{job.employerName}</span>
                  <span className="bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg hover:bg-emerald-800">
                    {t.applyNow} →
                  </span>
                </div>
              </div>
              );
            })}

            {viewMode === 'workers' && filteredWorkers.map((worker) => {
              const { allowed, request } = canEmployerViewWorkerContact(
                worker.id,
                viewerId,
                contactRequests,
                currentRole
              );
              return (
                <div
                  key={worker.id}
                  onClick={() => onSelectWorker && onSelectWorker(worker)}
                  className="bg-white rounded-xl p-3.5 shadow-md border border-blue-100 hover:border-blue-500 cursor-pointer transition flex items-center space-x-3"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                    {worker.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{worker.name}</h4>
                      {worker.verified && <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {worker.profession ? getProfessionLabel(worker.profession, language) : ''} • {maskHomeAddress(worker.location.address, language)}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 mt-0.5">
                      {allowed ? worker.phone : maskPhoneNumber(worker.phone)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {allowed ? (
                      <span className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                        <PhoneCall className="w-3 h-3" /> {t.call}
                      </span>
                    ) : request?.status === 'pending' ? (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-lg text-[10px] font-bold block">
                        ⏳ Sent
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-blue-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                        <Send className="w-3 h-3" /> Request
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
