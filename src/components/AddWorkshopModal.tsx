import React, { useState } from 'react';
import { Language, Workshop } from '../types';
import { X, Wrench, PlusCircle, CheckCircle } from 'lucide-react';

interface AddWorkshopModalProps {
  language: Language;
  onClose: () => void;
  onAdd: (workshop: Workshop) => void;
}

export const AddWorkshopModal: React.FC<AddWorkshopModalProps> = ({ language, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('electrician');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [address, setAddress] = useState('');
  const [openTime, setOpenTime] = useState('9:00 AM - 8:00 PM');
  const [services, setServices] = useState('Repair, Maintenance, Installation');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;

    const newWorkshop: Workshop = {
      id: `ws_${Date.now()}`,
      name,
      nameHi: name,
      category,
      ownerName: ownerName || 'Shop Owner',
      phone,
      address,
      lat: 28.61 + Math.random() * 0.05,
      lng: 77.20 + Math.random() * 0.05,
      distanceKm: Number((Math.random() * 3 + 0.5).toFixed(1)),
      rating: 4.8,
      openTime,
      services: services.split(',').map(s => s.trim()),
      verified: true,
    };

    onAdd(newWorkshop);
    setSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Wrench className="w-6 h-6 text-amber-300" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? '🛠️ वर्कशॉप / रिपेयर सेंटर जोड़ें' : '🛠️ Add Workshop / Service Center'}</h3>
              <p className="text-xs text-emerald-100">{language === 'hi' ? 'मैप और सर्च पर अपनी वर्कशॉप रजिस्टर करें' : 'Register your workshop on map & search'}</p>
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
              {language === 'hi' ? 'वर्कशॉप सफलतापूर्वक जोड़ दी गई!' : 'Workshop Added Successfully!'}
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'hi' ? 'आपकी वर्कशॉप अब लाइव मैप और सर्च पर दिखाई दे रही है।' : 'Your workshop is now visible on the live map and search.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'वर्कशॉप का नाम (Workshop Name)*' : 'Workshop Name*'}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Verma Auto & Motor Repair"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'श्रेणी (Category)' : 'Category'}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none"
                >
                  <option value="electrician">Electrician / Motor</option>
                  <option value="carpenter">Carpenter / Wood</option>
                  <option value="plumber">Plumber / Sanitary</option>
                  <option value="mechanic">Vehicle / Auto Mechanic</option>
                  <option value="welder">Welder / Fabrication</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'संचालक (Owner Name)' : 'Owner Name'}</label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Ramesh Verma"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'मोबाइल नंबर (Phone)' : 'Phone'}</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'खुले रहने का समय (Timing)' : 'Timing'}</label>
                <input
                  type="text"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'पूरा पता (Address / Location)*' : 'Address / Location*'}</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Sector 62, Noida"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">{language === 'hi' ? 'दी जाने वाली सेवाएं (Comma separated)' : 'Services Offered'}</label>
              <input
                type="text"
                value={services}
                onChange={(e) => setServices(e.target.value)}
                placeholder="Motor winding, Wiring, Inverter repair"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{language === 'hi' ? 'वर्कशॉप रजिस्टर करें' : 'Register Workshop'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
