import React from 'react';
import { ContactRequest, Job, Language, User, UserRole, WorkerPrivacySettings, Workshop } from '../types';
import { PROFESSIONS } from '../data/mockData';
import { AGRICULTURE_TASKS, getAgriUiStrings } from '../data/agricultureData';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import { getFarmerTermsStrings } from '../data/farmerTermsData';
import { getLocalizedJob } from '../utils/translateJob';
import { MapView } from './MapView';
import { TermsSectionFilter } from './TermsScreen';
import {
  Zap,
  Hammer,
  Wrench,
  Paintbrush,
  Truck,
  Users,
  Home as HomeIcon,
  Flame,
  ArrowRight,
  MapPin,
  BellRing,
  ShieldCheck,
  HeartPulse,
  ShieldAlert,
  Scale,
  PlusCircle,
} from 'lucide-react';

interface HomeScreenProps {
  jobs: Job[];
  workers: User[];
  workshops?: Workshop[];
  currentRole?: UserRole;
  viewerId?: string;
  language: Language;
  contactRequests?: ContactRequest[];
  workerPrivacy?: WorkerPrivacySettings;
  onToggleLocationConsent?: (allow: boolean) => void;
  onRevokeLocationConsent?: () => void;
  onSelectJob: (job: Job) => void;
  onSelectWorker?: (worker: User) => void;
  onSelectWorkshop?: (workshop: Workshop) => void;
  onOpenWorkshopsTab?: () => void;
  onOpenWorkshopMap?: () => void;
  onOpenAddWorkshop?: () => void;
  onNavigateSearchWithProfession?: (profId: string) => void;
  onSelectProfession?: (profId: string) => void;
  onOpenEmergencyBroadcast: () => void;
  onOpenHeatmap: () => void;
  onOpenComplaint?: () => void;
  onOpenDisputeCenter?: () => void;
  onOpenInsuranceClaim?: () => void;
  onOpenTerms?: (section?: TermsSectionFilter) => void;
  onOpenAdminCharter?: (tab?: 'charter' | 'report') => void;
  termsAccepted?: boolean;
  currentTermsVersion?: string;
  currentTermsDate?: string;
  onPostJob?: () => void;
  onPostAgriJob?: () => void;
  onOpenAgriMap?: () => void;
  onOpenShareApp?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  jobs,
  workers,
  workshops = [],
  currentRole = 'worker',
  viewerId = 'current_employer',
  language,
  contactRequests = [],
  workerPrivacy,
  onToggleLocationConsent,
  onRevokeLocationConsent,
  onSelectJob,
  onSelectWorker,
  onSelectWorkshop,
  onOpenWorkshopsTab,
  onOpenWorkshopMap,
  onOpenAddWorkshop,
  onNavigateSearchWithProfession,
  onSelectProfession,
  onOpenEmergencyBroadcast,
  onOpenHeatmap,
  onOpenComplaint,
  onOpenDisputeCenter,
  onOpenInsuranceClaim,
  onOpenTerms,
  onOpenAdminCharter,
  termsAccepted = false,
  currentTermsVersion = '1.0',
  currentTermsDate = '2026-12-08',
  onPostJob,
  onPostAgriJob,
  onOpenAgriMap,
  onOpenShareApp,
}) => {
  const t = getTranslations(language);
  const agriUi = getAgriUiStrings(language);
  const wsStrings = getWorkshopStrings(language);
  const isHi = language === 'hi';

  const getProfessionIcon = (prof: string) => {
    switch (prof) {
      case 'carpenter': return <Hammer className="w-5 h-5 text-amber-700" />;
      case 'plumber': return <Wrench className="w-5 h-5 text-blue-600" />;
      case 'electrician': return <Zap className="w-5 h-5 text-amber-500" />;
      case 'painter': return <Paintbrush className="w-5 h-5 text-purple-600" />;
      case 'driver': return <Truck className="w-5 h-5 text-emerald-600" />;
      case 'helper': return <Users className="w-5 h-5 text-indigo-600" />;
      case 'mason': return <HomeIcon className="w-5 h-5 text-stone-600" />;
      case 'welder': return <Flame className="w-5 h-5 text-red-600" />;
      default: return <MapPin className="w-5 h-5 text-emerald-700" />;
    }
  };

  const urgentJobs = jobs.filter(
    (j) =>
      j.status !== 'closed' &&
      j.status !== 'removed' &&
      j.urgent &&
      (!j.filledVacancies || j.filledVacancies < j.vacancies)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Prominent Post a Job Action Banner (Owners, Contractors, Companies & Farmers) */}
      {onPostJob && (
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white p-4 sm:p-5 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-white/20 rounded-xl animate-bounce flex-shrink-0">
              <PlusCircle className="w-7 h-7 text-yellow-300" />
            </div>
            <div>
              <span className="bg-amber-900 text-amber-200 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                📢 {isHi ? 'नियोक्ता / ठेकेदार / किसान पोस्टिंग डेस्क' : 'Employer & Contractor Hiring Desk'}
              </span>
              <h3 className="font-black text-base sm:text-lg mt-1">
                {isHi ? 'क्या आप काम पर रखना चाहते हैं? नई नौकरी पोस्ट करें' : 'Looking to Hire Workers? Post a Job Vacancy'}
              </h3>
              <p className="text-xs text-amber-100 mt-0.5">
                {isHi
                  ? 'काम का नाम, मजदूरी, GPS लोकेशन, रहने-खाने की सुविधा और सुरक्षा शर्तों के साथ तुरंत जॉब पोस्ट करें।'
                  : 'Post jobs instantly with GPS location, wages, food, stay & safety disclosures in 22 Indian languages.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {currentRole === 'workshop_owner' && onOpenAddWorkshop && (
              <button
                type="button"
                onClick={onOpenAddWorkshop}
                className="px-4 py-3 bg-teal-900 text-white hover:bg-teal-950 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap shadow-lg flex items-center gap-1.5 transition"
              >
                <Wrench className="w-4 h-4 text-amber-300" />
                <span>{wsStrings.registerBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onPostJob}
              className="px-5 py-3 bg-white text-amber-900 hover:bg-amber-50 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap shadow-lg flex items-center gap-2 transition"
            >
              <PlusCircle className="w-4 h-4 text-amber-700" />
              <span>{isHi ? '➕ नौकरी पोस्ट करें (Post a Job)' : 'Post a Job Now'}</span>
            </button>
            {onOpenShareApp && (
              <button
                type="button"
                onClick={onOpenShareApp}
                className="px-4 py-3 bg-amber-900 hover:bg-amber-950 text-white rounded-xl text-xs sm:text-sm font-black whitespace-nowrap shadow-lg flex items-center gap-1.5 transition"
              >
                <span>🔗 {isHi ? 'शेयर ऐप' : 'Share App'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Emergency SOS Broadcast Banner */}
      <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/20 rounded-xl animate-pulse">
            <BellRing className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h3 className="font-black text-sm">🚨 {t.emergencyTitle}</h3>
            <p className="text-xs text-rose-100 mt-0.5">{t.emergencySubtitle}</p>
          </div>
        </div>
        <button
          onClick={onOpenEmergencyBroadcast}
          className="px-4 py-2.5 bg-white text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold whitespace-nowrap shadow flex items-center gap-1.5 transition"
        >
          <BellRing className="w-3.5 h-3.5" /> {t.broadcastBtn}
        </button>
      </div>

      {/* Vacancy Heatmap Hotspot Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/20 rounded-xl animate-bounce">
            <Flame className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h3 className="font-black text-sm">🗺️ {t.heatmapTitle}</h3>
            <p className="text-xs text-teal-100 mt-0.5">{t.heatmapSubtitle}</p>
          </div>
        </div>
        <button
          onClick={onOpenHeatmap}
          className="px-4 py-2.5 bg-white text-teal-800 hover:bg-teal-50 rounded-xl text-xs font-bold whitespace-nowrap shadow flex items-center gap-1.5 transition"
        >
          <MapPin className="w-3.5 h-3.5" /> {t.openMapBtn}
        </button>
      </div>

      {/* Worker Safety, Rights & Insurance Assistance Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xs sm:text-sm">
                {isHi
                  ? 'मजदूर सुरक्षा, पहचान और बीमा क्लेम सहायता केंद्र'
                  : 'Worker Safety, Verified Employers & Insurance Claim Desk'}
              </h3>
              <p className="text-[11px] text-slate-300">
                {isHi
                  ? 'Live Job एक जॉब मार्केटप्लेस है — काम चुनने से पहले जोखिम और दुर्घटना बीमा जरूर देखें।'
                  : 'Live Job is a job marketplace — always verify workplace risk & accident insurance before starting work.'}
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          <button
            type="button"
            onClick={onOpenEmergencyBroadcast}
            className="py-2 px-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center justify-center gap-1 transition"
          >
            <BellRing className="w-3.5 h-3.5" /> {t.emergencyHelpShort}
          </button>
          {onOpenInsuranceClaim && (
            <button
              type="button"
              onClick={onOpenInsuranceClaim}
              className="py-2 px-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center justify-center gap-1 transition"
            >
              <HeartPulse className="w-3.5 h-3.5" /> {t.insuranceClaimBtn}
            </button>
          )}
          {onOpenComplaint && (
            <button
              type="button"
              onClick={onOpenComplaint}
              className="py-2 px-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold flex items-center justify-center gap-1 transition"
            >
              <ShieldAlert className="w-3.5 h-3.5" /> {isHi ? 'शिकायत दर्ज' : 'File Complaint'}
            </button>
          )}
          {onOpenDisputeCenter && (
            <button
              type="button"
              onClick={onOpenDisputeCenter}
              className="py-2 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-1 transition"
            >
              <Scale className="w-3.5 h-3.5" /> {isHi ? 'विवाद व सबूत केंद्र' : 'Dispute Portal'}
            </button>
          )}
        </div>
      </div>

      {/* Banner / Welcome */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 max-w-lg">
          <span className="bg-emerald-800 text-emerald-200 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            🇮🇳 India's 1st Live Job &amp; Recruitment Map • 22 Languages
          </span>
          <h2 className="text-2xl sm:text-3xl font-black mt-3 leading-tight">
            {t.heroTitle}
          </h2>
          <p className="text-sm text-emerald-100 mt-2">{t.heroSubtitle}</p>
        </div>
      </div>

      {/* Professions Grid */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base">{t.popularProfessions}</h3>
          <span className="text-xs text-emerald-700 font-semibold cursor-pointer hover:underline">
            {t.viewAll} →
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {PROFESSIONS.map((prof) => (
            <button
              key={prof.id}
              onClick={() => (onNavigateSearchWithProfession || onSelectProfession)?.(prof.id)}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-500 hover:shadow-md transition flex flex-col items-center justify-center text-center group"
            >
              <div className="p-2.5 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition mb-2">
                {getProfessionIcon(prof.id)}
              </div>
              <span className="text-[11px] font-semibold text-slate-700 group-hover:text-emerald-800 truncate w-full">
                {getProfessionLabel(prof.id, language)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Dedicated Main Category: Agriculture & Farming (10 Tasks) */}
      <section className="bg-gradient-to-br from-lime-50 via-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="bg-lime-200 text-lime-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              🌾 {agriUi.categoryBadge}
            </span>
            <h3 className="font-black text-slate-900 text-base sm:text-lg mt-1.5">
              {agriUi.hubTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{agriUi.hubSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {onPostAgriJob && (
              <button
                type="button"
                onClick={onPostAgriJob}
                className="px-3.5 py-2 bg-lime-700 hover:bg-lime-800 text-white rounded-xl font-bold shadow transition"
              >
                🚜 {agriUi.postFarmWorkBtn}
              </button>
            )}
            {onOpenAgriMap && (
              <button
                type="button"
                onClick={onOpenAgriMap}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow transition"
              >
                🗺️ {agriUi.findFarmWorkBtn}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {AGRICULTURE_TASKS.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => (onNavigateSearchWithProfession || onSelectProfession)?.(task.id)}
              className="bg-white hover:bg-emerald-700 hover:text-white border border-emerald-200 rounded-xl p-2.5 text-left transition shadow-sm flex items-center gap-2 group"
            >
              <span className="text-lg flex-shrink-0">{task.emoji}</span>
              <span className="text-xs font-bold leading-tight line-clamp-2 text-slate-800 group-hover:text-white">
                {getProfessionLabel(task.id, language)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Dedicated Workshop & Service Center Section Alongside Jobs */}
      <section className="bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50 border border-teal-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-teal-700 text-white rounded-xl shadow flex-shrink-0">
              <Wrench className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="bg-teal-200 text-teal-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                🔧 {wsStrings.sectionBadge}
              </span>
              <h3 className="font-black text-slate-900 text-base sm:text-lg mt-1">
                {wsStrings.sectionTitle}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">{wsStrings.sectionSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {onOpenAddWorkshop && (
              <button
                type="button"
                onClick={onOpenAddWorkshop}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-black shadow transition inline-flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{wsStrings.registerBtn}</span>
              </button>
            )}
            {onOpenWorkshopMap && (
              <button
                type="button"
                onClick={onOpenWorkshopMap}
                className="px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold shadow transition inline-flex items-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{wsStrings.viewMapBtn}</span>
              </button>
            )}
            {onOpenWorkshopsTab && (
              <button
                type="button"
                onClick={onOpenWorkshopsTab}
                className="px-3.5 py-2 bg-white hover:bg-teal-100 text-teal-900 border border-teal-300 rounded-xl font-bold transition"
              >
                {wsStrings.viewAllBtn} →
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {workshops
            .filter((w) => w.status !== 'removed')
            .slice(0, 4)
            .map((ws) => {
              const isWsOpen = ws.isOpen !== false;
              return (
                <div
                  key={ws.id}
                  onClick={() => onSelectWorkshop?.(ws)}
                  className="bg-white rounded-2xl p-3.5 border border-teal-200 hover:border-teal-600 shadow-sm cursor-pointer transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-bold bg-teal-100 text-teal-900 px-2 py-0.5 rounded-md truncate">
                        {getWorkshopCategoryLabel(ws.category, language)}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                          isWsOpen
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isWsOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-1.5 line-clamp-1">
                      {isHi ? ws.nameHi || ws.name : ws.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                      <span className="truncate">{ws.address}</span> •{' '}
                      <strong className="text-teal-800">{ws.distanceKm} km</strong>
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                    <span className="font-bold text-blue-800 inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {ws.availableWorkersCount ?? 1} {wsStrings.availableArtisansLabel}
                    </span>
                    <span className="text-teal-700 font-bold hover:underline">
                      {wsStrings.viewProfile} →
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* Live Map Radar View Component */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping"></span>
            {t.nearbyJobs}
          </h3>
          <span className="text-xs text-slate-500">GPS Radius: 10 km</span>
        </div>
        <MapView
          jobs={jobs}
          workers={workers}
          language={language}
          currentRole={currentRole}
          viewerId={viewerId}
          contactRequests={contactRequests}
          workerPrivacy={workerPrivacy}
          onToggleLocationConsent={onToggleLocationConsent}
          onRevokeLocationConsent={onRevokeLocationConsent}
          onSelectJob={onSelectJob}
          onSelectWorker={onSelectWorker}
        />
      </div>

      {/* Urgent Jobs Section */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            🔥 {t.urgentHiring}
          </h3>
          <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">
            {urgentJobs.length} {t.activeLabel}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {urgentJobs.map((job) => {
            const locJob = getLocalizedJob(job, language);
            return (
              <div
                key={job.id}
                onClick={() => onSelectJob(job)}
                className="bg-white rounded-2xl p-4 shadow-md border border-slate-200 hover:border-emerald-500 cursor-pointer transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-lg font-semibold">
                      {getProfessionLabel(job.profession, language)}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg whitespace-nowrap">
                      ₹{job.salaryDaily} {t.perDay}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-2 line-clamp-1">
                    {locJob.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{job.location.address}</span> •{' '}
                    <strong className="text-emerald-700">{job.location.distanceKm} km</strong>
                  </p>

                  {/* Perks & Safety Disclosure badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    {(job.accidentInsuranceAvailable ?? job.perks.esic) ? (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                        🛡️ {t.insuranceAvailableBadge}
                      </span>
                    ) : (
                      <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-md font-semibold">
                        ⚠️ {t.noInsuranceBadge}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        job.workplaceRiskLevel === 'high'
                          ? 'bg-rose-100 text-rose-800'
                          : job.workplaceRiskLevel === 'low'
                          ? 'bg-teal-50 text-teal-800'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {job.workplaceRiskLevel === 'high'
                        ? t.riskHigh
                        : job.workplaceRiskLevel === 'low'
                        ? t.riskLow
                        : t.riskMedium}
                    </span>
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
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                  <span className="text-slate-600 font-medium truncate">{job.employerName}</span>
                  <span className="bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl hover:bg-emerald-800 flex items-center gap-1 whitespace-nowrap">
                    {t.applyNow} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Terms & Conditions Footer on Home Page */}
      {onOpenTerms && (
        <footer className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl flex-shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-amber-950 text-sm">
                    📜 {t.termsTitle} (v{currentTermsVersion})
                  </h4>
                  {termsAccepted && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ {t.termsAccepted}
                    </span>
                  )}
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {t.marketplaceDisclaimer}{' '}
                  {isHi
                    ? `प्रभावी तिथि: ${currentTermsDate} • सभी 22 भाषाओं में पढ़ें, PDF डाउनलोड या प्रिंट करें।`
                    : `Effective Date: ${currentTermsDate} • Read in all 22 languages, print or download PDF.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenTerms('all')}
              className="px-4 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold whitespace-nowrap shadow transition flex items-center gap-1.5"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{isHi ? 'सभी नियम और शर्तें पढ़ें' : t.termsShort}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-bold pt-2 border-t border-amber-200">
            <button
              type="button"
              onClick={() => onOpenTerms('farmer_worker')}
              className="px-3 py-1 bg-lime-100 hover:bg-lime-200 text-lime-950 rounded-lg border border-lime-300"
            >
              🌱 {getFarmerTermsStrings(language).farmerWorkerTab}
            </button>
            <button
              type="button"
              onClick={() => onOpenTerms('farmer_employer')}
              className="px-3 py-1 bg-teal-100 hover:bg-teal-200 text-teal-950 rounded-lg border border-teal-300"
            >
              🚜 {getFarmerTermsStrings(language).farmerEmployerTab}
            </button>
            <button
              type="button"
              onClick={() => onOpenTerms('common_agri')}
              className="px-3 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-950 rounded-lg border border-cyan-300"
            >
              🤝 {getFarmerTermsStrings(language).commonAgriTab}
            </button>
            {onOpenAdminCharter && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAdminCharter('charter')}
                  className="px-3 py-1 bg-purple-100 hover:bg-purple-200 text-purple-950 rounded-lg border border-purple-300"
                >
                  🛡️ {isHi ? 'Admin अधिकार व जवाबदेही चार्टर' : 'Admin Powers & Accountability Charter'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAdminCharter('report')}
                  className="px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-950 rounded-lg border border-rose-300"
                >
                  🚨 {isHi ? 'रिश्वत / दबाव वापसी शिकायत' : 'Report Bribery / Forced Withdrawal'}
                </button>
              </>
            )}
          </div>
        </footer>
      )}
    </div>
  );
};
