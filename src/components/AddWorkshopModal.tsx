import React, { useState, useRef } from 'react';
import { Language, Workshop } from '../types';
import { auth } from '../firebase';
import { getWorkshopCategoryLabel, getWorkshopStrings } from '../data/workshopTranslations';
import {
  buildWorkshopGoogleMapsUrl,
  calculateDistanceKm,
  isValidWorkshopCoordinates,
  uploadWorkshopPhoto,
} from '../services/workshopService';
import {
  X,
  Wrench,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  Briefcase,
  Camera,
  MapPin,
  Navigation,
  Users,
  Upload,
} from 'lucide-react';

interface AddWorkshopModalProps {
  language: Language;
  existingWorkshops?: Workshop[];
  initialWorkshop?: Workshop | null;
  localOwnerId?: string;
  userVerified?: boolean;
  userLocation?: { lat: number; lng: number } | null;
  onClose: () => void;
  onAdd: (workshop: Workshop, isEdit?: boolean) => Promise<void> | void;
}

export const AddWorkshopModal: React.FC<AddWorkshopModalProps> = ({
  language,
  existingWorkshops = [],
  initialWorkshop = null,
  localOwnerId = 'current_employer',
  userVerified = false,
  userLocation = null,
  onClose,
  onAdd,
}) => {
  const isHi = language === 'hi';
  const wsStrings = getWorkshopStrings(language);
  const currentUser = auth.currentUser;
  const isEdit = Boolean(initialWorkshop);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draftId] = useState<string>(() => initialWorkshop?.id || `ws_${Date.now()}`);
  const [name, setName] = useState(initialWorkshop?.name || '');
  const [nameHi, setNameHi] = useState(initialWorkshop?.nameHi || '');
  const [category, setCategory] = useState(initialWorkshop?.category || 'mechanic');
  const [ownerName, setOwnerName] = useState(
    initialWorkshop?.ownerName || currentUser?.displayName || ''
  );
  const [phone, setPhone] = useState(
    initialWorkshop?.phone || currentUser?.phoneNumber || '+91 '
  );
  const [address, setAddress] = useState(initialWorkshop?.address || '');
  const [lat, setLat] = useState<string>(
    String(initialWorkshop?.lat ?? userLocation?.lat ?? 28.6139)
  );
  const [lng, setLng] = useState<string>(
    String(initialWorkshop?.lng ?? userLocation?.lng ?? 77.209)
  );
  const [openTime, setOpenTime] = useState(
    initialWorkshop?.openTime || '9:00 AM - 8:00 PM'
  );
  const [isOpen, setIsOpen] = useState(initialWorkshop?.isOpen !== false);
  const [vacancies, setVacancies] = useState<number>(initialWorkshop?.vacancies ?? 1);
  const [availableWorkersCount, setAvailableWorkersCount] = useState<number>(
    initialWorkshop?.availableWorkersCount ?? 3
  );
  const [workerSkills, setWorkerSkills] = useState<string>(
    initialWorkshop?.workerSkills?.join(', ') || 'Repair Technician, Helper'
  );
  const [photoUrl, setPhotoUrl] = useState(initialWorkshop?.photoUrl || '');
  const [services, setServices] = useState(
    initialWorkshop?.services?.join(', ') || 'Repair, Maintenance, Servicing'
  );
  const [description, setDescription] = useState(initialWorkshop?.description || '');

  const [capturingGps, setCapturingGps] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleCaptureGps = () => {
    setErrorMsg(null);
    if (!navigator.geolocation) {
      setGpsStatusMsg(
        isHi
          ? 'इस डिवाइस/ब्राउज़र में GPS उपलब्ध नहीं है; आप नीचे अक्षांश/देशांतर लिख सकते हैं।'
          : 'Geolocation unavailable in this browser; you can enter coordinates manually.'
      );
      return;
    }
    setCapturingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setGpsStatusMsg(wsStrings.gpsCapturedMsg);
        setCapturingGps(false);
      },
      () => {
        setGpsStatusMsg(
          isHi
            ? 'GPS अनुमति नहीं मिली। वर्तमान पिन निर्देशांक उपयोग हो रहे हैं।'
            : 'Location permission denied; keeping editable coordinates below.'
        );
        setCapturingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingPhoto(true);
    try {
      const res = await uploadWorkshopPhoto(draftId, file);
      setPhotoUrl(res.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = name.trim();
    const cleanAddress = address.trim();
    const cleanPhone = phone.trim();
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);

    if (cleanName.length < 2) {
      setErrorMsg(isHi ? 'कृपया वर्कशॉप का सही नाम लिखें।' : 'Enter a valid workshop name.');
      return;
    }
    if (cleanAddress.length < 3) {
      setErrorMsg(isHi ? 'कृपया वर्कशॉप का पूरा पता लिखें।' : 'Enter complete workshop address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 6) {
      setErrorMsg(isHi ? 'कृपया सही मोबाइल नंबर दर्ज करें।' : 'Enter a valid contact phone number.');
      return;
    }
    if (!isValidWorkshopCoordinates(parsedLat, parsedLng)) {
      setErrorMsg(
        isHi
          ? '⚠️ कृपया सही GPS लोकेशन (Latitude -90..90, Longitude -180..180) चुनें।'
          : '⚠️ Enter valid GPS coordinates (non-zero lat/lng within range).'
      );
      return;
    }

    // Duplicate prevention check (skip checking against self in edit mode)
    const isDuplicate = existingWorkshops.some(
      (w) =>
        w.id !== initialWorkshop?.id &&
        w.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        w.address.trim().toLowerCase() === cleanAddress.toLowerCase()
    );

    if (isDuplicate) {
      setErrorMsg(
        isHi
          ? '⚠️ इस नाम और पते पर वर्कशॉप पहले से पंजीकृत है। डुप्लिकेट प्रविष्टि की अनुमति नहीं है।'
          : '⚠️ A workshop with this exact name and address already exists. Duplicate entries are blocked.'
      );
      return;
    }

    const computedDistance = userLocation
      ? calculateDistanceKm(userLocation.lat, userLocation.lng, parsedLat, parsedLng)
      : initialWorkshop?.distanceKm ??
        calculateDistanceKm(28.6139, 77.209, parsedLat, parsedLng);

    const trimmedPhoto = photoUrl.trim();
    if (
      trimmedPhoto &&
      !/^https:\/\/[^\s]+$/i.test(trimmedPhoto) &&
      !/^data:image\/(png|jpeg|jpg|webp|heic|heif);base64,[A-Za-z0-9+/=]+$/i.test(trimmedPhoto)
    ) {
      setErrorMsg(
        isHi
          ? 'फोटो URL केवल सुरक्षित https:// लिंक या अपलोड की गई इमेज होनी चाहिए।'
          : 'Photo URL must be a valid https:// link or uploaded raster photo.'
      );
      return;
    }
    const safePhoto = trimmedPhoto || undefined;
    const cleanNameHi = nameHi.trim();
    const cleanOwnerName = ownerName.trim();

    const savedWorkshop: Workshop = {
      id: draftId,
      name: cleanName,
      nameHi: cleanNameHi.length >= 2 ? cleanNameHi : cleanName,
      category,
      ownerName: cleanOwnerName.length >= 2 ? cleanOwnerName : 'Workshop Owner',
      phone: cleanPhone,
      address: cleanAddress,
      lat: parsedLat,
      lng: parsedLng,
      distanceKm: computedDistance,
      rating: initialWorkshop?.rating ?? 4.8,
      openTime: openTime.trim() || '9:00 AM - 8:00 PM',
      isOpen,
      vacancies: Math.max(0, Number.isFinite(vacancies) ? Math.round(vacancies) : 0),
      availableWorkersCount: Math.max(
        0,
        Number.isFinite(availableWorkersCount) ? Math.round(availableWorkersCount) : 0
      ),
      workerSkills: workerSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim() || undefined,
      photoUrl: safePhoto,
      googleMapUrl: buildWorkshopGoogleMapsUrl(parsedLat, parsedLng, cleanAddress),
      ownerUid: initialWorkshop?.ownerUid || currentUser?.uid || localOwnerId,
      services: services
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      verified: initialWorkshop?.verified ?? userVerified,
      status: isOpen ? 'active' : 'closed',
    };

    setSaving(true);
    try {
      await onAdd(savedWorkshop, isEdit);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
          ? 'वर्कशॉप सेव करते समय त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Unable to save workshop. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <Wrench className="w-6 h-6 text-amber-300" />
            <div>
              <h3 className="font-bold text-base">
                {isEdit
                  ? isHi
                    ? '🛠️ वर्कशॉप जानकारी अपडेट करें'
                    : '🛠️ Edit Workshop Details'
                  : isHi
                  ? '🛠️ वर्कशॉप / रिपेयर सेंटर पंजीकृत करें'
                  : '🛠️ Register Workshop / Service Center'}
              </h3>
              <p className="text-xs text-emerald-100">
                {isHi
                  ? 'गूगल मैप लोकेशन, उपलब्ध कारीगर, फोटो व संपर्क विवरण जोड़ें'
                  : 'Add Google Map pin, available artisans, shop photo & contact'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-full transition"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-slate-800">
              {isEdit
                ? isHi
                  ? 'वर्कशॉप अपडेट हो गई!'
                  : 'Workshop Updated Successfully!'
                : isHi
                ? 'वर्कशॉप सफलतापूर्वक जोड़ दी गई!'
                : 'Workshop Registered Successfully!'}
            </h4>
            <p className="text-xs text-slate-600">
              {isHi
                ? 'आपकी वर्कशॉप अब वर्कशॉप सूची और Google Map पर दिखाई दे रही है।'
                : 'Your workshop is now live on Workshop List and Google Maps.'}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'वर्कशॉप / दुकान का नाम*' : 'Workshop / Shop Name*'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sharma Tractor & Motor Works"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'हिंदी नाम (वैकल्पिक)' : 'Local / Hindi Name (Optional)'}
                </label>
                <input
                  type="text"
                  value={nameHi}
                  onChange={(e) => setNameHi(e.target.value)}
                  placeholder="जैसे: शर्मा ट्रैक्टर वर्कशॉप"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'काम की श्रेणी*' : 'Work Category*'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none"
                >
                  {['mechanic', 'electrician', 'welder', 'carpenter', 'plumber', 'tractor'].map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {getWorkshopCategoryLabel(cat, language)}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {wsStrings.ownerNameLabel}*
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'मोबाइल नंबर*' : 'Mobile Number*'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {wsStrings.timingsLabel}
                </label>
                <input
                  type="text"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            </div>

            {/* Available Artisans / Workers, Vacancies & Open/Closed Status */}
            <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-blue-700" />
                  <span className="truncate">{wsStrings.availableArtisansLabel}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={availableWorkersCount}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setAvailableWorkersCount(Number.isFinite(n) ? n : 0);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-center"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                  <span className="truncate">{wsStrings.openVacanciesLabel}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={vacancies}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setVacancies(Number.isFinite(n) ? n : 0);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-center"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'स्थिति' : 'Status'}
                </label>
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className={`w-full py-2 px-2 rounded-xl font-bold flex items-center justify-center gap-1 transition ${
                    isOpen ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  <span className="truncate">
                    {isOpen ? `🟢 ${wsStrings.openNowLabel}` : `🔴 ${wsStrings.closedLabel}`}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {wsStrings.artisanSkillsLabel}
              </label>
              <input
                type="text"
                value={workerSkills}
                onChange={(e) => setWorkerSkills(e.target.value)}
                placeholder="e.g. Diesel Mechanic, Electrician, Arc Welder"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'दुकान का पूरा पता*' : 'Complete Workshop Address*'}
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. GT Road, Near Bus Stand, Aligarh, UP"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            {/* Real GPS Capture + Google Maps Coordinates */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-emerald-950 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  {wsStrings.locationGpsLabel}
                </span>
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  disabled={capturingGps}
                  className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-1 shadow-sm transition"
                >
                  <Navigation className="w-3 h-3" />
                  <span>{capturingGps ? '...' : wsStrings.useMyGpsBtn}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="Latitude (e.g. 28.6139)"
                  className="bg-white border border-emerald-300 rounded-xl p-2 text-xs font-mono"
                />
                <input
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="Longitude (e.g. 77.2090)"
                  className="bg-white border border-emerald-300 rounded-xl p-2 text-xs font-mono"
                />
              </div>
              {gpsStatusMsg && (
                <p className="text-[11px] font-semibold text-emerald-800">{gpsStatusMsg}</p>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {wsStrings.servicesLabel}
              </label>
              <input
                type="text"
                value={services}
                onChange={(e) => setServices(e.target.value)}
                placeholder="Tractor engine overhaul, Hydraulic repair, Welding"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'वर्कशॉप विवरण (वैकल्पिक)' : 'Description (Optional)'}
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isHi
                    ? 'अपनी दुकान के अनुभव, मशीनों और कारीगरों के बारे में बताएं...'
                    : 'Describe machinery, turnaround time & specialist artisans...'
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs"
              />
            </div>

            {/* Shop Photo Upload or HTTPS URL */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-slate-700 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-slate-600" />
                  <span>{isHi ? 'दुकान / वर्कशॉप फोटो' : 'Workshop Shop Photo'}</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  onChange={(e) => void handlePhotoFileChange(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold inline-flex items-center gap-1 transition"
                >
                  <Upload className="w-3 h-3" />
                  <span>{uploadingPhoto ? '...' : wsStrings.uploadPhotoBtn}</span>
                </button>
              </div>
              <input
                type="url"
                value={photoUrl.startsWith('data:') ? '' : photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/shop-photo.jpg (optional)"
                className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-mono"
              />
              {photoUrl &&
                (/^https:\/\/[^\s]+$/i.test(photoUrl.trim()) ||
                  /^data:image\/(png|jpeg|jpg|webp|heic|heif);base64,/i.test(photoUrl.trim())) && (
                <div className="relative h-24 rounded-xl overflow-hidden border border-slate-300 bg-slate-100">
                  <img
                    src={photoUrl.trim()}
                    alt="Workshop preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {saving
                  ? '...'
                  : isEdit
                  ? isHi
                    ? 'अपडेट सेव करें'
                    : 'Save Changes'
                  : isHi
                  ? 'वर्कशॉप रजिस्टर करें'
                  : 'Register Workshop'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
