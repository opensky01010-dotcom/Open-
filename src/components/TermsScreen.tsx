import React, { useState, useEffect } from 'react';
import { ConsentRecord, Language, TermsRuleCategory, TermsVersion } from '../types';
import { getTranslations } from '../data/translations';
import { LANGUAGE_REGISTRY, isRtlLanguage } from '../data/languages';
import {
  getCategoryLabel,
  getLocalizedRuleText,
  getTermsUiStrings,
  INITIAL_TERMS_VERSIONS,
} from '../data/termsData';
import { getFarmerTermsStrings } from '../data/farmerTermsData';
import { downloadTermsAsPdf } from '../utils/exportTermsPdf';
import {
  ShieldAlert,
  Scale,
  CheckCircle,
  Users,
  Briefcase,
  ShieldCheck,
  X,
  Download,
  Printer,
  History,
  Globe,
  FileText,
  AlertTriangle,
  Sprout,
  Tractor,
  Handshake,
} from 'lucide-react';

export type TermsSectionFilter =
  | 'all'
  | 'farmer_worker'
  | 'farmer_employer'
  | 'common_agri'
  | 'core';

interface TermsScreenProps {
  language: Language;
  accepted?: boolean;
  termsVersions?: TermsVersion[];
  latestConsent?: ConsentRecord | null;
  initialSection?: TermsSectionFilter;
  onAccept?: (acceptedVersion: string) => void;
  onClose?: () => void;
}

export const TermsScreen: React.FC<TermsScreenProps> = ({
  language,
  accepted = false,
  termsVersions = INITIAL_TERMS_VERSIONS,
  latestConsent = null,
  initialSection = 'all',
  onAccept,
  onClose,
}) => {
  const latestVersionObj = termsVersions[0] || INITIAL_TERMS_VERSIONS[0];
  const [viewLang, setViewLang] = useState<Language>(language);
  const [activeSubTab, setActiveSubTab] = useState<'rules' | 'history'>('rules');
  const [sectionFilter, setSectionFilter] = useState<TermsSectionFilter>(initialSection);
  const [selectedVersionStr, setSelectedVersionStr] = useState<string>(latestVersionObj.version);
  const [agreed, setAgreed] = useState<boolean>(
    Boolean(accepted && latestConsent?.acceptedVersion === latestVersionObj.version)
  );
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  useEffect(() => {
    setViewLang(language);
  }, [language]);

  useEffect(() => {
    setSectionFilter(initialSection);
    setActiveSubTab('rules');
  }, [initialSection]);

  const t = getTranslations(viewLang);
  const ui = getTermsUiStrings(viewLang);
  const farmerUi = getFarmerTermsStrings(viewLang);
  const rtl = isRtlLanguage(viewLang);

  const displayedVersion =
    termsVersions.find((v) => v.version === selectedVersionStr) || latestVersionObj;
  const isArchivedView = displayedVersion.version !== latestVersionObj.version;

  const isLatestAccepted = Boolean(
    accepted &&
      (!latestConsent || latestConsent.acceptedVersion === latestVersionObj.version)
  );
  const needsReaccept = Boolean(
    accepted &&
      latestConsent &&
      latestConsent.acceptedVersion !== latestVersionObj.version
  );

  const activeRules = displayedVersion.rules.filter((r) => r.active !== false);
  const allCategories: TermsRuleCategory[] = [
    'worker',
    'employer',
    'platform',
    'farmer_worker',
    'farmer_employer',
    'common_agri',
    'legal',
  ];
  const visibleCategories: TermsRuleCategory[] =
    sectionFilter === 'all'
      ? allCategories
      : sectionFilter === 'core'
      ? ['worker', 'employer', 'platform', 'legal']
      : [sectionFilter];

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    setPdfNotice(null);
    try {
      const consentTag = latestConsent
        ? `${ui.consentRecordedLabel} v${latestConsent.acceptedVersion})`
        : undefined;
      const savedName = await downloadTermsAsPdf(displayedVersion, viewLang, consentTag);
      setPdfNotice(`✅ PDF saved: ${savedName}`);
    } catch {
      setPdfNotice('⚠️ PDF generation error — please try Print -> Save as PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrint = () => {
    if (activeSubTab !== 'rules') {
      setActiveSubTab('rules');
      setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const getCategoryCardClasses = (cat: TermsRuleCategory) => {
    switch (cat) {
      case 'worker':
        return {
          wrap: 'bg-emerald-50 border-emerald-200 text-emerald-950',
          title: 'text-emerald-950',
          icon: <Users className="w-4 h-4 text-emerald-700" />,
        };
      case 'employer':
        return {
          wrap: 'bg-blue-50 border-blue-200 text-blue-950',
          title: 'text-blue-950',
          icon: <Briefcase className="w-4 h-4 text-blue-700" />,
        };
      case 'platform':
        return {
          wrap: 'bg-amber-50 border-amber-200 text-amber-950',
          title: 'text-amber-950',
          icon: <ShieldCheck className="w-4 h-4 text-amber-700" />,
        };
      case 'farmer_worker':
        return {
          wrap: 'bg-lime-50 border-lime-300 text-lime-950',
          title: 'text-lime-950',
          icon: <Sprout className="w-4 h-4 text-lime-700" />,
        };
      case 'farmer_employer':
        return {
          wrap: 'bg-teal-50 border-teal-300 text-teal-950',
          title: 'text-teal-950',
          icon: <Tractor className="w-4 h-4 text-teal-700" />,
        };
      case 'common_agri':
        return {
          wrap: 'bg-cyan-50 border-cyan-300 text-cyan-950',
          title: 'text-cyan-950',
          icon: <Handshake className="w-4 h-4 text-cyan-700" />,
        };
      default:
        return {
          wrap: 'bg-purple-50 border-purple-200 text-purple-950',
          title: 'text-purple-950',
          icon: <FileText className="w-4 h-4 text-purple-700" />,
        };
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.termsTitle}
    >
      <div
        id="terms-print-document"
        className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl border border-slate-200 p-4 sm:p-6 space-y-4 relative my-auto max-h-[94vh] flex flex-col"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="no-print absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-2 border-b border-slate-100 pb-3 pr-8">
          <div className="w-11 h-11 bg-emerald-100 text-emerald-700 rounded-2xl mx-auto flex items-center justify-center shadow-inner no-print">
            <Scale className="w-6 h-6" />
          </div>
          <h2 className="text-base sm:text-xl font-black text-slate-900">
            📜 {t.termsTitle}
          </h2>
          <p className="text-xs text-slate-500">{ui.modalSubtitle}</p>

          {/* Version + Effective Date Metadata */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
            <span className="bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
              {ui.versionLabel}: v{displayedVersion.version}
            </span>
            <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
              {ui.effectiveDateLabel}: {displayedVersion.effectiveDate}
            </span>
            {isLatestAccepted && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-300 text-emerald-800 px-2.5 py-0.5 rounded-full">
                <CheckCircle className="w-3 h-3 text-emerald-600" />
                {latestConsent
                  ? `${ui.consentRecordedLabel} v${latestConsent.acceptedVersion})`
                  : t.termsAccepted}
              </span>
            )}
            {needsReaccept && (
              <span className="inline-flex items-center gap-1 bg-amber-100 border border-amber-300 text-amber-900 px-2.5 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3 text-amber-700" />
                {ui.reacceptRequiredLabel}
              </span>
            )}
          </div>
        </div>

        {/* Multilingual Switcher + PDF Download & Print Toolbar */}
        <div className="no-print bg-slate-50 border border-slate-200 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Globe className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span className="text-[11px] font-bold text-slate-700">
              {ui.languageSwitchLabel}
            </span>
            <select
              aria-label={ui.languageSwitchLabel}
              value={viewLang}
              onChange={(e) => setViewLang(e.target.value as Language)}
              className="bg-white border border-slate-300 text-slate-900 text-xs font-bold px-2.5 py-1.5 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600 max-w-[200px]"
            >
              {LANGUAGE_REGISTRY.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nativeName} ({lang.englishName})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingPdf ? '...' : ui.downloadPdfBtn}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{ui.printBtn}</span>
            </button>
          </div>
        </div>

        {pdfNotice && (
          <div className="no-print text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-center">
            {pdfNotice}
          </div>
        )}

        {/* Sub-Tabs: Active Rules vs Version & Change History */}
        <div className="no-print flex bg-slate-100 p-1 rounded-2xl text-xs font-bold gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('rules')}
            className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeSubTab === 'rules'
                ? 'bg-emerald-700 text-white shadow'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {ui.rulesTabLabel} (v{displayedVersion.version})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('history')}
            className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeSubTab === 'history'
                ? 'bg-emerald-700 text-white shadow'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>
              {ui.historyTabLabel} ({termsVersions.length})
            </span>
          </button>
        </div>

        {/* Scrollable Content Area */}
        {activeSubTab === 'rules' ? (
          <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed overflow-y-auto pr-1 flex-1 print:overflow-visible">
            {isArchivedView && (
              <div className="bg-amber-100 border border-amber-300 text-amber-950 p-3 rounded-2xl text-xs flex flex-wrap items-center justify-between gap-2">
                <span>
                  🕰️ {ui.viewingArchivedNotice} <strong>v{displayedVersion.version}</strong> (
                  {displayedVersion.updatedAt})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedVersionStr(latestVersionObj.version)}
                  className="px-3 py-1 bg-amber-800 text-white rounded-lg font-bold text-[11px]"
                >
                  {ui.backToLatest}
                </button>
              </div>
            )}

            {/* Section Filter Buttons for Easy Navigation */}
            <div className="no-print flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-[11px] font-bold">
              {(
                [
                  { id: 'all', label: `📜 ${farmerUi.allSectionsTab}` },
                  { id: 'farmer_worker', label: `🌱 ${farmerUi.farmerWorkerTab}` },
                  { id: 'farmer_employer', label: `🚜 ${farmerUi.farmerEmployerTab}` },
                  { id: 'common_agri', label: `🤝 ${farmerUi.commonAgriTab}` },
                  { id: 'core', label: `⚖️ ${farmerUi.coreTermsTab}` },
                ] as { id: TermsSectionFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionFilter(tab.id)}
                  className={`px-2.5 py-1.5 rounded-xl transition ${
                    sectionFilter === tab.id
                      ? 'bg-emerald-700 text-white shadow'
                      : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Clear Summary Grid of Key Conditions (Wages, Payment, Hours, Water, Safety, Accidents) */}
            {sectionFilter !== 'core' && (
              <div className="bg-gradient-to-br from-emerald-50 via-lime-50 to-teal-50 border border-emerald-200 p-3.5 rounded-2xl space-y-2.5">
                <h4 className="font-black text-emerald-950 text-xs sm:text-sm flex items-center gap-1.5">
                  🌾 {farmerUi.keyConditionsTitle}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                  {[
                    { icon: '💰', label: farmerUi.keyWageLabel, desc: farmerUi.keyWageDesc },
                    { icon: '⏱️', label: farmerUi.keyPayLabel, desc: farmerUi.keyPayDesc },
                    { icon: '🕒', label: farmerUi.keyHoursLabel, desc: farmerUi.keyHoursDesc },
                    { icon: '💧', label: farmerUi.keyWaterLabel, desc: farmerUi.keyWaterDesc },
                    { icon: '🧤', label: farmerUi.keySafetyLabel, desc: farmerUi.keySafetyDesc },
                    { icon: '🚑', label: farmerUi.keyAccidentLabel, desc: farmerUi.keyAccidentDesc },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="bg-white/90 border border-emerald-200 rounded-xl p-2.5 space-y-0.5 shadow-xs"
                    >
                      <div className="font-black text-emerald-900">
                        {item.icon} {item.label}
                      </div>
                      <p className="text-slate-700 leading-snug">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Marketplace Role Notice */}
            <div className="bg-indigo-50 border border-indigo-200 p-3.5 rounded-2xl text-xs text-indigo-950">
              <strong>⚖️ {ui.marketplaceTitle}</strong> {ui.marketplaceText}
            </div>

            {/* Dynamic Categorized Rules */}
            {visibleCategories.map((cat) => {
              const catRules = activeRules.filter((r) => r.category === cat);
              if (catRules.length === 0) return null;
              const style = getCategoryCardClasses(cat);
              return (
                <div
                  key={cat}
                  className={`${style.wrap} border p-4 rounded-2xl space-y-2`}
                >
                  <h4 className={`font-black ${style.title} text-sm flex items-center gap-1.5`}>
                    {style.icon}
                    <span>{getCategoryLabel(cat, ui, viewLang)}</span>
                  </h4>
                  <ol className="text-xs space-y-2 list-none pl-0">
                    {catRules.map((rule) => {
                      const loc = getLocalizedRuleText(rule, viewLang);
                      return (
                        <li key={rule.id} className="leading-relaxed">
                          <span className="font-black mr-1">{rule.number}.</span>
                          <strong>{loc.title}:</strong> {loc.description}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}

            {/* Section 4: Legal Basis (4 Labour Codes) + Advisory */}
            <div className="bg-slate-900 text-slate-100 border border-slate-700 p-4 rounded-2xl text-[11px] space-y-1.5 leading-relaxed">
              <p className="font-bold text-emerald-300">🏛️ {ui.legalBasisTitle}</p>
              <p>{ui.legalBasisBody}</p>
              <p className="text-slate-300">⚖️ {ui.lawyerNote}</p>
              <p className="text-emerald-200 font-semibold pt-1">
                🛡️ {ui.noFalseClaimBadge}
              </p>
            </div>
          </div>
        ) : (
          /* Version & Change History View */
          <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-xs">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
              <History className="w-4 h-4 text-emerald-700" />
              {ui.historyTitle}
            </h3>
            {termsVersions.map((ver, idx) => {
              const isLatest = idx === 0;
              return (
                <div
                  key={ver.version}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isLatest
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-slate-900 text-white px-2.5 py-0.5 rounded-full font-black">
                        v{ver.version}
                      </span>
                      {isLatest && (
                        <span className="bg-emerald-700 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                          Active / Latest
                        </span>
                      )}
                      <span className="text-slate-600 font-semibold">
                        📅 {ver.effectiveDate} ({ver.updatedAt})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVersionStr(ver.version);
                        setActiveSubTab('rules');
                      }}
                      className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold transition"
                    >
                      {ui.viewThisVersion}
                    </button>
                  </div>
                  <p className="text-slate-700">
                    <strong>{ui.updatedByLabel}:</strong> {ver.updatedBy}
                  </p>
                  <p className="text-slate-800 bg-white/80 p-2.5 rounded-xl border border-slate-200">
                    <strong>{ui.changesLabel}</strong>{' '}
                    {viewLang === 'hi' ? ver.changeSummaryHi || ver.changeSummary : ver.changeSummary}
                  </p>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    Total Active Rules: {ver.rules.filter((r) => r.active !== false).length}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Agreement Footer */}
        <div className="no-print border-t border-slate-100 pt-3 space-y-2.5">
          {onAccept && (
            <>
              <label className="flex items-start gap-2.5 cursor-pointer bg-slate-50 border border-slate-200 rounded-xl p-3">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-700 rounded cursor-pointer flex-shrink-0"
                />
                <span className="text-xs font-semibold text-slate-800">
                  {ui.checkboxLabel} (v{latestVersionObj.version})
                </span>
              </label>

              <button
                type="button"
                onClick={() => onAccept(latestVersionObj.version)}
                disabled={!agreed}
                className={`w-full py-3 rounded-2xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 ${
                  agreed
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>{ui.acceptButton}</span>
              </button>
            </>
          )}

          {!onAccept && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-bold text-sm transition"
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
