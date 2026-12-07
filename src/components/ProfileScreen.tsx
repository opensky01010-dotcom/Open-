import React, { useState } from 'react';
import { Language, User, UserRole } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { ShieldCheck, Smartphone, Star, Award, MapPin, Camera, BookOpen, ExternalLink, Code, Heart, Droplet, FileText, CreditCard, Truck, GraduationCap, QrCode, Video, Navigation } from 'lucide-react';

interface ProfileScreenProps {
  currentUser: User;
  currentRole: UserRole;
  language: Language;
  onOpenFirebaseGuide: () => void;
  onOpenTerms: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  currentUser,
  currentRole,
  language,
  onOpenFirebaseGuide,
  onOpenTerms,
}) => {
  const t = TRANSLATIONS[language];
  const [available, setAvailable] = useState(currentUser.available);
  const [bloodGroup, setBloodGroup] = useState(currentUser.bloodGroup || 'O+');
  const [donorRegistered, setDonorRegistered] = useState(true);

  const [aadhaar, setAadhaar] = useState(currentUser.aadhaarNumber || 'XXXX-XXXX-4321');
  const [pan, setPan] = useState(currentUser.panNumber || 'ABCDE1234F');
  const [dl, setDl] = useState(currentUser.drivingLicense || 'DL-1420190012345');
  const [education, setEducation] = useState(currentUser.education || 'ITI Electrician & 12th Pass');

  const [locationAllowed, setLocationAllowed] = useState(true);
  const [videoKycDone, setVideoKycDone] = useState(false);
  const [showQrCard, setShowQrCard] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(currentUser.photos?.[0] || null);

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-6 text-white text-center relative">
          <div className="relative inline-block mx-auto">
            <div className="w-20 h-20 bg-white text-emerald-800 rounded-full mx-auto flex items-center justify-center font-black text-2xl shadow-lg border-4 border-emerald-600 overflow-hidden">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                currentUser.name.charAt(0)
              )}
            </div>
            <label className="absolute bottom-0 right-0 bg-emerald-900 text-white p-1.5 rounded-full cursor-pointer shadow hover:bg-black transition" title="Upload Photo">
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setProfilePhoto(URL.createObjectURL(e.target.files[0]));
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          <h2 className="text-lg font-bold mt-3 flex items-center justify-center gap-1.5">
            {currentUser.name}
            {videoKycDone ? (
              <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                ✓ Video KYC Verified
              </span>
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            )}
          </h2>
          <p className="text-xs text-emerald-100 uppercase tracking-wider font-semibold mt-0.5">
            Role: {currentRole} • {currentUser.phone}
          </p>

          {/* QR Code & ID Badge Trigger */}
          <button
            onClick={() => setShowQrCard(!showQrCard)}
            className="mt-4 px-4 py-1.5 bg-emerald-900/80 hover:bg-emerald-900 text-emerald-100 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shadow"
          >
            <QrCode className="w-4 h-4" /> {showQrCard ? 'Hide ID QR Card' : 'Show ID Card & QR Code'}
          </button>
        </div>

        {/* QR Card Modal Preview */}
        {showQrCard && (
          <div className="bg-slate-900 text-white p-6 m-4 rounded-2xl text-center space-y-3 border border-emerald-500 shadow-2xl">
            <div className="w-32 h-32 bg-white rounded-2xl mx-auto flex items-center justify-center p-2 shadow-inner">
              {/* Simulated QR Code matrix */}
              <div className="w-full h-full bg-slate-950 rounded-lg flex items-center justify-center text-emerald-400 font-mono text-xs font-bold tracking-widest text-center p-2 border-2 border-dashed border-emerald-500">
                [ LIVE JOB QR ]<br />ID: LJ-{currentUser.id.toUpperCase()}<br />AADHAAR: VERIFIED
              </div>
            </div>
            <h3 className="font-black text-base">{currentUser.name}</h3>
            <p className="text-xs text-emerald-300">ID: LJ-2026-8842 • Blood: {bloodGroup}</p>
            <p className="text-[10px] text-slate-400">Scan this QR code on site for instant attendance & verification.</p>
          </div>
        )}

        <div className="p-6 space-y-5">
          {/* Location Permission Allow Option */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-xl text-blue-700">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-blue-900 text-sm">
                  {language === 'hi' ? 'लाइव GPS लोकेशन अनुमति (Location Permission)' : 'Live GPS Location Access'}
                </h4>
                <p className="text-xs text-blue-700">
                  {locationAllowed ? 'Enabled for nearby job radar & distance matching' : 'Disabled'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setLocationAllowed(!locationAllowed)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                locationAllowed ? 'bg-blue-600 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {locationAllowed ? 'Allowed (अनुमति दी)' : 'Allow Location'}
            </button>
          </div>

          {/* Video KYC Verification Feature */}
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-xl text-purple-700">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-purple-900 text-sm">
                  {language === 'hi' ? 'वीडियो केवाईसी सत्यापन (Video KYC)' : 'Video KYC Verification'}
                </h4>
                <p className="text-xs text-purple-700">
                  {videoKycDone ? 'Completed & Blue Badge Active ✓' : 'Required for trusted employer & worker status'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setVideoKycDone(true)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                videoKycDone ? 'bg-emerald-600 text-white cursor-default' : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              {videoKycDone ? 'Verified ✓' : 'Start Video KYC'}
            </button>
          </div>

          {/* Blood Group & Emergency Donor System Card */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-rose-100 rounded-xl text-rose-600">
                  <Droplet className="w-5 h-5 fill-rose-600" />
                </div>
                <div>
                  <h4 className="font-bold text-rose-900 text-sm">
                    {language === 'hi' ? 'रक्त समूह और आपातकालीन डोनर सिस्टम' : 'Blood Group & Emergency Donor System'}
                  </h4>
                  <p className="text-xs text-rose-700">
                    {language === 'hi' ? 'आपातकाल में रक्त दान के लिए पंजीकृत' : 'Registered for emergency blood donation'}
                  </p>
                </div>
              </div>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="bg-rose-600 text-white font-black text-sm px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer shadow"
              >
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </div>

          {/* Aadhaar, PAN, DL, Education Verification Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {language === 'hi' ? 'दस्तावेज़ और आईडी नंबर (Aadhaar / PAN / DL / Education)' : 'Document & ID Verification'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><FileText className="w-3.5 h-3.5 text-blue-600" /> Aadhaar Card</span>
                <input
                  type="text"
                  value={aadhaar}
                  onChange={(e) => setAadhaar(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><CreditCard className="w-3.5 h-3.5 text-emerald-600" /> PAN Card</span>
                <input
                  type="text"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><Truck className="w-3.5 h-3.5 text-amber-600" /> Driving License</span>
                <input
                  type="text"
                  value={dl}
                  onChange={(e) => setDl(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 flex items-center gap-1 font-semibold"><GraduationCap className="w-3.5 h-3.5 text-purple-600" /> Education</span>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded border-none"
                />
              </div>
            </div>
          </div>

          {/* Status Toggles */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">
                {language === 'hi' ? 'कार्य उपलब्धता स्थिति' : 'Work Availability Status'}
              </h4>
              <p className="text-xs text-slate-500">
                {available ? 'Ready for immediate hiring & calls' : 'Currently busy on project'}
              </p>
            </div>
            <button
              onClick={() => setAvailable(!available)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                available ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {available ? 'Available (उपलब्ध)' : 'Busy (व्यस्त)'}
            </button>
          </div>

          {/* Android Kotlin & Firebase Guide Trigger */}
          <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-5 rounded-2xl shadow-lg space-y-3">
            <div className="flex items-center space-x-2 text-emerald-300">
              <Code className="w-5 h-5" />
              <h3 className="font-bold text-sm">
                {language === 'hi' ? 'एंड्रॉइड कोटलिन और फायरबेस गाइड' : 'Android Kotlin & Firebase Setup Guide'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {language === 'hi'
                ? 'इस वेब ऐप को एंड्रॉइड स्टूडियो में जेटपैक कंपोज, फायरबेस ऑथ और क्लाउड फायरस्टोर के साथ नेटिव एंड्रॉइड ऐप में बदलने के लिए गाइड देखें।'
                : 'Click below to view step-by-step instructions in Hindi & English for building this exact app in Android Studio with Jetpack Compose & Firebase.'}
            </p>
            <button
              onClick={onOpenFirebaseGuide}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow"
            >
              <BookOpen className="w-4 h-4" /> {t.connectFirebaseGuide} <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Terms & Conditions Trigger */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex justify-between items-center">
            <div>
              <h4 className="font-bold text-amber-900 text-sm">
                {language === 'hi' ? '📜 नियम और शर्तें (Terms & Legal Safety)' : '📜 Terms & Conditions & Safety'}
              </h4>
              <p className="text-xs text-amber-700">
                {language === 'hi' ? 'दुर्घटना, भुगतान और धोखाधड़ी के कानूनी नियम' : 'Accident liability, guaranteed pay & fraud penalties'}
              </p>
            </div>
            <button
              onClick={onOpenTerms}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow"
            >
              {language === 'hi' ? 'देखें' : 'View Terms'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
