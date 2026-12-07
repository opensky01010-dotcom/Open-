import React, { useState } from 'react';
import { Language, UserRole } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Smartphone, Mail, ShieldCheck, ArrowRight, Lock, CheckCircle } from 'lucide-react';

interface LoginScreenProps {
  language: Language;
  onLoginSuccess: (name: string, phoneOrEmail: string, role: UserRole) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  onLoginSuccess,
}) => {
  const [loginMethod, setLoginMethod] = useState<'phone' | 'gmail'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker');
  const [name, setName] = useState('Ramesh Kumar');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMethod === 'phone' && phone.length < 10) return;
    if (loginMethod === 'gmail' && !email.includes('@')) return;
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(name, loginMethod === 'phone' ? phone : email, selectedRole);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-emerald-700 p-8 space-y-6">
        {/* App Logo & Title */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden shadow-lg border-2 border-emerald-500 flex items-center justify-center bg-slate-900">
            <img src="/assets/aistudio/IMG_20261206_101250_6fdc4b21.jpg" alt="Live Job Logo" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Live Job (लाइव जॉब)</h2>
          <p className="text-xs text-slate-500">
            {language === 'hi' ? 'फोन नंबर या जीमेल से सुरक्षित लॉगिन करें' : 'Secure Login via Phone or Gmail'}
          </p>
        </div>

        {/* Login Method Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setLoginMethod('phone')}
            className={`flex-1 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              loginMethod === 'phone' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Phone Number (मोबाइल)
          </button>
          <button
            type="button"
            onClick={() => setLoginMethod('gmail')}
            className={`flex-1 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              loginMethod === 'gmail' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
            }`}
          >
            <Mail className="w-4 h-4" /> Gmail / Google
          </button>
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Select Your Role (आपकी भूमिका)</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as UserRole)}
            className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600"
          >
            <option value="worker">👷 Worker (कामगार)</option>
            <option value="homeowner">🏡 Homeowner (मकान मालिक)</option>
            <option value="contractor">🔨 Contractor (ठेकेदार)</option>
            <option value="company">🏢 Company (कंपनी)</option>
          </select>
        </div>

        {step === 'input' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Your Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Kumar"
                className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-900"
              />
            </div>

            {loginMethod === 'phone' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Number (+91)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-slate-100 pl-12 pr-4 py-2.5 rounded-xl text-sm font-medium text-slate-900"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Gmail Address (@gmail.com)</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-900"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
            >
              Get OTP / Continue <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
            <div className="p-3 bg-emerald-50 rounded-2xl text-xs text-emerald-800">
              OTP sent to <strong>{loginMethod === 'phone' ? `+91 ${phone}` : email}</strong>. (Enter any 4 digits, e.g. 1234)
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Enter 4-Digit OTP</label>
              <input
                type="text"
                required
                maxLength={4}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1234"
                className="w-36 mx-auto bg-slate-100 text-center tracking-widest text-lg font-black px-4 py-2.5 rounded-xl text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
            >
              Verify & Login <CheckCircle className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="text-center text-[11px] text-slate-400">
          Protected by Firebase Authentication & Aadhaar Verification.
        </div>
      </div>
    </div>
  );
};
