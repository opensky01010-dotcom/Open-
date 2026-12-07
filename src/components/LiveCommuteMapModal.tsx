import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { X, Navigation, MapPin, Phone, MessageSquare, Clock, ShieldCheck, Car, PhoneCall } from 'lucide-react';

interface LiveCommuteMapModalProps {
  workerName: string;
  profession: string;
  destination: string;
  language: Language;
  onClose: () => void;
}

export const LiveCommuteMapModal: React.FC<LiveCommuteMapModalProps> = ({
  workerName,
  profession,
  destination,
  language,
  onClose,
}) => {
  const [distanceMeters, setDistanceMeters] = useState(1250); // meters
  const [etaMinutes, setEtaMinutes] = useState(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setDistanceMeters(prev => {
        if (prev <= 150) return 150;
        return prev - 85;
      });
      setEtaMinutes(prev => (prev > 1 ? prev - 1 : 1));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col h-[520px] relative">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-4 flex justify-between items-center z-20">
          <div>
            <span className="bg-emerald-900 text-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
              🚗 Live Commute Tracking (Rapido / Uber Style)
            </span>
            <h3 className="font-bold text-sm mt-1">{workerName} ({profession}) is on the way!</h3>
          </div>
          <button onClick={onClose} className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-full text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulated Map Radar & Moving Pin */}
        <div className="flex-1 relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] bg-slate-200 overflow-hidden flex items-center justify-center">
          {/* Radar Circles */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <div className="w-48 h-48 rounded-full border-2 border-emerald-500 absolute animate-ping"></div>
            <div className="w-80 h-80 rounded-full border border-emerald-400 absolute"></div>
          </div>

          {/* Route Line */}
          <div className="absolute w-40 h-1 bg-emerald-600 rotate-45 rounded-full"></div>

          {/* Destination Pin */}
          <div className="absolute top-16 right-16 flex flex-col items-center">
            <div className="bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow">
              Job Site ({destination})
            </div>
            <MapPin className="w-6 h-6 text-red-600 fill-red-500 drop-shadow-md animate-bounce" />
          </div>

          {/* Moving Worker / Commuter Vehicle Pin */}
          <div className="absolute bottom-24 left-24 flex flex-col items-center transition-all duration-1000">
            <div className="bg-emerald-700 text-white text-[10px] px-2.5 py-1 rounded-full font-bold shadow-lg flex items-center gap-1">
              <Car className="w-3.5 h-3.5" /> {etaMinutes} mins ({distanceMeters}m away)
            </div>
            <div className="w-6 h-6 bg-emerald-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center text-white text-xs">
              👷
            </div>
          </div>
        </div>

        {/* Bottom Driver / Worker Card */}
        <div className="p-4 bg-white border-t border-slate-200 z-20 space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 font-bold rounded-full flex items-center justify-center text-lg">
                {workerName.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1">
                  {workerName} <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </h4>
                <p className="text-xs text-slate-500 capitalize">{profession} • ⭐ 4.9 (120 rides/jobs)</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-700 font-bold block">ETA: {etaMinutes} Mins</span>
              <span className="text-[10px] text-slate-400">{distanceMeters} meters away</span>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href="tel:+919876543210"
              className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shadow"
            >
              <PhoneCall className="w-4 h-4" /> Call Worker
            </a>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition"
            >
              Close Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
