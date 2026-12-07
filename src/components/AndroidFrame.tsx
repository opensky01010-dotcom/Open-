import React from 'react';
import { Smartphone } from 'lucide-react';

interface AndroidFrameProps {
  children: React.ReactNode;
  enabled: boolean;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({ children, enabled }) => {
  if (!enabled) {
    return <div className="min-h-screen bg-slate-100">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 flex items-center justify-center">
      <div className="w-[412px] h-[840px] bg-black rounded-[48px] p-3 shadow-2xl border-4 border-slate-700 relative flex flex-col overflow-hidden">
        {/* Speaker & Camera Notch */}
        <div className="absolute top-4 left-1/2 -transform -translate-x-1/2 w-32 h-5 bg-black rounded-full z-50 flex items-center justify-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-slate-900"></div>
          <div className="w-12 h-1.5 bg-slate-800 rounded-full"></div>
        </div>

        {/* Screen Container */}
        <div className="w-full h-full bg-slate-100 rounded-[38px] overflow-y-auto relative flex flex-col pt-6">
          {children}
        </div>
      </div>
    </div>
  );
};
