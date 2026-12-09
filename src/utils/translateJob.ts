import { Job, Language } from '../types';
import { getLanguageMeta } from '../data/languages';
import { getProfessionLabel, getTranslations } from '../data/translations';

export interface LocalizedJobView {
  title: string;
  description: string;
  interviewDetails: string;
  workingHours: string;
  weeklyHoliday: string;
  isTranslated: boolean;
  sourceLanguageLabel: string;
}

const ROLE_LABELS: Record<string, Partial<Record<Language, string>>> = {
  company: {
    en: 'Company', hi: 'कंपनी', bn: 'কোম্পানি', ta: 'நிறுவனம்', te: 'కంపెనీ', mr: 'कंपनी', gu: 'કંપની',
    kn: 'ಕಂಪನಿ', ml: 'കമ്പനി', pa: 'ਕੰਪਨੀ', or: 'କମ୍ପାନୀ', as: 'কোম্পানী', ur: 'کمپنی', ne: 'कम्पनी',
    sa: 'संस्था', mai: 'कंपनी', kok: 'कंपनी', doi: 'कंपनी', ks: 'کمپنی', sd: 'ڪمپني',
    brx: 'कम्पानि', mni: 'ꯀꯝꯄꯅꯤ', sat: 'ᱠᱚᱢᱯᱟᱱᱤ',
  },
  contractor: {
    en: 'Contractor', hi: 'ठेकेदार', bn: 'ঠিকাদার', ta: 'ஒப்பந்ததாரர்', te: 'కాంట్రాక్టర్', mr: 'कंत्राटदार', gu: 'કોન્ટ્રાક્ટર',
    kn: 'ಗುತ್ತಿಗೆದಾರ', ml: 'കരാറുകാരൻ', pa: 'ਠੇਕੇਦਾਰ', or: 'ଠିକାଦାର', as: 'ঠিকাদাৰ', ur: 'ٹھیکیدار', ne: 'ठेकेदार',
    sa: 'ठेकेदारः', mai: 'ठेकेदार', kok: 'कंत्राटदार', doi: 'ठेकेदार', ks: 'ٹھیکیدار', sd: 'ٺيڪيدار',
    brx: 'ठेकादार', mni: 'ꯀꯟꯇ꯭ꯔꯦꯛꯇꯔ', sat: 'ᱴᱷᱤᱠᱟᱹᱫᱟᱨ',
  },
  homeowner: {
    en: 'Homeowner', hi: 'मकान मालिक', bn: 'বাড়িওয়ালা', ta: 'வீட்டு உரிமையாளர்', te: 'ఇంటి యజమాని', mr: 'घरमालक', gu: 'મકાનમાલિક',
    kn: 'ಮನೆ ಮಾಲೀಕ', ml: 'വീട്ടുടമ', pa: 'ਮਕਾਨ ਮਾਲਕ', or: 'ଘର ମାଲିକ', as: 'ঘৰৰ গৰাকী', ur: 'مکان مالک', ne: 'घरधनी',
    sa: 'गृहस्वामी', mai: 'मकान मालिक', kok: 'घरमालक', doi: 'मकान मालिक', ks: 'مکان مالک', sd: 'گھر جو مالڪ',
    brx: 'नखोर बिगोमा', mni: 'ꯌꯨꯝ ꯃꯄꯨ', sat: 'ᱚᱲᱟᱜ ᱢᱟᱹᱞᱤᱠ',
  },
  farmer: {
    en: 'Farmer / Farm Owner', hi: 'किसान मालिक', as: 'কৃষক মালিক', bn: 'কৃষক মালিক', brx: 'आबाद बिगोमा', doi: 'किसान मालिक',
    gu: 'ખેડૂત માલિક', kn: 'ರೈತ ಮಾಲೀಕ', ks: 'زمیٖندار', kok: 'शेतमालक', mai: 'किसान मालिक', ml: 'കർഷക ഉടമ',
    mni: 'ꯂꯧꯕꯨꯛ ꯃꯄꯨ', mr: 'शेतमालक', ne: 'किसान मालिक', or: 'ଚାଷୀ ମାଲିକ', pa: 'ਕਿਸਾਨ ਮਾਲਕ', sa: 'कृषकः',
    sat: 'ᱪᱟᱹᱥᱤ ᱢᱟᱹᱞᱤᱠ', sd: 'زميندار / هاري', ta: 'விவசாய உரிமையாளர்', te: 'రైతు యజమాని', ur: 'کسان مالک',
  },
  government_contractor: {
    en: 'Govt. Contractor', hi: 'सरकारी ठेकेदार', bn: 'সরকারি ঠিকাদার', ta: 'அரசு ஒப்பந்ததாரர்', te: 'ప్రభుత్వ కాంట్రాక్టర్',
    mr: 'सरकारी कंत्राटदार', gu: 'સરकारी કોન્ટ્રાક્ટર', kn: 'ಸರ್ಕಾರಿ ಗುತ್ತಿಗೆದಾರ', ml: 'സർക്കാർ കരാറുകാരൻ', pa: 'ਸਰਕਾਰੀ ਠੇਕੇਦਾਰ',
    or: 'ସରକାରୀ ଠିକାଦାର', as: 'চৰকাৰী ঠিকাদাৰ', ur: 'سرکاری ٹھیکیدار',
  },
};

const HOLIDAY_LABELS: Record<string, Partial<Record<Language, string>>> = {
  sunday: {
    en: 'Sunday', hi: 'रविवार', as: 'দেওবাৰ', bn: 'রবিবার', brx: 'रबिबार', doi: 'ऐतवार', gu: 'રવિવાર',
    kn: 'ಭಾನುವಾರ', ks: 'آتھوار', kok: 'आयतार', mai: 'रविदिन', ml: 'ഞായറാഴ്ച', mni: 'ꯅꯣꯡꯃꯥꯏꯖꯤꯡ',
    mr: 'रविवार', ne: 'आइतबार', or: 'ରବିବାର', pa: 'ਐਤਵਾਰ', sa: 'रविवासरः', sat: 'ᱥᱤᱸᱜᱮ ᱢᱟᱦᱟᱸ',
    sd: 'آچر', ta: 'ஞாயிறு', te: 'ఆదివారం', ur: 'اتوار',
  },
  monday: {
    en: 'Monday', hi: 'सोमवार', as: 'সোমবাৰ', bn: 'সোমবার', brx: 'समबार', doi: 'सोमवार', gu: 'સોમવાર',
    kn: 'ಸೋಮವಾರ', ks: 'ژٔندٕروار', kok: 'सोमार', mai: 'सोमदिन', ml: 'തിങ്കളാഴ്ച', mni: 'ꯅꯤꯡꯊꯧꯀꯥꯕꯥ',
    mr: 'सोमवार', ne: 'सोमबार', or: 'सोमବାର', pa: 'ਸੋਮਵਾਰ', sa: 'सोमवासरः', sat: 'ᱚᱛᱮ ᱢᱟᱦᱟᱸ',
    sd: 'سومر', ta: 'திங்கள்', te: 'సోమవారం', ur: 'پیر',
  },
};

const WORKER_NEEDED_PHRASE: Partial<Record<Language, string>> = {
  en: 'Needed',
  hi: 'की आवश्यकता है',
  as: 'প্ৰয়োজন',
  bn: 'প্রয়োজন',
  brx: 'नांगौ',
  doi: 'दी लोड़ ऐ',
  gu: 'ની જરૂર છે',
  kn: 'ಅಗತ್ಯವಿದೆ',
  ks: 'ضرورت چھِ',
  kok: 'गरज आसा',
  mai: 'चाही',
  ml: 'ആവശ്യമുണ്ട്',
  mni: 'ꯃꯊꯧ ꯇꯥꯏ',
  mr: 'पाहिजेत',
  ne: 'चाहिएको छ',
  or: 'ଆବଶ୍ୟକ',
  pa: 'ਦੀ ਲੋੜ ਹੈ',
  sa: 'आवश्यकः',
  sat: 'ᱞᱟᱹᱠᱛᱤ ᱢᱮᱱᱟᱜᱼᱟ',
  sd: 'جي ضرورت آهي',
  ta: 'தேவை',
  te: 'అవసరం',
  ur: 'کی ضرورت ہے',
  es: 'Se necesita',
  fr: 'Requis',
  ar: 'مطلوب',
};

const DIRECT_INTERVIEW_PHRASE: Partial<Record<Language, string>> = {
  en: 'Walk-in / direct interview at work location. Contact employer via Call, Chat, or Video Interview.',
  hi: 'कार्यस्थल पर सीधा इंटरव्यू। कॉल, चैट या वीडियो इंटरव्यू से संपर्क करें।',
  as: 'কামৰ ঠাইত পোনপটীয়া সাক্ষাৎকাৰ। কল, চেট বা ভিডিঅ’ যোগে যোগাযোগ কৰক।',
  bn: 'কাজের জায়গায় সরাসরি ইন্টারভিউ। কল, চ্যাট বা ভিডিও কলের মাধ্যমে যোগাযোগ করুন।',
  brx: 'खामानि जायगायाव थोंजों इन्टारभिउ। कल एबा चेदजों जगाजग खालाम।',
  doi: 'कम्म वाली थाह्र पर सीधा इंटरव्यू। कॉल जां चैट कन्नै गल्ल करो।',
  gu: 'કામના સ્થળે સીધો ઇન્ટરવ્યૂ. કૉલ, ચેટ અથવા વિડિયો ઇન્ટરવ્યૂ દ્વારા સંપर्क કરો.',
  kn: 'ಕೆಲಸದ ಸ್ಥಳದಲ್ಲಿ ನೇರ ಸಂದರ್ಶನ. ಕರೆ, ಚಾಟ್ ಅಥವಾ ವೀಡಿಯೊ ಮೂಲಕ ಸಂಪರ್ಕಿಸಿ.',
  ks: 'کٲم والِس جاے پؠٹھ سیدھا انٹرویو۔ کال یا چیٹ ذٔریعہٕ رابطہٕ کٔرو۔',
  kok: 'कामाच्या जाग्यार थेट मुलाखत. कॉल वा चॅट वरवीं संपर्क साधात.',
  mai: 'काजक स्थान पर सीधा इंटरव्यू। कॉल वा चैट सँ संपर्क करू।',
  ml: 'ജോലി സ്ഥലത്ത് നേരിട്ടുള്ള അഭിമുഖം. കോൾ, ചാറ്റ് അല്ലെങ്കിൽ വീഡിയോ വഴി ബന്ധപ്പെടുക.',
  mni: 'ꯊꯕꯛ ꯃꯐꯝꯗꯥ ꯍꯛꯊꯦꯡꯅꯅꯥ ꯏꯟꯇꯔꯚ꯭ꯌꯨ। ꯀꯣꯜ ꯅꯠꯇ꯭ꯔꯒꯥ ꯆꯦꯠꯇꯥ ꯄꯥꯎ ꯐꯥꯎꯅꯧ।',
  mr: 'कामाच्या ठिकाणी थेट मुलाखत. कॉल, चॅट किंवा व्हिडिओद्वारे संपर्क साधा.',
  ne: 'कार्यस्थलमा प्रत्यक्ष अन्तर्वार्ता। कल, च्याट वा भिडियो मार्फत सम्पर्क गर्नुहोस्।',
  or: 'କାର୍ଯ୍ୟସ୍ଥଳରେ ସିଧାସଳଖ ସାକ୍ଷାତକାର। କଲ୍ କିମ୍ବା ଚାଟ୍ ମାଧ୍ୟମରେ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
  pa: 'ਕੰਮ ਵਾਲੀ ਥਾਂ ਤੇ ਸਿੱਧਾ ਇੰਟਰਵਿਊ। ਕਾਲ, ਚੈਟ ਜਾਂ ਵੀਡੀਓ ਰਾਹੀਂ ਸੰਪਰਕ ਕਰੋ।',
  sa: 'कार्यस्थले साक्षात्कारः। दूरभाष-संवाद-माध्यमेन सम्पर्कं करोतु।',
  sat: 'ᱠᱟᱹᱢᱤ ᱡᱟᱭᱜᱟ ᱨᱮ ᱥᱚᱡᱷᱮ ᱤᱱᱴᱟᱨᱵᱷᱤᱭᱩ᱾ ᱠᱚᱞ ᱥᱮ ᱪᱮᱴ ᱛᱮ ᱡᱚᱜᱟᱡᱚᱜᱽ ᱢᱮ᱾',
  sd: 'ڪم جي جاءِ تي سڌو انٽرويو. ڪال يا چيٽ ذريعي رابطو ڪريو.',
  ta: 'பணியிடத்தில் நேரடி நேர்காணல். அழைப்பு, அரட்டை அல்லது வீடியோ மூலம் தொடர்பு கொள்ளுங்கள்.',
  te: 'పని ప్రదేశంలో నేరుగా ఇంటర్వ్యూ. కాల్, చాట్ లేదా వీడియో ద్వారా సంప్రదించండి.',
  ur: 'کام کی جگہ پر براہِ راست انٹرویو۔ کال، چیٹ یا ویڈیو کے ذریعے رابطہ کریں۔',
};

const WORK_CONTEXT_KEYWORDS: Array<{
  patterns: RegExp;
  en: string;
  hi: string;
}> = [
  { patterns: /wiring|panel|इलेक्ट्र|मोटर|तार|बिजली/i, en: 'Electrical wiring & installation work', hi: 'इलेक्ट्रिकल वायरिंग और फिटिंग का काम' },
  { patterns: /furniture|modular|kitchen|wood|बढ़ई|फर्नीचर|लकड़ी/i, en: 'Carpentry & furniture fabrication work', hi: 'बढ़ई और फर्नीचर निर्माण कार्य' },
  { patterns: /pipe|sanitary|tank|plumb|प्लंब|पाइप|पानी/i, en: 'Pipe fitting & plumbing work', hi: 'पाइप फिटिंग और प्लंबिंग का काम' },
  { patterns: /paint|putty|primer|पेंट|पुट्टी|रंग/i, en: 'Interior & exterior house painting', hi: 'घर के अंदर और बाहर पेंटिंग का काम' },
  { patterns: /truck|delivery|vehicle|license|ड्राइवर|गाड़ी|ट्रक/i, en: 'Commercial vehicle & delivery driving', hi: 'कमर्शियल वाहन और डिलीवरी ड्राइविंग' },
  { patterns: /cement|mason|construction|मजदूर|मिस्त्री|ईंट|सीमेंट/i, en: 'Building construction & site assistance', hi: 'कंस्ट्रक्शन साइट और निर्माण कार्य' },
  { patterns: /guard|patrol|gate|security|गार्ड|सुरक्षा|चौकीदार/i, en: 'Security duty & gate supervision', hi: 'सुरक्षा ड्यूटी और गेट निगरानी कार्य' },
  { patterns: /cook|mess|kitchen|food|रसोइया|कुक|खाना/i, en: 'Kitchen cooking & catering duty', hi: 'रसोई और खाना बनाने का कार्य' },
  { patterns: /excel|computer|data|billing|कंप्यूटर|डाटा/i, en: 'Computer operation & office billing', hi: 'कंप्यूटर ऑपरेटर और ऑफिस बिलिंग कार्य' },
  { patterns: /farm|crop|tractor|sow|harvest|plough|irrigat|pesticide|dairy|livestock|vegetable|किसान|खेत|फसल|बुआई|रोपाई|कटाई|जुताई|सिंचाई|कीटनाशक|पशुपालन|डेयरी|सब्जी/i, en: 'Agriculture & farm operations work', hi: 'किसान व कृषि कार्य (बुआई, कटाई, सिंचाई व डेयरी)' },
  { patterns: /engineer|autocad|structural|इंजीनियर|साइट/i, en: 'Civil site engineering & supervision', hi: 'सिविल साइट इंजीनियरिंग और देखरेख' },
  { patterns: /doctor|mbbs|medical|dispensary|डॉक्टर|अस्पताल/i, en: 'Medical care & first-aid dispensary duty', hi: 'मेडिकल देखभाल और डिस्पेंसरी सेवा' },
  { patterns: /teach|math|science|tutor|शिक्षक|पढ़ाने/i, en: 'Teaching & student coaching', hi: 'शिक्षण और कोचिंग कार्य' },
  { patterns: /shop|store|दुकान|मार्केट/i, en: 'Shop / commercial store work', hi: 'दुकान और व्यापारिक कार्य' },
];

export const containsNonAscii = (text: string): boolean => /[^\u0000-\u007F]/.test(text);

export const detectJobSourceLanguage = (job: Job): Language => {
  if (job.sourceLanguage) return job.sourceLanguage;
  if (containsNonAscii(job.title) && job.title === job.titleHi) return 'hi';
  return 'en';
};

export const getLocalizedRole = (role: string, lang: Language): string => {
  return ROLE_LABELS[role]?.[lang] || ROLE_LABELS[role]?.en || role;
};

export const getLocalizedHoliday = (holiday: string, lang: Language): string => {
  const lower = holiday.toLowerCase();
  if (lower.includes('sunday')) return HOLIDAY_LABELS.sunday[lang] || HOLIDAY_LABELS.sunday.en || holiday;
  if (lower.includes('monday')) return HOLIDAY_LABELS.monday[lang] || HOLIDAY_LABELS.monday.en || holiday;
  return holiday;
};

export const getLocalizedJob = (job: Job, targetLang: Language): LocalizedJobView => {
  const sourceLang = detectJobSourceLanguage(job);
  const sourceMeta = getLanguageMeta(sourceLang);
  const t = getTranslations(targetLang);

  // 1. Explicit pre-stored translation on job object
  const explicit = job.translations?.[targetLang];
  if (explicit && (explicit.title || explicit.description)) {
    return {
      title: explicit.title || job.title,
      description: explicit.description || job.description,
      interviewDetails: explicit.interviewDetails || job.interviewDetails,
      workingHours: job.workingHours,
      weeklyHoliday: getLocalizedHoliday(job.weeklyHoliday, targetLang),
      isTranslated: targetLang !== sourceLang,
      sourceLanguageLabel: `${sourceMeta.nativeName} (${sourceMeta.englishName})`,
    };
  }

  // 2. Native Hindi
  if (targetLang === 'hi') {
    const useHiTitle = job.titleHi || job.title;
    const useHiDesc = job.descriptionHi || job.description;
    const useHiInt = job.interviewDetailsHi || job.interviewDetails;
    return {
      title: useHiTitle,
      description: useHiDesc,
      interviewDetails: useHiInt,
      workingHours: job.workingHours,
      weeklyHoliday: getLocalizedHoliday(job.weeklyHoliday, 'hi'),
      isTranslated: sourceLang !== 'hi',
      sourceLanguageLabel: `${sourceMeta.nativeName} (${sourceMeta.englishName})`,
    };
  }

  // 3. Native English
  if (targetLang === 'en') {
    // If employer posted in Hindi (sourceLang === 'hi') and title wasn't written in English:
    if (sourceLang === 'hi' && containsNonAscii(job.title)) {
      const profLabel = getProfessionLabel(job.profession, 'en');
      const matched = WORK_CONTEXT_KEYWORDS.find((k) => k.patterns.test(`${job.title} ${job.description}`));
      const perksList = [
        job.perks.food ? 'Free Food' : '',
        job.perks.accommodation ? 'Accommodation' : '',
        job.perks.drinkingWater ? 'Drinking Water' : '',
      ].filter(Boolean);
      return {
        title: `${profLabel} Needed — ${job.location.address}`,
        description: `${matched ? matched.en + '. ' : ''}Salary ₹${job.salaryDaily}/day (₹${job.salaryMonthly}/mo) • ${job.vacancies} openings at ${job.location.address}. Facilities: ${perksList.join(', ') || 'Standard site facilities'}. (Original: "${job.title}")`,
        interviewDetails: DIRECT_INTERVIEW_PHRASE.en || job.interviewDetails,
        workingHours: job.workingHours,
        weeklyHoliday: getLocalizedHoliday(job.weeklyHoliday, 'en'),
        isTranslated: true,
        sourceLanguageLabel: `${sourceMeta.nativeName} (${sourceMeta.englishName})`,
      };
    }

    return {
      title: job.title,
      description: job.description,
      interviewDetails: job.interviewDetails,
      workingHours: job.workingHours,
      weeklyHoliday: getLocalizedHoliday(job.weeklyHoliday, 'en'),
      isTranslated: false,
      sourceLanguageLabel: `${sourceMeta.nativeName} (${sourceMeta.englishName})`,
    };
  }

  // 4. All other 20 Scheduled Indian Languages + international languages (Client-side free structured translation)
  const profLocalized = getProfessionLabel(job.profession, targetLang);
  const neededWord = WORKER_NEEDED_PHRASE[targetLang] || WORKER_NEEDED_PHRASE.en || 'Needed';
  const roleLocalized = getLocalizedRole(job.employerRole, targetLang);

  const perksTranslated: string[] = [];
  if (job.perks.food) perksTranslated.push(t.food);
  if (job.perks.accommodation) perksTranslated.push(t.accommodation);
  if (job.perks.drinkingWater) perksTranslated.push(t.water);
  if (job.perks.pf) perksTranslated.push(t.pf);
  if (job.perks.esic) perksTranslated.push(t.esic);
  if (job.perks.medical) perksTranslated.push(t.medical);

  const translatedTitle = `${profLocalized} ${neededWord} • ${job.location.address}`;
  const perksSummary = perksTranslated.length > 0 ? `${t.perksAndBenefits}: ${perksTranslated.join(', ')}. ` : '';
  const durationPart = job.durationDays ? ` (${job.durationDays} days)` : '';

  const translatedDescription =
    `${profLocalized} (${roleLocalized}: ${job.employerName}) — ${job.location.address}${durationPart}. ` +
    `${t.dailySalary}: ₹${job.salaryDaily} ${t.perDay} | ${t.monthlySalary}: ₹${job.salaryMonthly} ${t.perMonth}. ` +
    `${t.vacanciesCount}: ${job.vacancies - (job.filledVacancies || 0)}/${job.vacancies}. ` +
    `${perksSummary}`;

  const translatedInterview =
    DIRECT_INTERVIEW_PHRASE[targetLang] ||
    DIRECT_INTERVIEW_PHRASE.en ||
    job.interviewDetails;

  return {
    title: translatedTitle,
    description: translatedDescription,
    interviewDetails: translatedInterview,
    workingHours: job.workingHours,
    weeklyHoliday: getLocalizedHoliday(job.weeklyHoliday, targetLang),
    isTranslated: true,
    sourceLanguageLabel: `${sourceMeta.nativeName} (${sourceMeta.englishName})`,
  };
};
