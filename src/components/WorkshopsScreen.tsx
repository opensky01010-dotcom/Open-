import React, { useState, useMemo } from 'react';
import { Language, UserRole, Workshop } from '../types';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import {
  buildWorkshopGoogleMapsUrl,
  calculateDistanceKm,
  canRoleManageWorkshops,
  isWorkshopOwnedByUser,
} from '../services/workshopService';
import { GoogleWorkshopMap } from './GoogleWorkshopMap';
import {
  Wrench,
  Search,
  MapPin,
  PhoneCall,
  ExternalLink,
  Users,
  Briefcase,
  List,
  Map as MapIcon,
  PlusCircle,
  Navigation,
  Edit3,
  ShieldCheck,
  Filter,
  Star,
} from 'lucide-react';

interface WorkshopsScreenProps {
  workshops: Workshop[];
  language: Language;
  currentRole: UserRole;
  firebaseUid?: string | null;
  localOwnerId?: string;
  onSelectWorkshop: (ws: Workshop) => void;
  onOpenAddWorkshop: () => void;
  onEditWorkshop: (ws: Workshop) => void;
  onSwitchToOwnerRole?: () => void;
}

const WORKSHOP_CATEGORIES = [
  'all',
  'mechanic',
  'electrician',
  'welder',
  'carpenter',
  'plumber',
  'tractor',
];

export const WorkshopsScreen: React.FC<WorkshopsScreenProps> = ({
  workshops,
  language,
  currentRole,
  firebaseUid,
  localOwnerId = 'current_employer',
  onSelectWorkshop,
  onOpenAddWorkshop,
  onEditWorkshop,
  onSwitchToOwnerRole,
}) => {
  const isHi = language === 'hi';
  const wsStrings = getWorkshopStrings(language);
  const canManage = canRoleManageWorkshops(currentRole);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [scopeTab, setScopeTab] = useState<'all' | 'mine'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [openOnly, setOpenOnly] = useState(false);
  const [hiringOnly, setHiringOnly] = useState(false);
  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const handleGetMyGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const enrichedWorkshops = useMemo(() => {
    return workshops
      .filter((w) => w.status !== 'removed')
      .map((w) => ({
        ...w,
        distanceKm: userGps
          ? calculateDistanceKm(userGps.lat, userGps.lng, w.lat, w.lng)
          : w.distanceKm,
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [workshops, userGps]);

  const myWorkshops = useMemo(
    () =>
      enrichedWorkshops.filter((w) =>
        isWorkshopOwnedByUser(w, firebaseUid, localOwnerId, currentRole)
      ),
    [enrichedWorkshops, firebaseUid, localOwnerId, currentRole]
  );

  const filteredWorkshops = useMemo(() => {
    const base = scopeTab === 'mine' ? myWorkshops : enrichedWorkshops;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      if (w.distanceKm > maxDistance) return false;
      if (openOnly && w.isOpen === false) return false;
      if (hiringOnly && (w.vacancies ?? 0) <= 0) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.nameHi.toLowerCase().includes(q) ||
        w.address.toLowerCase().includes(q) ||
        w.ownerName.toLowerCase().includes(q) ||
        w.services.some((s) => s.toLowerCase().includes(q)) ||
        (w.workerSkills || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    scopeTab,
    myWorkshops,
    enrichedWorkshops,
    searchQuery,
    selectedCategory,
    maxDistance,
    openOnly,
    hiringOnly,
  ]);

  const totalArtisans = filteredWorkshops.reduce(
    (sum, w) => sum + (w.availableWorkersCount ?? 1),
    0
  );

  return (
    <div className="space-y-4 pb-20 max-w-4xl mx-auto">
      {/* Top Workshop Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-700 to-teal-900 text-white rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-white/20 rounded-2xl flex-shrink-0">
              <Wrench className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <span className="bg-teal-950/70 text-teal-200 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                🛠️ {wsStrings.sectionBadge}
              </span>
              <h2 className="text-lg sm:text-xl font-black mt-1 leading-tight">
                {wsStrings.sectionTitle}
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">{wsStrings.sectionSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManage ? (
              <button
                type="button"
                onClick={onOpenAddWorkshop}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black shadow-lg flex items-center gap-1.5 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{wsStrings.registerBtn}</span>
              </button>
            ) : (
              onSwitchToOwnerRole && (
                <button
                  type="button"
                  onClick={() => {
                    onSwitchToOwnerRole();
                    onOpenAddWorkshop();
                  }}
                  className="px-3.5 py-2.5 bg-white text-teal-900 hover:bg-teal-50 rounded-xl text-xs font-black shadow-lg flex items-center gap-1.5 transition"
                >
                  <PlusCircle className="w-4 h-4 text-teal-700" />
                  <span>{wsStrings.registerBtn}</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Role & Live Metrics Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15 text-[11px]">
          <span className="font-semibold text-teal-100">
            {canManage ? `🔑 ${wsStrings.ownerBadge}` : `👤 ${wsStrings.regularUserNotice}`}
          </span>
          <div className="flex items-center gap-2 font-bold">
            <span className="bg-white/15 px-2.5 py-1 rounded-full">
              🏪 {filteredWorkshops.length} {wsStrings.navLabel}
            </span>
            <span className="bg-white/15 px-2.5 py-1 rounded-full">
              👷 {totalArtisans} {wsStrings.availableArtisansLabel}
            </span>
          </div>
        </div>
      </div>

      {/* View Mode & Owner Scope Controls */}
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl font-bold">
            <button
              type="button"
              onClick={() => setScopeTab('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                scopeTab === 'all' ? 'bg-emerald-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              {wsStrings.viewAllBtn} ({enrichedWorkshops.length})
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => setScopeTab('mine')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  scopeTab === 'mine' ? 'bg-emerald-700 text-white shadow' : 'text-slate-700'
                }`}
              >
                {wsStrings.myWorkshopsTab} ({myWorkshops.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGetMyGps}
              disabled={locating}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 border transition ${
                userGps
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{locating ? '...' : userGps ? wsStrings.gpsCapturedMsg : wsStrings.useMyGpsBtn}</span>
            </button>

            <div className="flex bg-slate-100 p-1 rounded-xl font-bold">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 transition ${
                  viewMode === 'list' ? 'bg-teal-700 text-white shadow' : 'text-slate-700'
                }`}
              >
                <List className="w-3.5 h-3.5" /> {wsStrings.listTab}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 transition ${
                  viewMode === 'map' ? 'bg-teal-700 text-white shadow' : 'text-slate-700'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> {wsStrings.mapTab}
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={wsStrings.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {WORKSHOP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap border transition ${
                selectedCategory === cat
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
              }`}
            >
              {cat === 'all'
                ? wsStrings.allCategories
                : getWorkshopCategoryLabel(cat, language)}
            </button>
          ))}
        </div>

        {/* Distance & Quick Toggle Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <Filter className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
            {[5, 10, 25, 50].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setMaxDistance(d)}
                className={`px-2.5 py-1 rounded-full font-bold whitespace-nowrap ${
                  maxDistance === d
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                ≤ {d} km
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOpenOnly(!openOnly)}
              className={`px-2.5 py-1 rounded-full font-bold border ${
                openOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              🟢 {wsStrings.openOnlyFilter}
            </button>
            <button
              type="button"
              onClick={() => setHiringOnly(!hiringOnly)}
              className={`px-2.5 py-1 rounded-full font-bold border ${
                hiringOnly
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              💼 {wsStrings.hiringOnlyFilter}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Google Map vs List */}
      {viewMode === 'map' ? (
        <div className="space-y-3">
          <GoogleWorkshopMap
            workshops={filteredWorkshops}
            language={language}
            userLocation={userGps}
            heightClass="h-[380px] sm:h-[460px]"
            onSelectWorkshop={onSelectWorkshop}
          />
          <p className="text-[11px] text-slate-500 text-center">
            {isHi
              ? 'मैप पर किसी भी वर्कशॉप पिन पर टैप करके प्रोफाइल, कारीगर, कॉल व Google Maps रास्ता देखें।'
              : 'Tap any workshop pin on Google Maps to view artisans, contact owner & get directions.'}
          </p>
        </div>
      ) : filteredWorkshops.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <Wrench className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">{wsStrings.noWorkshopsFound}</p>
          {canManage && (
            <button
              type="button"
              onClick={onOpenAddWorkshop}
              className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold"
            >
              {wsStrings.registerBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorkshops.map((ws) => {
            const isOpen = ws.isOpen !== false;
            const isOwner = isWorkshopOwnedByUser(
              ws,
              firebaseUid,
              localOwnerId,
              currentRole
            );
            const displayName = isHi ? ws.nameHi || ws.name : ws.name;
            const directionsUrl =
              ws.googleMapUrl || buildWorkshopGoogleMapsUrl(ws.lat, ws.lng, ws.address);

            return (
              <div
                key={ws.id}
                onClick={() => onSelectWorkshop(ws)}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 hover:border-teal-500 hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                        {ws.photoUrl ? (
                          <img
                            src={ws.photoUrl}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Wrench className="w-6 h-6 text-teal-700" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isOpen
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {isOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
                          </span>
                          {ws.verified && (
                            <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-0.5">
                              <ShieldCheck className="w-3 h-3" /> {wsStrings.verifiedOwnerBadge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-black text-slate-900 text-sm mt-1 truncate">
                          {displayName}
                        </h3>
                        <p className="text-[11px] font-semibold text-teal-800">
                          {getWorkshopCategoryLabel(ws.category, language)}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-0.5 flex-shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {ws.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{ws.address}</span> •{' '}
                    <strong className="text-emerald-700 flex-shrink-0">
                      {ws.distanceKm} km
                    </strong>
                  </p>

                  {/* Artisans & Job Vacancies pills */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {ws.availableWorkersCount ?? 1} {wsStrings.availableArtisansLabel}
                    </span>
                    {(ws.vacancies ?? 0) > 0 && (
                      <span className="bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        {ws.vacancies} {wsStrings.openVacanciesLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {ws.services.join(' • ')}
                  </p>
                </div>

                {/* Card Action Buttons */}
                <div
                  className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${ws.phone.replace(/\s+/g, '')}`}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold inline-flex items-center gap-1 shadow-sm"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{wsStrings.callWorkshop}</span>
                    </a>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Maps</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => onEditWorkshop(ws)}
                        className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 rounded-xl font-bold inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{wsStrings.editWorkshop}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectWorkshop(ws)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold"
                    >
                      {wsStrings.viewProfile}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
