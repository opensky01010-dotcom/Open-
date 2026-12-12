import React, { useState } from 'react';
import { Language, UserRole, Workshop } from '../types';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import {
  buildWorkshopGoogleMapsUrl,
  isWorkshopOwnedByUser,
  sanitizeHttpsUrl,
} from '../services/workshopService';
import {
  X,
  Wrench,
  MapPin,
  PhoneCall,
  ExternalLink,
  Clock,
  ShieldCheck,
  Users,
  Briefcase,
  MessageSquare,
  Edit3,
  Trash2,
  AlertTriangle,
  Star,
  Lock,
} from 'lucide-react';

interface WorkshopDetailModalProps {
  workshop: Workshop;
  language: Language;
  currentRole: UserRole;
  firebaseUid?: string | null;
  localOwnerId?: string;
  onClose: () => void;
  onEdit?: (workshop: Workshop) => void;
  onDelete?: (workshop: Workshop) => Promise<void> | void;
  onChatOwner?: (workshop: Workshop) => void;
  onReport?: (workshop: Workshop) => void;
}

export const WorkshopDetailModal: React.FC<WorkshopDetailModalProps> = ({
  workshop,
  language,
  currentRole,
  firebaseUid,
  localOwnerId,
  onClose,
  onEdit,
  onDelete,
  onChatOwner,
  onReport,
}) => {
  const wsStrings = getWorkshopStrings(language);
  const isHi = language === 'hi';
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isOwner = isWorkshopOwnedByUser(
    workshop,
    firebaseUid,
    localOwnerId,
    currentRole
  );
  const isOpen = workshop.isOpen !== false;
  const displayName = isHi ? workshop.nameHi || workshop.name : workshop.name;
  const directionsUrl =
    sanitizeHttpsUrl(workshop.googleMapUrl) ||
    buildWorkshopGoogleMapsUrl(workshop.lat, workshop.lng, workshop.address);
  const safePhotoSrc = (() => {
    const raw = (workshop.photoUrl || '').trim();
    if (!raw) return '';
    if (/^https:\/\/[^\s]+$/i.test(raw)) return raw;
    if (/^data:image\/(png|jpeg|jpg|webp|heic|heif);base64,[A-Za-z0-9+/=]+$/i.test(raw)) {
      return raw;
    }
    return '';
  })();
  const cleanTelPhone = (workshop.phone || '').replace(/[^0-9+]/g, '');
  const hasValidPhone = cleanTelPhone.replace(/\D/g, '').length >= 6;
  const artisansCount = workshop.availableWorkersCount ?? 1;

  const handleConfirmDelete = async () => {
    if (!onDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDelete(workshop);
      onClose();
    } catch {
      setDeleteError(isHi ? 'वर्कशॉप हटाई नहीं जा सकी।' : 'Could not delete workshop.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Top Cover Photo or Styled Graphic Header */}
        <div className="relative h-44 bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 flex-shrink-0">
          {safePhotoSrc && !imgFailed ? (
            <img
              src={safePhotoSrc}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/90 px-6 text-center">
              <div className="p-4 bg-white/15 rounded-2xl mb-2 border border-white/20">
                <Wrench className="w-10 h-10 text-amber-300" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
                {getWorkshopCategoryLabel(workshop.category, language)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-black/75 text-white rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-black shadow ${
                isOpen ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {isOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
            </span>
            {workshop.verified && (
              <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center gap-1 shadow">
                <ShieldCheck className="w-3.5 h-3.5" /> {wsStrings.verifiedOwnerBadge}
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <h2 className="font-black text-lg leading-tight drop-shadow">{displayName}</h2>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-200 mt-1">
              <span className="truncate font-semibold">
                {getWorkshopCategoryLabel(workshop.category, language)}
              </span>
              <span className="flex items-center gap-1 font-bold text-amber-300 flex-shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-300" /> {workshop.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* Owner & Role Permission Notice */}
          <div
            className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
              isOwner
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div>
              <p className="font-bold">
                👤 {wsStrings.ownerNameLabel}: {workshop.ownerName}
              </p>
              <p className="text-[11px] opacity-85 mt-0.5">
                {isOwner ? wsStrings.ownerBadge : wsStrings.ownerOnlyHint}
              </p>
            </div>
            {!isOwner && <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />}
          </div>

          {/* Available Artisans & Vacancies Highlight Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-blue-900 font-bold">
                <Users className="w-4 h-4 text-blue-700" />
                <span>{wsStrings.availableArtisansLabel}</span>
              </div>
              <p className="text-xl font-black text-blue-950 mt-1">{artisansCount}</p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                <Briefcase className="w-4 h-4 text-amber-700" />
                <span>{wsStrings.openVacanciesLabel}</span>
              </div>
              <p className="text-xl font-black text-amber-950 mt-1">
                {workshop.vacancies ?? 0}
              </p>
            </div>
          </div>

          {/* Address, Timings & GPS */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-slate-900">{workshop.address}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  GPS: {workshop.lat.toFixed(4)}, {workshop.lng.toFixed(4)} •{' '}
                  <strong className="text-emerald-700">{workshop.distanceKm} km</strong>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700 pt-1 border-t border-slate-200">
              <Clock className="w-4 h-4 text-teal-700 flex-shrink-0" />
              <span>
                <strong>{wsStrings.timingsLabel}:</strong> {workshop.openTime}
              </span>
            </div>
          </div>

          {/* Description */}
          {workshop.description && (
            <p className="text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-2xl p-3">
              {workshop.description}
            </p>
          )}

          {/* Available Artisan Skills */}
          {workshop.workerSkills && workshop.workerSkills.length > 0 && (
            <div>
              <h4 className="font-bold text-slate-900 mb-1.5">
                👷 {wsStrings.artisanSkillsLabel}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {workshop.workerSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-indigo-50 text-indigo-900 border border-indigo-200 rounded-lg font-semibold text-[11px]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Services Offered */}
          <div>
            <h4 className="font-bold text-slate-900 mb-1.5">
              🛠️ {wsStrings.servicesLabel}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {workshop.services.map((srv, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-teal-50 text-teal-900 border border-teal-200 rounded-lg font-semibold text-[11px]"
                >
                  ✓ {srv}
                </span>
              ))}
            </div>
          </div>

          {/* Primary Contact & Google Maps Directions Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {hasValidPhone ? (
              <a
                href={`tel:${cleanTelPhone}`}
                className="py-3 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow transition"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{wsStrings.callWorkshop}</span>
              </a>
            ) : (
              <span className="py-3 px-3 bg-slate-200 text-slate-600 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-not-allowed">
                <PhoneCall className="w-4 h-4" />
                <span>{isHi ? 'फोन उपलब्ध नहीं' : 'Phone Unavailable'}</span>
              </span>
            )}
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{wsStrings.getDirections}</span>
            </a>
          </div>

          {/* Secondary Actions: Chat & Report */}
          <div className="flex flex-wrap gap-2">
            {onChatOwner && (
              <button
                type="button"
                onClick={() => onChatOwner(workshop)}
                className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold flex items-center justify-center gap-1.5 transition"
              >
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>{wsStrings.chatOwner}</span>
              </button>
            )}
            {onReport && (
              <button
                type="button"
                onClick={() => onReport(workshop)}
                className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded-xl font-bold flex items-center justify-center gap-1.5 transition"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>{wsStrings.reportWorkshop}</span>
              </button>
            )}
          </div>

          {/* Owner-Only Edit & Delete Section */}
          {isOwner && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              {confirmDelete ? (
                <div className="bg-rose-50 border border-rose-300 rounded-2xl p-3 space-y-2">
                  <p className="font-bold text-rose-900">{wsStrings.confirmDeleteText}</p>
                  {deleteError && <p className="text-rose-700 font-semibold">{deleteError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-700"
                    >
                      {isHi ? 'रद्द करें' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => void handleConfirmDelete()}
                      className="flex-1 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold"
                    >
                      {deleting ? '...' : wsStrings.deleteWorkshop}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEdit(workshop);
                      }}
                      className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-black flex items-center justify-center gap-1.5 shadow-sm transition"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>{wsStrings.editWorkshop}</span>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{wsStrings.deleteWorkshop}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
