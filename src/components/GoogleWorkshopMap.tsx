import React, { useState, useCallback, useEffect } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { Language, Workshop } from '../types';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import { buildWorkshopGoogleMapsUrl, isValidWorkshopCoordinates } from '../services/workshopService';
import { Wrench, PhoneCall, ExternalLink, Users, Briefcase, MapPin, AlertCircle } from 'lucide-react';

interface GoogleWorkshopMapProps {
  workshops: Workshop[];
  language: Language;
  userLocation?: { lat: number; lng: number } | null;
  selectedWorkshopId?: string | null;
  heightClass?: string;
  onSelectWorkshop: (workshop: Workshop) => void;
}

interface WorkshopMarkerProps {
  workshop: Workshop;
  language: Language;
  isSelected: boolean;
  onSelect: (ws: Workshop) => void;
  onOpenProfile: (ws: Workshop) => void;
}

const WorkshopMarkerItem: React.FC<WorkshopMarkerProps> = ({
  workshop,
  language,
  isSelected,
  onSelect,
  onOpenProfile,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);
  const wsStrings = getWorkshopStrings(language);
  const isOpen = workshop.isOpen !== false;
  const artisans = workshop.availableWorkersCount ?? 1;

  useEffect(() => {
    if (isSelected) {
      setInfoOpen(true);
    }
  }, [isSelected]);

  const handleMarkerClick = useCallback(() => {
    setInfoOpen((prev) => !prev);
    onSelect(workshop);
  }, [onSelect, workshop]);

  if (!isValidWorkshopCoordinates(workshop.lat, workshop.lng)) {
    return null;
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: workshop.lat, lng: workshop.lng }}
        onClick={handleMarkerClick}
        title={language === 'hi' ? workshop.nameHi || workshop.name : workshop.name}
      >
        <div className="flex flex-col items-center cursor-pointer select-none group">
          <div
            className={`px-2 py-1 rounded-full text-[10px] font-black shadow-lg border-2 flex items-center gap-1 transition-transform group-hover:scale-105 ${
              isSelected
                ? 'bg-amber-500 text-slate-950 border-white scale-110'
                : isOpen
                ? 'bg-teal-700 text-white border-white'
                : 'bg-slate-700 text-slate-100 border-slate-200'
            }`}
          >
            <Wrench className="w-3 h-3 flex-shrink-0" />
            <span className="max-w-[96px] truncate">{workshop.name.split(' ')[0]}</span>
            <span
              className={`w-2 h-2 rounded-full ${
                isOpen ? 'bg-emerald-300' : 'bg-rose-400'
              }`}
            />
          </div>
          <div className="w-2.5 h-2.5 bg-teal-800 rotate-45 -mt-1.5 border-r border-b border-white" />
        </div>
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 space-y-2 text-xs text-slate-900">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 ${
                    isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {isOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
                </span>
                <h4 className="font-black text-slate-900 text-sm leading-tight">
                  {language === 'hi' ? workshop.nameHi || workshop.name : workshop.name}
                </h4>
                <p className="text-[11px] text-teal-800 font-semibold mt-0.5">
                  {getWorkshopCategoryLabel(workshop.category, language)}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 leading-snug">
              📍 {workshop.address} • {workshop.distanceKm} km
            </p>

            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                <Users className="w-3 h-3" /> {artisans} {wsStrings.availableArtisansLabel}
              </span>
              {(workshop.vacancies ?? 0) > 0 && (
                <span className="bg-amber-50 text-amber-900 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                  <Briefcase className="w-3 h-3" /> {workshop.vacancies} {wsStrings.openVacanciesLabel}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenProfile(workshop)}
                className="flex-1 py-1.5 px-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[11px] text-center"
              >
                {wsStrings.viewProfile}
              </button>
              <a
                href={
                  workshop.googleMapUrl ||
                  buildWorkshopGoogleMapsUrl(workshop.lat, workshop.lng, workshop.address)
                }
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] inline-flex items-center gap-1"
                title={wsStrings.getDirections}
              >
                <ExternalLink className="w-3 h-3" /> Maps
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const GoogleMapInner: React.FC<
  GoogleWorkshopMapProps & {
    onMapsError: () => void;
  }
> = ({
  workshops,
  language,
  userLocation,
  selectedWorkshopId,
  onSelectWorkshop,
  onMapsError,
}) => {
  const status = useApiLoadingStatus();
  const [activePinId, setActivePinId] = useState<string | null>(selectedWorkshopId || null);

  useEffect(() => {
    if (
      status === APILoadingStatus.FAILED ||
      status === APILoadingStatus.AUTH_FAILURE
    ) {
      onMapsError();
    }
  }, [status, onMapsError]);

  const validWorkshops = workshops.filter((w) =>
    isValidWorkshopCoordinates(w.lat, w.lng)
  );

  const defaultCenter =
    userLocation && isValidWorkshopCoordinates(userLocation.lat, userLocation.lng)
      ? userLocation
      : validWorkshops.length > 0
      ? { lat: validWorkshops[0].lat, lng: validWorkshops[0].lng }
      : { lat: 28.6139, lng: 77.209 };

  return (
    <GoogleMap
      defaultCenter={defaultCenter}
      defaultZoom={11}
      mapId="DEMO_MAP_ID"
      gestureHandling="greedy"
      disableDefaultUI={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
    >
      {userLocation && isValidWorkshopCoordinates(userLocation.lat, userLocation.lng) && (
        <AdvancedMarker position={userLocation} title="Your GPS Location">
          <Pin background="#2563eb" borderColor="#ffffff" glyphColor="#ffffff" scale={1.1} />
        </AdvancedMarker>
      )}

      {validWorkshops.map((ws) => (
        <WorkshopMarkerItem
          key={ws.id}
          workshop={ws}
          language={language}
          isSelected={activePinId === ws.id || selectedWorkshopId === ws.id}
          onSelect={(selected) => setActivePinId(selected.id)}
          onOpenProfile={onSelectWorkshop}
        />
      ))}
    </GoogleMap>
  );
};

export const GoogleWorkshopMap: React.FC<GoogleWorkshopMapProps> = ({
  workshops,
  language,
  userLocation,
  selectedWorkshopId,
  heightClass = 'h-[360px] sm:h-[420px]',
  onSelectWorkshop,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const wsStrings = getWorkshopStrings(language);
  const [mapsQuotaOrAuthError, setMapsQuotaOrAuthError] = useState<boolean>(() =>
    Boolean(typeof window !== 'undefined' && window.__gmpQuotaExceeded)
  );

  useEffect(() => {
    const handler = () => setMapsQuotaOrAuthError(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  if (!apiKey || mapsQuotaOrAuthError) {
    return (
      <div
        className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 flex flex-col justify-between p-4 text-white`}
      >
        <div className="flex items-start justify-between gap-2 bg-amber-900/60 border border-amber-500/40 rounded-xl p-2.5 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-300 flex-shrink-0" />
            <span>
              {mapsQuotaOrAuthError
                ? wsStrings.quotaBannerText
                : language === 'hi'
                ? 'Google Maps लाइव पिन सूची व डायरेक्शन लिंक के साथ सक्रिय है।'
                : 'Showing registered workshop pins & direct Google Maps directions.'}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-3">
          {workshops.map((ws) => {
            const isOpen = ws.isOpen !== false;
            return (
              <div
                key={ws.id}
                onClick={() => onSelectWorkshop(ws)}
                className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-teal-400 rounded-xl p-3 cursor-pointer transition flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold text-teal-300 uppercase">
                      {getWorkshopCategoryLabel(ws.category, language)}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isOpen ? 'bg-emerald-900 text-emerald-200' : 'bg-rose-900 text-rose-200'
                      }`}
                    >
                      {isOpen ? wsStrings.openNowLabel : wsStrings.closedLabel}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-white mt-1 line-clamp-1">
                    {language === 'hi' ? ws.nameHi || ws.name : ws.name}
                  </h4>
                  <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-teal-400 flex-shrink-0" />
                    <span className="truncate">{ws.address}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-700 text-[11px]">
                  <span className="text-sky-300 font-semibold">
                    👷 {ws.availableWorkersCount ?? 1} {wsStrings.availableArtisansLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${ws.phone.replace(/\s+/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-2 py-1 bg-emerald-700 rounded-lg text-white font-bold inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3 h-3" /> {wsStrings.callWorkshop}
                    </a>
                    <a
                      href={
                        ws.googleMapUrl ||
                        buildWorkshopGoogleMapsUrl(ws.lat, ws.lng, ws.address)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Maps
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 shadow-md relative bg-slate-100`}>
      <APIProvider
        apiKey={apiKey}
        libraries={['marker']}
        region="IN"
      >
        <GoogleMapInner
          workshops={workshops}
          language={language}
          userLocation={userLocation}
          selectedWorkshopId={selectedWorkshopId}
          heightClass={heightClass}
          onSelectWorkshop={onSelectWorkshop}
          onMapsError={() => setMapsQuotaOrAuthError(true)}
        />
      </APIProvider>
    </div>
  );
};
