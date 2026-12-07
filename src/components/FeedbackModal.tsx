import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { HelpCircle, X, Send, Sparkles, CheckCircle2 } from 'lucide-react';

interface FeedbackModalProps {
  language: Language;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ language, onClose }) => {
  const t = TRANSLATIONS[language];
  const [feedbackType, setFeedbackType] = useState<'missing_feature' | 'bug' | 'suggestion' | 'praise'>('missing_feature');
  const [feedbackText, setFeedbackText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-6 h-6 text-emerald-300" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? 'ऐप में कमी और सुधार सुझाव' : 'App Feedback & Suggestions'}</h3>
              <p className="text-xs text-emerald-100">{language === 'hi' ? 'हमें बताएं क्या नया फीचर चाहिए या क्या कमी है' : 'Tell us what is missing or how to improve'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-slate-800">
              {language === 'hi' ? 'सुझाव के लिए धन्यवाद!' : 'Thank You for Your Feedback!'}
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'hi' 
                ? 'आपकी राय हमारे लिए अत्यंत महत्वपूर्ण है। हम इसे अगले अपडेट में जरूर शामिल करेंगे।' 
                : 'Your suggestion has been recorded and sent to our product engineering team.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'hi' ? 'सुझाव का प्रकार (Category):' : 'Feedback Category:'}
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFeedbackType('missing_feature')}
                  className={`p-2.5 rounded-xl font-medium border text-left transition ${feedbackType === 'missing_feature' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  ⚡ {language === 'hi' ? 'क्या कमी है / नया फीचर' : 'Missing Feature'}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackType('bug')}
                  className={`p-2.5 rounded-xl font-medium border text-left transition ${feedbackType === 'bug' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  🐛 {language === 'hi' ? 'बग या तकनीकी समस्या' : 'Bug / Error'}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackType('suggestion')}
                  className={`p-2.5 rounded-xl font-medium border text-left transition ${feedbackType === 'suggestion' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  💡 {language === 'hi' ? 'सुधार का सुझाव' : 'Improvement Idea'}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackType('praise')}
                  className={`p-2.5 rounded-xl font-medium border text-left transition ${feedbackType === 'praise' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                >
                  ⭐ {language === 'hi' ? 'अनुभव / प्रशंसा' : 'Praise'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'विस्तार से बताएं (Describe in detail):' : 'Write your suggestions or details:'}
              </label>
              <textarea
                rows={4}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder={language === 'hi' ? 'जैसे: ऐप में यह सुविधा होनी चाहिए...' : 'e.g. Please add feature for...'}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{language === 'hi' ? 'सुझाव भेजें (Submit Feedback)' : 'Submit Feedback'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
