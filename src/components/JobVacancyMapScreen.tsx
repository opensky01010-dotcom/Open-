import React, { useState, useEffect } from 'react';
import {
  ContactRequest,
  Job,
  Language,
  User,
  UserRole,
  WorkerPrivacySettings,
  Workshop,
} from '../types';
import { MOCK_WORKSHOPS, PROFESSIONS } from '../data/mockData';
import {
  AGRICULTURE_TASKS,
  getAgriUiStrings,
  isAgricultureProfession,
} from '../data/agricultureData';
import { getTranslations, getProfessionLabel } from '../data/translations';
import { getLocalizedJob } from '../utils/translateJob';
import {
  canEmployerViewWorkerContact,
  getPrivacyStrings,
  getPublicJobAddress,
  isWorkerVisibleOnPublicMap,
  maskHomeAddress,
  maskPhoneNumber,
} from '../utils/locationPrivacy';
import {
  MapPin,
  Navigation,
  Filter,
  Search,
  Zap,
  Hammer,
  Wrench,
  Paintbrush,
  Truck,
  Users,
  Home,
  Flame,
  Map as MapIcon,
  List,
  PhoneCall,
  Building2,
  Radio,
  UserCheck,
  Sprout,
  Lock,
  Ban,
  Power,
  Send,
  Edit3,
  AlertTriangle,
  Briefcase,
  X,
  ExternalLink,
} from 'lucide-react';
import { AddWorkshopModal } from './AddWorkshopModal';
import { GoogleWorkshopMap } from './GoogleWorkshopMap';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import {
  buildWorkshopGoogleMapsUrl,
  calculateDistanceKm,
  isWorkshopOwnedByUser,
} from '../services/workshopService';
import { submitFraudReport } from '../services/verificationService';
import { auth } from '../firebase';

interface JobVacancyMapScreenProps {
  jobs: Job[];
  workers: User[];
  workshops?: Workshop[];
  language: Language;
  currentRole?: UserRole;
  viewerId?: string;
  firebaseUid?: string | null;
  localOwnerId?: string;
  contactRequests?: ContactRequest[];
  workerPrivacy?: WorkerPrivacySettings;
  onToggleLocationConsent?: (allow: boolean) => void;
  onRevokeLocationConsent?: () => void;
  initialCategoryFilter?: 'all' | 'agriculture';
  initialMapMode?: 'owner_jobs' | 'available_workers' | 'nearby_workers' | 'workshops';
  onSelectJob: (job: Job) => void;
  onSelectWorker?: (worker: User) => void;
  onSelectWorkshop?: (workshop: Workshop) => void;
  onAddWorkshop: (workshop: Workshop) => Promise<void> | void;
  onUpdateWorkshop?: (workshop: Workshop) => Promise<void> | void;
  onDeleteWorkshop?: (workshop: Workshop) => Promise<void> | void;
  onOpenPostJob?: () => void;
}

export const JobVacancyMapScreen: React.FC<JobVacancyMapScreenProps> = ({
  jobs,
  workers,
  workshops = MOCK_WORKSHOPS,
  language,
  currentRole = 'worker',
  viewerId = 'current_employer',
  firebaseUid = null,
  localOwnerId = 'current_employer',
  contactRequests = [],
  workerPrivacy,
  onToggleLocationConsent,
  onRevokeLocationConsent,
  initialCategoryFilter = 'all',
  initialMapMode = 'owner_jobs',
  onSelectJob,
  onSelectWorker,
  onSelectWorkshop,
  onAddWorkshop,
  onUpdateWorkshop,
}) => {
  const t = getTranslations(language);
  const agriUi = getAgriUiStrings(language);
  const privStrings = getPrivacyStrings(language);
  const wsStrings = getWorkshopStrings(language);
  const isHi = language === 'hi';
  const [mapMode, setMapMode] = useState<'owner_jobs' | 'available_workers' | 'nearby_workers' | 'workshops'>(initialMapMode);
  const [selectedDistance, setSelectedDistance] = useState<number>(25);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'agriculture'>(initialCategoryFilter);
  const [selectedProfession, setSelectedProfession] = useState<string>('all');
  const [displayStyle, setDisplayStyle] = useState<'map' | 'list'>('map');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userLocation, setUserLocation] = useState<string>('Delhi NCR (GPS Active)');
  const [userGpsCoords, setUserGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [showAddWorkshop, setShowAddWorkshop] = useState<boolean>(false);
  const [editingWorkshop, setEditingWorkshop] = useState<Workshop | null>(null);
  const [reportingWorkshop, setReportingWorkshop] = useState<Workshop | null>(null);
  const [reportReason, setReportReason] = useState<string>('fake_workshop');
  const [reportDescription, setReportDescription] = useState<string>('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);

  // Workshop Edit fields
  const [editIsOpen, setEditIsOpen] = useState<boolean>(true);
  const [editVacancies, setEditVacancies] = useState<number>(0);
  const [editPhone, setEditPhone] = useState<string>('');
  const [editOpenTime, setEditOpenTime] = useState<string>('');

  useEffect(() => {
    if (editingWorkshop) {
      setEditIsOpen(editingWorkshop.isOpen !== false);
      setEditVacancies(editingWorkshop.vacancies ?? 0);
      setEditPhone(editingWorkshop.phone);
      setEditOpenTime(editingWorkshop.openTime);
    }
  }, [editingWorkshop]);

  const handleSaveWorkshopEdit = () => {
    if (!editingWorkshop) return;
    const updated: Workshop = {
      ...editingWorkshop,
      isOpen: editIsOpen,
      vacancies: Math.max(0, editVacancies),
      phone: editPhone.trim() || editingWorkshop.phone,
      openTime: editOpenTime.trim() || editingWorkshop.openTime,
    };
    onUpdateWorkshop?.(updated);
    setEditingWorkshop(null);
  };

  const handleReportWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingWorkshop) return;
    setIsSubmittingReport(true);
    try {
      await submitFraudReport({
        reporterId: viewerId,
        reporterName: auth.currentUser?.displayName || 'LiveJob User',
        reporterRole: currentRole,
        reportType: 'fraud_complaint',
        targetId: reportingWorkshop.id,
        targetName: reportingWorkshop.name,
        reasonCategory: reportReason,
        description:
          reportDescription.trim() ||
          'Reported false, misleading, or duplicate workshop location.',
      });
      setReportFeedback(
        isHi
          ? '✅ वर्कशॉप के खिलाफ रिपोर्ट दर्ज कर ली गई है। एडमिन द्वारा त्वरित जांच की जाएगी।'
          : '✅ Workshop report submitted to Admin moderation queue for investigation.'
      );
      setTimeout(() => {
        setReportingWorkshop(null);
        setReportFeedback(null);
        setReportDescription('');
      }, 1800);
    } catch {
      setReportFeedback(isHi ? 'रिपोर्ट दर्ज नहीं हो सकी।' : 'Failed to submit report.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  useEffect(() => {
    setCategoryFilter(initialCategoryFilter);
    setSelectedProfession('all');
  }, [initialCategoryFilter]);

  useEffect(() => {
    if (initialMapMode) {
      setMapMode(initialMapMode);
    }
  }, [initialMapMode]);

  const handleLockCurrentLocation = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setUserLocation(isHi ? 'GPS खोज रहे हैं...' : 'Locking GPS...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          };
          setUserGpsCoords(coords);
          setUserLocation(`GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`);
        },
        () => {
          setUserLocation('Current GPS Position (Locked)');
        },
        { enableHighAccuracy: true, timeout: 7000 }
      );
    } else {
      setUserLocation('Current GPS Position (Locked)');
    }
  };

  const getProfessionIcon = (prof: string, lightBg = false) => {
    if (isAgricultureProfession(prof)) {
      return <Sprout className={`w-4 h-4 ${lightBg ? 'text-lime-700' : 'text-lime-200'}`} />;
    }
    switch (prof) {
      case 'carpenter': return <Hammer className="w-4 h-4 text-amber-700" />;
      case 'plumber': return <Wrench className="w-4 h-4 text-blue-600" />;
      case 'electrician': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'painter': return <Paintbrush className="w-4 h-4 text-purple-600" />;
      case 'driver': return <Truck className="w-4 h-4 text-emerald-600" />;
      case 'helper': case 'labour': case 'construction': return <Users className="w-4 h-4 text-indigo-600" />;
      case 'mason': case 'homeowner': return <Home className="w-4 h-4 text-stone-600" />;
      case 'welder': return <Flame className="w-4 h-4 text-red-600" />;
      default: return <MapPin className="w-4 h-4 text-emerald-700" />;
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const isClosed =
      job.status === 'closed' ||
      job.status === 'removed' ||
      (job.filledVacancies && job.vacancies && job.filledVacancies >= job.vacancies);
    if (isClosed) return false;
    const isAgri = job.category === 'agriculture' || isAgricultureProfession(job.profession);
    if (categoryFilter === 'agriculture' && !isAgri) return false;
    const locJob = getLocalizedJob(job, language);
    const q = searchQuery.toLowerCase();
    const matchesDist = (job.location.distanceKm || 5) <= selectedDistance;
    const matchesProf = selectedProfession === 'all' || job.profession === selectedProfession;
    const matchesSearch =
      job.title.toLowerCase().includes(q) ||
      job.titleHi.toLowerCase().includes(q) ||
      locJob.title.toLowerCase().includes(q) ||
      job.location.address.toLowerCase().includes(q) ||
      job.employerName.toLowerCase().includes(q) ||
      (job.cropOrFarmInfo || '').toLowerCase().includes(q) ||
      getProfessionLabel(job.profession, language).toLowerCase().includes(q);
    return matchesDist && matchesProf && matchesSearch;
  });

  const filteredWorkers = workers.filter((w) => {
    if (!isWorkerVisibleOnPublicMap(w)) return false;
    const q = searchQuery.toLowerCase();
    const isAgriWorker =
      isAgricultureProfession(w.profession || '') || Boolean(w.farmDetails?.agriSkills?.length);
    if (categoryFilter === 'agriculture' && !isAgriWorker) return false;
    const matchesProf =
      selectedProfession === 'all' ||
      w.profession === selectedProfession ||
      Boolean(w.farmDetails?.agriSkills?.includes(selectedProfession));
    const matchesSearch =
      w.name.toLowerCase().includes(q) ||
      maskHomeAddress(w.location.address, language).toLowerCase().includes(q) ||
      (w.farmDetails?.mainCrops || '').toLowerCase().includes(q) ||
      (w.skills && w.skills.some((s) => s.toLowerCase().includes(q)));
    const matchesAvail = mapMode === 'nearby_workers' ? w.available : true;
    return matchesProf && matchesSearch && matchesAvail;
  });

  const filteredWorkshops = workshops
    .filter((ws) => ws.status !== 'removed')
    .map((ws) => ({
      ...ws,
      distanceKm: userGpsCoords
        ? calculateDistanceKm(userGpsCoords.lat, userGpsCoords.lng, ws.lat, ws.lng)
        : ws.distanceKm,
    }))
    .filter((ws) => {
      const q = searchQuery.toLowerCase();
      const matchesProf = selectedProfession === 'all' || ws.category === selectedProfession;
      const matchesSearch =
        ws.name.toLowerCase().includes(q) ||
        ws.nameHi.toLowerCase().includes(q) ||
        ws.address.toLowerCase().includes(q) ||
        ws.services.some((s) => s.toLowerCase().includes(q)) ||
        (ws.workerSkills || []).some((s) => s.toLowerCase().includes(q));
      const matchesDist = ws.distanceKm <= selectedDistance;
      return matchesProf && matchesSearch && matchesDist;
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200 flex flex-col h-[calc(100vh-140px)] pb-16">
      {/* Top Banner / GPS Status */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/20 rounded-xl animate-pulse">
            <Radio className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-base font-black">🗺️ {t.mapTitle}</h2>
            <p className="text-xs text-emerald-200 flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-emerald-400" /> {userLocation} (
              {mapMode === 'owner_jobs'
                ? `${filteredJobs.length}`
                : mapMode === 'workshops'
                ? `${filteredWorkshops.length}`
                : `${filteredWorkers.length}`}{' '}
              {t.activeLabel})
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleLockCurrentLocation}
            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-300" />
            <span>{t.currentLocation}</span>
          </button>
          <button
            onClick={() => setShowAddWorkshop(true)}
            className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{t.addWorkshop}</span>
          </button>
        </div>
      </div>

      {/* FOUR-WAY MODE SWITCHER BUTTONS */}
      <div className="bg-emerald-950 p-2.5 flex items-center justify-center gap-2 overflow-x-auto text-xs border-b border-emerald-900">
        <button
          onClick={() => setMapMode('owner_jobs')}
          className={`px-3 py-2 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            mapMode === 'owner_jobs'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-emerald-900 text-emerald-200 hover:bg-emerald-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{t.modeOwnerJobs}</span>
        </button>
        <button
          onClick={() => setMapMode('available_workers')}
          className={`px-3 py-2 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            mapMode === 'available_workers'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-emerald-900 text-emerald-200 hover:bg-emerald-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t.modeWorkers}</span>
        </button>
        <button
          onClick={() => setMapMode('nearby_workers')}
          className={`px-3 py-2 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            mapMode === 'nearby_workers'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-emerald-900 text-emerald-200 hover:bg-emerald-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>{t.modeNearby}</span>
        </button>
        <button
          onClick={() => setMapMode('workshops')}
          className={`px-3 py-2 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            mapMode === 'workshops'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-emerald-900 text-emerald-200 hover:bg-emerald-800'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>{t.modeWorkshops}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-50 p-3 border-b border-slate-200 space-y-2 text-xs">
        <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex bg-slate-200 p-0.5 rounded-xl font-semibold">
            <button
              onClick={() => setDisplayStyle('map')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                displayStyle === 'map' ? 'bg-emerald-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
            <button
              onClick={() => setDisplayStyle('list')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                displayStyle === 'list' ? 'bg-emerald-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          <span className="text-slate-500 font-bold whitespace-nowrap flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-emerald-600" /> {t.distanceFilter}:
          </span>
          {[1, 5, 10, 25, 50].map((dist) => (
            <button
              key={dist}
              onClick={() => setSelectedDistance(dist)}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition ${
                selectedDistance === dist
                  ? 'bg-emerald-700 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              ≤ {dist} KM
            </button>
          ))}
        </div>

        {/* Category & Agriculture 10-Task Filter Strip */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => {
              setCategoryFilter('all');
              setSelectedProfession('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap border ${
              categoryFilter === 'all' && selectedProfession === 'all'
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {agriUi.allJobsTab}
          </button>
          <button
            onClick={() => {
              setCategoryFilter('agriculture');
              setSelectedProfession('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap border flex items-center gap-1 ${
              categoryFilter === 'agriculture'
                ? 'bg-lime-700 text-white border-lime-700 shadow-sm'
                : 'bg-lime-50 text-lime-800 border-lime-300'
            }`}
          >
            🌾 {agriUi.agriCategoryTab}
          </button>
          {(categoryFilter === 'agriculture'
            ? AGRICULTURE_TASKS.map((task) => ({
                id: task.id,
                label: `${task.emoji} ${getProfessionLabel(task.id, language)}`,
                isAgri: true,
              }))
            : [
                ...PROFESSIONS.map((p) => ({
                  id: p.id,
                  label: getProfessionLabel(p.id, language),
                  isAgri: false,
                })),
                ...AGRICULTURE_TASKS.map((task) => ({
                  id: task.id,
                  label: `${task.emoji} ${getProfessionLabel(task.id, language)}`,
                  isAgri: true,
                })),
              ]
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedProfession(item.id)}
              className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap border ${
                selectedProfession === item.id
                  ? item.isAgri
                    ? 'bg-lime-800 text-white border-lime-800'
                    : 'bg-emerald-800 text-white border-emerald-800'
                  : item.isAgri
                  ? 'bg-lime-50 text-lime-900 border-lime-200'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Location Privacy & Consent Strip */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-blue-950 font-semibold">
            <Lock className="w-3.5 h-3.5 text-blue-700 flex-shrink-0" />
            <span>{privStrings.publicMapNotice}</span>
          </div>
          {currentRole === 'worker' &&
            workerPrivacy &&
            onToggleLocationConsent &&
            onRevokeLocationConsent && (
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    workerPrivacy.locationSharingConsent
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {workerPrivacy.locationSharingConsent ? privStrings.locationOn : privStrings.locationOff}
                </span>
                {workerPrivacy.locationSharingConsent ? (
                  <button
                    type="button"
                    onClick={onRevokeLocationConsent}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold inline-flex items-center gap-1"
                  >
                    <Ban className="w-3 h-3" /> {isHi ? 'अनुमति वापस लें' : 'Revoke OFF'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onToggleLocationConsent(true)}
                    className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold inline-flex items-center gap-1"
                  >
                    <Power className="w-3 h-3" /> {isHi ? 'अनुमति से ON' : 'Allow ON'}
                  </button>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Main Content: Map Canvas vs List */}
      <div className="flex-1 relative overflow-hidden bg-slate-950 flex flex-col">
        {displayStyle === 'map' ? (
          mapMode === 'workshops' ? (
            <div className="flex-1 p-2 sm:p-3 bg-slate-900 overflow-y-auto">
              <GoogleWorkshopMap
                workshops={filteredWorkshops}
                language={language}
                userLocation={userGpsCoords}
                heightClass="h-[340px] sm:h-[400px]"
                onSelectWorkshop={(ws) => {
                  if (onSelectWorkshop) {
                    onSelectWorkshop(ws);
                  } else if (isWorkshopOwnedByUser(ws, firebaseUid, localOwnerId, currentRole)) {
                    setEditingWorkshop(ws);
                  }
                }}
              />
            </div>
          ) : (
            <div className="relative flex-1 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] bg-slate-900 overflow-hidden flex items-center justify-center p-6">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
                <div className="w-72 h-72 rounded-full border border-emerald-500 absolute"></div>
                <div className="w-[450px] h-[450px] rounded-full border border-emerald-500/60 absolute"></div>
              </div>

              <div className="absolute inset-0 p-8 flex flex-wrap items-center justify-around overflow-y-auto">
                {mapMode === 'owner_jobs' ? (
                  filteredJobs.map((job, idx) => {
                    const isAgriJob =
                      job.category === 'agriculture' || isAgricultureProfession(job.profession);
                    return (
                      <div
                        key={job.id}
                        onClick={() => onSelectJob(job)}
                        className="relative group m-3 cursor-pointer animate-fadeIn flex flex-col items-center"
                        style={{
                          transform: `translate(${((idx % 3) - 1) * 50}px, ${(Math.floor(idx / 3) - 1) * 35}px)`,
                        }}
                      >
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white animate-bounce ${
                            isAgriJob ? 'bg-lime-700' : 'bg-emerald-600'
                          }`}
                        >
                          {getProfessionIcon(job.profession, false)}
                        </div>
                        <div className="bg-slate-900/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full mt-1 shadow border border-slate-700">
                          {isAgriJob ? '🌾 ' : ''}
                          {getProfessionLabel(job.profession, language)} • ₹{job.salaryDaily}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  filteredWorkers.map((worker, idx) => {
                  const { allowed } = canEmployerViewWorkerContact(
                    worker.id,
                    viewerId,
                    contactRequests,
                    currentRole
                  );
                  return (
                    <div
                      key={worker.id}
                      onClick={() => onSelectWorker?.(worker)}
                      className="relative group m-3 cursor-pointer animate-fadeIn flex flex-col items-center"
                      style={{
                        transform: `translate(${((idx % 3) - 1) * 50}px, ${(Math.floor(idx / 3) - 1) * 35}px)`,
                      }}
                    >
                      <div className="p-2 rounded-full border-2 border-dashed border-sky-400 bg-sky-500/20">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white overflow-hidden">
                          {worker.photos?.[0] ? (
                            <img src={worker.photos[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Users className="w-6 h-6" />
                          )}
                        </div>
                      </div>
                      <div className="bg-slate-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 shadow border border-slate-700">
                        {worker.name.split(' ')[0]} • ~1.5 km {allowed ? '✓' : '🔒'}
                      </div>
                    </div>
                  );
                })
                )}
              </div>
            </div>
          )
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {mapMode === 'owner_jobs' ? (
              filteredJobs.map((job) => {
                const locJob = getLocalizedJob(job, language);
                const isAgriJob =
                  job.category === 'agriculture' || isAgricultureProfession(job.profession);
                return (
                  <div
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    className={`bg-white p-4 rounded-2xl shadow-sm border transition cursor-pointer flex justify-between items-center gap-3 ${
                      isAgriJob
                        ? 'border-lime-300 hover:border-lime-600'
                        : 'border-slate-200 hover:border-emerald-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isAgriJob && (
                          <span className="text-[10px] font-black bg-lime-100 text-lime-800 px-2 py-0.5 rounded-full">
                            🌾 {agriUi.agriCategoryTab}
                          </span>
                        )}
                        <h4 className="font-bold text-slate-900 text-sm">{locJob.title}</h4>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {job.employerName} • {getPublicJobAddress(job, false, language)}
                      </p>
                      {(job.workDate || job.cropOrFarmInfo) && (
                        <p className="text-[11px] text-lime-800 font-semibold mt-0.5">
                          📅 {job.workDate || ''} {job.cropOrFarmInfo ? `• 🌱 ${job.cropOrFarmInfo}` : ''}
                        </p>
                      )}
                    </div>
                    <div className="text-right whitespace-nowrap">
                      <div className="text-sm font-black text-emerald-800">
                        ₹{job.salaryDaily} {t.perDay}
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-bold bg-emerald-700 text-white px-2.5 py-0.5 rounded-lg">
                        {t.applyNow}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : mapMode === 'workshops' ? (
              <>
                <div
                  onClick={() => setShowAddWorkshop(true)}
                  className="bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white p-4 rounded-2xl shadow-md cursor-pointer flex items-center justify-between gap-3 transition transform hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white/20 rounded-xl">
                      <Wrench className="w-6 h-6 text-amber-300" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">
                        {isHi ? '🛠️ अपनी वर्कशॉप / रिपेयर सेंटर रजिस्टर करें' : '🛠️ Register Your Workshop / Service Center'}
                      </h4>
                      <p className="text-[11px] text-emerald-100">
                        {isHi ? 'लाइव मैप, सर्च और जॉब रिक्तियों पर तुरंत जोड़ें' : 'Add instantly to live map, search & job vacancies'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 bg-white text-emerald-900 rounded-xl font-black text-xs shadow whitespace-nowrap">
                    + {t.addWorkshop}
                  </span>
                </div>

                {filteredWorkshops.map((ws) => {
                const isWsOpen = ws.isOpen !== false;
                const isOwner = isWorkshopOwnedByUser(ws, firebaseUid, localOwnerId, currentRole);
                const artisans = ws.availableWorkersCount ?? 1;
                const mapsHref = ws.googleMapUrl || buildWorkshopGoogleMapsUrl(ws.lat, ws.lng, ws.address);
                return (
                  <div
                    key={ws.id}
                    onClick={() => onSelectWorkshop?.(ws)}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-500 transition cursor-pointer space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold uppercase">
                            🛠️ {getWorkshopCategoryLabel(ws.category, language)}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                              isWsOpen
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {isWsOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
                          </span>
                          <span className="text-[10px] bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                            <Users className="w-3 h-3 text-blue-700" />
                            {artisans} {wsStrings.availableArtisansLabel}
                          </span>
                          {typeof ws.vacancies === 'number' && ws.vacancies > 0 && (
                            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-amber-700" />
                              {ws.vacancies} {wsStrings.openVacanciesLabel}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm mt-1">
                          {language === 'hi' ? ws.nameHi : ws.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {ws.address} • ⭐ {ws.rating} • {ws.distanceKm} km
                        </p>
                      </div>
                      <span className="text-xs text-emerald-700 font-bold whitespace-nowrap">
                        {ws.openTime}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      <strong>Services:</strong> {ws.services.join(', ')}
                    </p>

                    <div
                      className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={`tel:${ws.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> {t.call} {ws.ownerName}
                        </a>
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-xs font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{wsStrings.getDirections}</span>
                        </a>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => setEditingWorkshop(ws)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                            <span>{isHi ? 'अपडेट' : 'Update'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setReportingWorkshop(ws)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>{isHi ? 'रिपोर्ट' : 'Report'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </>
            ) : (
              filteredWorkers.map((worker) => {
                const { allowed, request } = canEmployerViewWorkerContact(
                  worker.id,
                  viewerId,
                  contactRequests,
                  currentRole
                );
                return (
                  <div
                    key={worker.id}
                    onClick={() => onSelectWorker?.(worker)}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-blue-400 flex justify-between items-center gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-slate-900 text-sm">{worker.name}</h4>
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                          {privStrings.approxZoneBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {worker.profession ? getProfessionLabel(worker.profession, language) : ''} •{' '}
                        {worker.experienceYears} Yrs • {maskHomeAddress(worker.location.address, language)}
                      </p>
                      <p className="text-[11px] font-mono text-slate-600 mt-0.5">
                        {allowed ? worker.phone : maskPhoneNumber(worker.phone)}
                      </p>
                    </div>
                    {allowed ? (
                      <a
                        href={`tel:${worker.phone.replace(/\s+/g, '')}`}
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 bg-emerald-700 text-white rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> {t.call}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectWorker?.(worker);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 ${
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
                            : 'Request Contact'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {showAddWorkshop && (
        <AddWorkshopModal
          language={language}
          existingWorkshops={workshops}
          localOwnerId={localOwnerId}
          userLocation={userGpsCoords}
          onClose={() => setShowAddWorkshop(false)}
          onAdd={onAddWorkshop}
        />
      )}

      {/* Workshop Update Modal */}
      {editingWorkshop && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-sm">
                  {isHi ? 'वर्कशॉप स्थिति व नौकरियां अपडेट' : 'Update Workshop & Vacancies'}
                </h3>
              </div>
              <button
                onClick={() => setEditingWorkshop(null)}
                className="p-1 hover:bg-white/20 rounded-full"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-xs">
              <div>
                <p className="font-bold text-slate-900 text-sm">{editingWorkshop.name}</p>
                <p className="text-slate-500 text-[11px]">{editingWorkshop.address}</p>
              </div>

              {/* Open / Closed Toggle */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'वर्तमान स्थिति (Live Open/Closed)' : 'Current Status'}
                </label>
                <button
                  type="button"
                  onClick={() => setEditIsOpen(!editIsOpen)}
                  className={`w-full py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition ${
                    editIsOpen
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  <span>
                    {editIsOpen
                      ? isHi
                        ? '🟢 अभी खुला है (Open Now)'
                        : '🟢 Open Now'
                      : isHi
                      ? '🔴 बंद है (Closed)'
                      : '🔴 Closed'}
                  </span>
                </button>
              </div>

              {/* Vacancies count */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{isHi ? 'उपलब्ध रिक्त पद (Vacancies Count)' : 'Vacant Jobs Count'}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={editVacancies}
                  onChange={(e) => setEditVacancies(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-bold text-center"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'संपर्क नंबर (Phone)' : 'Contact Phone'}
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-semibold"
                />
              </div>

              {/* Timing */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'खुले रहने का समय (Timing)' : 'Working Hours'}
                </label>
                <input
                  type="text"
                  value={editOpenTime}
                  onChange={(e) => setEditOpenTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-semibold"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWorkshop(null)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveWorkshopEdit}
                  className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow"
                >
                  {isHi ? 'सेव करें' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report False/Duplicate Workshop Modal */}
      {reportingWorkshop && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-rose-200">
            <div className="bg-gradient-to-r from-rose-700 to-red-800 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-sm">
                  {isHi ? 'फर्जी / डुप्लिकेट वर्कशॉप रिपोर्ट' : 'Report False / Duplicate Workshop'}
                </h3>
              </div>
              <button
                onClick={() => setReportingWorkshop(null)}
                className="p-1 hover:bg-white/20 rounded-full"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <form onSubmit={handleReportWorkshop} className="p-4 space-y-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">{reportingWorkshop.name}</p>
                <p className="text-slate-500 text-[11px]">{reportingWorkshop.address}</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'रिपोर्ट का कारण चुनें *' : 'Reason Category *'}
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-bold"
                >
                  <option value="fake_workshop">{isHi ? 'फर्जी / मौजूद नहीं है' : 'Fake / Does not exist'}</option>
                  <option value="duplicate_workshop">{isHi ? 'डुप्लिकेट प्रविष्टि (Duplicate)' : 'Duplicate workshop'}</option>
                  <option value="wrong_location">{isHi ? 'गलत लोकेशन या पता' : 'Incorrect location or address'}</option>
                  <option value="fraud_contact">{isHi ? 'संदिग्ध या धोखाधड़ी संपर्क' : 'Fraudulent / scam contact'}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'विस्तार से विवरण लिखें' : 'Additional Details'}
                </label>
                <textarea
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder={
                    isHi
                      ? 'इस पते पर यह वर्कशॉप नहीं है या गलत जानकारी दी गई है...'
                      : 'Provide details why this workshop is false or duplicate...'
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs"
                />
              </div>

              {reportFeedback && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-[11px]">
                  {reportFeedback}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportingWorkshop(null)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="flex-1 py-2 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white rounded-xl font-bold shadow"
                >
                  {isSubmittingReport ? '...' : isHi ? 'रिपोर्ट भेजें' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Button for Adding Workshop */}
      <div className="absolute bottom-20 right-4 z-30">
        <button
          type="button"
          onClick={() => setShowAddWorkshop(true)}
          className="px-4 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl shadow-xl font-bold flex items-center gap-2 border-2 border-white transition transform hover:scale-105"
        >
          <Wrench className="w-5 h-5 text-amber-300" />
          <span>+ {isHi ? 'वर्कशॉप जोड़ें' : 'Add Workshop'}</span>
        </button>
      </div>
    </div>
  );
};
