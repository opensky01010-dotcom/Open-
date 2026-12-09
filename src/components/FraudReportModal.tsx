import React, { useState, useEffect } from 'react';
import { auth, googleProvider, signInWithPopup, type FirebaseAuthUser } from '../firebase';
import {
  FraudReportRecord,
  FraudReportType,
  Job,
  Language,
  User,
  UserRole,
} from '../types';
import { getVerificationStrings } from '../data/verificationTranslations';
import { fetchMyFraudReports, submitFraudReport } from '../services/verificationService';
import {
  X,
  ShieldAlert,
  Send,
  FileWarning,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';

interface FraudReportModalProps {
  language: Language;
  currentRole: UserRole;
  reporterName: string;
  initialType?: FraudReportType;
  initialJob?: Job | null;
  initialWorker?: User | null;
  onClose: () => void;
  onReportSubmitted?: (reportId: string, reportType: FraudReportType) => void;
}

export const FraudReportModal: React.FC<FraudReportModalProps> = ({
  language,
  currentRole,
  reporterName,
  initialType = 'fake_job',
  initialJob = null,
  initialWorker = null,
  onClose,
  onReportSubmitted,
}) => {
  const v = getVerificationStrings(language);
  const isHi = language === 'hi';

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [activeTab, setActiveTab] = useState<'submit' | 'status'>('submit');
  const [reportType, setReportType] = useState<FraudReportType>(
    initialWorker ? 'fake_profile' : initialType
  );
  const [targetId, setTargetId] = useState<string>(
    initialJob?.id || initialWorker?.id || 'manual_target'
  );
  const [targetName, setTargetName] = useState<string>(
    initialJob
      ? `${initialJob.title} (${initialJob.employerName})`
      : initialWorker?.name || ''
  );
  const [reasonCategory, setReasonCategory] = useState<string>('Fake salary / misleading terms');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [myReports, setMyReports] = useState<FraudReportRecord[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => setAuthUser(user));
    return unsub;
  }, []);

  const loadReports = async (uid: string) => {
    setLoadingReports(true);
    try {
      const list = await fetchMyFraudReports(uid);
      setMyReports(list);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to fetch reports.',
      });
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    if (authUser?.uid) {
      void loadReports(authUser.uid);
    }
  }, [authUser?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!authUser) {
      setFeedback({ type: 'err', text: v.signInRequiredMsg });
      return;
    }
    if (targetName.trim().length < 2 || description.trim().length < 5) {
      setFeedback({
        type: 'err',
        text: isHi
          ? 'लक्ष्य का नाम और कम से कम 5 अक्षरों का विवरण लिखें।'
          : 'Provide target name and at least 5 characters of details.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitFraudReport({
        reporterId: authUser.uid,
        reporterName: reporterName || authUser.displayName || 'LiveJob User',
        reporterRole: currentRole,
        reportType,
        targetId: targetId || `target_${Date.now()}`,
        targetName,
        reasonCategory,
        description,
      });
      setDescription('');
      await loadReports(authUser.uid);
      setActiveTab('status');
      onReportSubmitted?.(id, reportType);
      setFeedback({
        type: 'ok',
        text: isHi
          ? `✅ रिपोर्ट दर्ज हो गई (ID: ${id})। Admin जांच के बाद बिना पूर्व जांच के किसी पर गलत कार्रवाई नहीं होगी — आप यहाँ स्टेटस देख सकते हैं।`
          : `✅ Fraud report submitted (ID: ${id}). Admin will investigate before taking action.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to submit fraud report.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-rose-300 flex flex-col">
        <div className="bg-gradient-to-r from-rose-800 to-slate-900 text-white p-5 sticky top-0 z-10 flex justify-between items-start gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-300" />
              {isHi ? 'धोखाधड़ी सुरक्षा व रिपोर्ट केंद्र' : 'Fraud Protection & Report Center'}
            </h2>
            <p className="text-xs text-rose-100 mt-0.5">
              {isHi
                ? 'नकली नौकरी, नकली प्रोफाइल या धोखाधड़ी शिकायत की Admin जांच कराएं'
                : 'Report fake jobs, fake profiles, or fraud with Admin investigation tracking'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Sub Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-2xl font-bold gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('submit')}
              className={`flex-1 py-2 rounded-xl transition ${
                activeTab === 'submit' ? 'bg-rose-700 text-white shadow' : 'text-slate-700'
              }`}
            >
              ⚠️ {isHi ? 'नई रिपोर्ट दर्ज करें' : 'Submit Fraud Report'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('status')}
              className={`flex-1 py-2 rounded-xl transition ${
                activeTab === 'status' ? 'bg-slate-900 text-white shadow' : 'text-slate-700'
              }`}
            >
              📋 {v.complaintStatusTitle} ({myReports.length})
            </button>
          </div>

          {!authUser && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 space-y-2">
              <p className="font-bold text-amber-950">{v.signInRequiredMsg}</p>
              <button
                type="button"
                onClick={() => void signInWithPopup(auth, googleProvider)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
              >
                🔐 {v.googleSignInBtn}
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-xl font-semibold border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {activeTab === 'submit' ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'रिपोर्ट का प्रकार *' : 'Report Category *'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReportType('fake_job')}
                    className={`py-2 px-2 rounded-xl font-bold border text-[11px] ${
                      reportType === 'fake_job'
                        ? 'bg-rose-700 text-white border-rose-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {v.reportFakeJobBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportType('fake_profile')}
                    className={`py-2 px-2 rounded-xl font-bold border text-[11px] ${
                      reportType === 'fake_profile'
                        ? 'bg-rose-700 text-white border-rose-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {v.reportFakeProfileBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportType('fraud_complaint')}
                    className={`py-2 px-2 rounded-xl font-bold border text-[11px] ${
                      reportType === 'fraud_complaint'
                        ? 'bg-rose-700 text-white border-rose-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {v.fileFraudComplaintBtn}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'संदिग्ध नौकरी / प्रोफाइल का नाम *' : 'Target Job / Profile Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={targetName}
                  onChange={(e) => {
                    setTargetName(e.target.value);
                    if (!initialJob && !initialWorker) {
                      setTargetId(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '_')
                          .slice(0, 40) || 'manual_target'
                      );
                    }
                  }}
                  placeholder={isHi ? 'जैसे: फर्जी एजेंट / कंपनी का नाम' : 'e.g. Fake job title or user'}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'मुख्य कारण *' : 'Fraud Reason *'}
                </label>
                <select
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold"
                >
                  <option value="Asking upfront money / fee">
                    {isHi ? 'नौकरी के बदले पैसे की मांग (Illegal Fee)' : 'Asking upfront money / fee'}
                  </option>
                  <option value="Fake identity or impersonation">
                    {isHi ? 'नकली पहचान या गलत दस्तावेज़' : 'Fake identity or impersonation'}
                  </option>
                  <option value="Fake salary / misleading terms">
                    {isHi ? 'झूठी मजदूरी या गलत शर्तें' : 'Fake salary / misleading terms'}
                  </option>
                  <option value="Unpaid wages / fraud">
                    {isHi ? 'मजदूरी भुगतान में धोखाधड़ी' : 'Unpaid wages / payment fraud'}
                  </option>
                  <option value="Harassment or unsafe workplace">
                    {isHi ? 'दुर्व्यवहार या असुरक्षित कार्यस्थल' : 'Harassment or unsafe site'}
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isHi ? 'पूरा विवरण लिखें *' : 'Incident Description *'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isHi
                      ? 'तारीख, घटना और सबूत का संक्षिप्त विवरण लिखें ताकि Admin जांच कर सके...'
                      : 'Describe what happened for Admin investigation...'
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !authUser}
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? '...' : isHi ? 'सुरक्षित रिपोर्ट दर्ज करें' : 'Submit Fraud Report'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700">{v.complaintStatusTitle}</span>
                {authUser && (
                  <button
                    type="button"
                    onClick={() => void loadReports(authUser.uid)}
                    className="text-emerald-700 font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingReports ? 'animate-spin' : ''}`} />
                    {isHi ? 'रीफ्रेश' : 'Refresh'}
                  </button>
                )}
              </div>

              {myReports.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-slate-500">
                  <FileWarning className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  {isHi ? 'अभी तक आपकी कोई धोखाधड़ी रिपोर्ट दर्ज नहीं है।' : 'No fraud reports submitted yet.'}
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {myReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1.5"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="font-black text-slate-900">{rep.targetName}</span>
                          <span className="block text-[10px] text-slate-500 uppercase font-bold">
                            {rep.reportType} • {rep.reasonCategory}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                            rep.status === 'action_taken'
                              ? 'bg-emerald-700 text-white'
                              : rep.status === 'dismissed'
                              ? 'bg-slate-300 text-slate-800'
                              : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          {rep.status === 'action_taken' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {rep.status}
                        </span>
                      </div>
                      <p className="text-slate-700">{rep.description}</p>
                      <div className="text-[11px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                        <strong>{isHi ? 'Admin कार्रवाई:' : 'Admin Action:'}</strong>{' '}
                        {rep.actionTaken}{' '}
                        {rep.adminResolutionNote ? `• ${rep.adminResolutionNote}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
