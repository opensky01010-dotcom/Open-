import React, { useState } from 'react';
import { Language, Workshop } from '../types';
import { auth } from '../firebase';
import { X, Wrench, PlusCircle, CheckCircle, AlertCircle, Briefcase, Camera } from 'lucide-react';

interface AddWorkshopModalProps {
  language: Language;
  existingWorkshops?: Workshop[];
  onClose: () => void;
  onAdd: (workshop: Workshop) => void;
}

export const AddWorkshopModal: React.FC<AddWorkshopModalProps> = ({
  language,
  existingWorkshops = [],
  onClose,
  onAdd,
}) => {
  const isHi = language === 'hi';
  const currentUser = auth.currentUser;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('mechanic');
  const [ownerName, setOwnerName] = useState(currentUser?.displayName || '');
  const [phone, setPhone] = useState(currentUser?.phoneNumber || '+91 ');
  const [address, setAddress] = useState('');
  const [openTime, setOpenTime] = useState('9:00 AM - 8:00 PM');
  const [isOpen, setIsOpen] = useState(true);
  const [vacancies, setVacancies] = useState<number>(1);
  const [photoUrl, setPhotoUrl] = useState('');
  const [services, setServices] = useState('Repair, Maintenance, Servicing');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = name.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2) {
      setErrorMsg(isHi ? 'कृपया वर्कशॉप का सही नाम लिखें।' : 'Enter a valid workshop name.');
      return;
    }
    if (cleanAddress.length < 3) {
      setErrorMsg(isHi ? 'कृपया वर्कशॉप का पूरा पता लिखें।' : 'Enter complete workshop address.');
      return;
    }

    // Duplicate prevention check
    const isDuplicate = existingWorkshops.some(
      (w) =>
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

    const newWorkshop: Workshop = {
      id: `ws_${Date.now()}`,
      name: cleanName,
      nameHi: cleanName,
      category,
      ownerName: ownerName.trim() || 'Shop Owner',
      phone: phone.trim(),
      address: cleanAddress,
      lat: 28.61 + (Math.random() - 0.5) * 0.08,
      lng: 77.20 + (Math.random() - 0.5) * 0.08,
      distanceKm: Number((Math.random() * 4 + 0.5).toFixed(1)),
      rating: 4.8,
      openTime: openTime.trim(),
      isOpen,
      vacancies: Math.max(0, vacancies),
      photoUrl: photoUrl.trim() || undefined,
      ownerUid: currentUser?.uid,
      services: services
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      verified: true,
      status: 'active',
    };

    onAdd(newWorkshop);
    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <Wrench className="w-6 h-6 text-amber-300" />
            <div>
              <h3 className="font-bold text-base">
                {isHi ? '🛠️ वर्कशॉप / रिपेयर सेंटर पंजीकृत करें' : '🛠️ Register Workshop / Service Center'}
              </h3>
              <p className="text-xs text-emerald-100">
                {isHi
                  ? 'लाइव मैप, सर्च, ओपन/क्लोज स्थिति और जॉब रिक्तियां जोड़ें'
                  : 'Add to live map, search, open/closed status & job vacancies'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-slate-800">
              {isHi ? 'वर्कशॉप सफलतापूर्वक जोड़ दी गई!' : 'Workshop Added Successfully!'}
            </h4>
            <p className="text-xs text-slate-600">
              {isHi
                ? 'आपकी वर्कशॉप अब लाइव मैप, रिक्तियों की सूची व सर्च पर दिखाई दे रही है।'
                : 'Your workshop is now active on the live map and vacancies list.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'वर्कशॉप का नाम (Workshop Name)*' : 'Workshop Name*'}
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'श्रेणी (Category)' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none"
                >
                  <option value="mechanic">Vehicle / Auto Mechanic (ऑटो मैकेनिक)</option>
                  <option value="electrician">Electrician / Motor (इलेक्ट्रीशियन / मोटर)</option>
                  <option value="welder">Welder / Fabrication (वेल्डर / फैब्रिकेशन)</option>
                  <option value="carpenter">Carpenter / Wood (बढ़ई / वुडवर्क)</option>
                  <option value="plumber">Plumber / Sanitary (प्लंबर / सेनेटरी)</option>
                  <option value="tractor">Tractor & Agri Implements (कृषि उपकरण)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'संचालक का नाम (Owner Name)' : 'Owner Name'}
                </label>
                <input
                  type="text"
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
                  {isHi ? 'मोबाइल नंबर (Phone)' : 'Phone'}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'खुले रहने का समय (Timing)' : 'Timing'}
                </label>
                <input
                  type="text"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            </div>

            {/* Live Open/Closed Status & Vacant Positions */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'वर्तमान स्थिति (Live Status)' : 'Live Status'}
                </label>
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className={`w-full py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                    isOpen
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-rose-600 text-white shadow-sm'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  <span>{isOpen ? (isHi ? '🟢 अभी खुला है (Open)' : '🟢 Open Now') : isHi ? '🔴 बंद है (Closed)' : '🔴 Closed'}</span>
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{isHi ? 'रिक्त पद / नौकरियां' : 'Vacant Positions'}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={vacancies}
                  onChange={(e) => setVacancies(Number(e.target.value))}
                  placeholder="0"
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-center"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'पूरा पता (Address / Location)*' : 'Address / Location*'}
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. GT Road, Near Bus Stand, Aligarh"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'दी जाने वाली सेवाएं (अल्पविराम से अलग करें)' : 'Services Offered (Comma separated)'}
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
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-slate-500" />
                <span>{isHi ? 'वर्कशॉप फोटो URL (वैकल्पिक)' : 'Workshop Photo URL (Optional)'}</span>
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isHi ? 'वर्कशॉप रजिस्टर करें' : 'Register Workshop'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
