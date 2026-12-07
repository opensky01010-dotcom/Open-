import React, { useState } from 'react';
import { Language } from '../types';
import { X, HeartPulse, Camera, PhoneCall, CheckCircle, AlertTriangle, Truck } from 'lucide-react';

interface AnimalEmergencyModalProps {
  language: Language;
  onClose: () => void;
}

export const AnimalEmergencyModal: React.FC<AnimalEmergencyModalProps> = ({
  language,
  onClose,
}) => {
  const [animalType, setAnimalType] = useState('Cow / Bull (गाय / बैल)');
  const [condition, setCondition] = useState('');
  const [location, setLocation] = useState('Connaught Place, New Delhi (GPS Live)');
  const [phone, setPhone] = useState('+91 9876543210');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-rose-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-rose-700 text-white p-5 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 rounded-2xl animate-pulse">
              <HeartPulse className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-black text-base">
                {language === 'hi' ? '🐾 घायल जानवर के लिए एम्बुलेंस / डॉक्टर SOS' : '🐾 Injured Animal Ambulance & Vet SOS'}
              </h3>
              <p className="text-xs text-rose-100">
                {language === 'hi' ? 'पशु चिकित्सक या पशु एम्बुलेंस को तुरंत बुलाएं' : 'Call vet or animal rescue ambulance instantly'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-rose-800 hover:bg-rose-900 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-300 p-6 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full mx-auto flex items-center justify-center text-3xl shadow-lg animate-bounce">
                ✓
              </div>
              <h4 className="font-bold text-emerald-900 text-lg">
                {language === 'hi' ? 'पशु एम्बुलेंस और डॉक्टर को सूचना भेज दी गई है!' : 'Animal Rescue Ambulance Dispatched!'}
              </h4>
              <p className="text-xs text-slate-600">
                {language === 'hi'
                  ? 'आपके द्वारा दी गई जीपीएस लोकेशन और फोटो पर पशु चिकित्सा टीम रवाना हो चुकी है।'
                  : 'The veterinary rescue team has been dispatched to your GPS location with the photo.'}
              </p>
              <div className="flex gap-2 pt-2">
                <a
                  href="tel:1962"
                  className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" /> Call Animal Helpline (1962)
                </a>
                <button
                  onClick={onClose}
                  className="px-5 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'जानवर का प्रकार (Animal Type)' : 'Animal Type'}
                </label>
                <select
                  value={animalType}
                  onChange={(e) => setAnimalType(e.target.value)}
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                >
                  <option value="Cow / Bull">🐄 Cow / Bull (गाय / बैल)</option>
                  <option value="Dog / Puppy">🐕 Dog / Puppy (कुत्ता / पिल्ला)</option>
                  <option value="Horse / Donkey">🐴 Horse / Donkey (घोड़ा / गधा)</option>
                  <option value="Bird / Pigeon">🕊️ Bird / Pigeon (पक्षी / कबूतर)</option>
                  <option value="Other Animal">🐾 Other Animal (अन्य जानवर)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'चोट या स्वास्थ्य की स्थिति (Condition)' : 'Injury / Health Condition'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder={language === 'hi' ? 'जैसे: पैर में चोट है, खून बह रहा है...' : 'e.g. Leg fracture, bleeding heavily...'}
                  className="w-full bg-slate-100 p-3 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'तस्वीर अपलोड करें (Upload Photo)' : 'Upload Animal Photo'}
                </label>
                <div className="flex items-center space-x-3">
                  <label className="flex-1 border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition flex flex-col items-center justify-center">
                    <Camera className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-slate-600">
                      {photoPreview ? 'Photo Selected ✓' : (language === 'hi' ? 'फोटो खींचें या अपलोड करें' : 'Take or Upload Photo')}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setPhotoPreview(URL.createObjectURL(e.target.files[0]));
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  {photoPreview && (
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-300 flex-shrink-0">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">GPS Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-100 px-3 py-2 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Your Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-100 px-3 py-2 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2"
              >
                <Truck className="w-5 h-5 animate-bounce" /> {language === 'hi' ? '🚑 पशु एम्बुलेंस और डॉक्टर को कॉल / अलर्ट भेजें' : '🚑 Dispatch Animal Ambulance & Vet'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
