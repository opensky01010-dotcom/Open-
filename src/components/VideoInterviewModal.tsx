import React, { useState } from 'react';
import { Language } from '../types';
import { X, Video, Mic, MicOff, VideoOff, PhoneOff, CheckCircle } from 'lucide-react';

interface VideoInterviewModalProps {
  jobTitle: string;
  language: Language;
  onClose: () => void;
}

export const VideoInterviewModal: React.FC<VideoInterviewModalProps> = ({
  jobTitle,
  language,
  onClose,
}) => {
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [hiredStatus, setHiredStatus] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl max-w-xl w-full h-[550px] flex flex-col shadow-2xl overflow-hidden border border-slate-700 relative">
        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center text-white bg-slate-800/80 backdrop-blur px-4 py-2.5 rounded-2xl">
          <div>
            <h4 className="font-bold text-sm">Live Video Interview</h4>
            <p className="text-[11px] text-emerald-400">{jobTitle}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Stage */}
        <div className="flex-1 relative flex items-center justify-center bg-slate-950">
          {videoOn ? (
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-24 h-24 rounded-full bg-emerald-600/30 border-2 border-emerald-500 mx-auto flex items-center justify-center text-3xl font-bold text-white shadow-2xl animate-pulse">
                  👤
                </div>
                <p className="text-white font-semibold text-sm">Employer Interviewer Connected (HD)</p>
                {hiredStatus && (
                  <div className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-lg animate-bounce">
                    <CheckCircle className="w-4 h-4" /> Congratulations! Selected for Joining 🎉
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-sm">Camera Off</div>
          )}

          {/* Self view preview inset */}
          <div className="absolute bottom-4 right-4 w-28 h-36 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center shadow-lg">
            <span className="text-xs text-slate-400">You (HD)</span>
          </div>
        </div>

        {/* Controls */}
        <div className="p-4 bg-slate-900 flex justify-center items-center gap-4 z-20">
          <button
            onClick={() => setMicOn(!micOn)}
            className={`p-4 rounded-full text-white transition ${micOn ? 'bg-slate-700 hover:bg-slate-600' : 'bg-red-600'}`}
          >
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setVideoOn(!videoOn)}
            className={`p-4 rounded-full text-white transition ${videoOn ? 'bg-slate-700 hover:bg-slate-600' : 'bg-red-600'}`}
          >
            {videoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setHiredStatus(true)}
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold text-xs shadow-lg transition"
          >
            Offer Hiring
          </button>
          <button
            onClick={onClose}
            className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full transition shadow-lg"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
