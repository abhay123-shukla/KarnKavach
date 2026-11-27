/**
 * Lightweight client-side translation dictionary for KarnKavach.
 * Supports 9 languages with instant English fallback for any unmapped key
 * and RTL metadata for Arabic.
 */

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'mr'
  | 'ta'
  | 'bn'
  | 'es'
  | 'fr'
  | 'de'
  | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', shortLabel: 'हिं', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'mr', shortLabel: 'मर', nativeName: 'मराठी', dir: 'ltr' },
  { code: 'ta', shortLabel: 'தமிழ்', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'bn', shortLabel: 'বাংলা', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'ar', shortLabel: 'AR', nativeName: 'العربية', dir: 'rtl' },
] as const;

export interface TranslationBundle {
  navHome: string;
  navSanitize: string;
  navAudit: string;
  navTryNow: string;
  navMenuOpen: string;
  navMenuClose: string;

  heroEyebrow: string;
  heroSubtitle: string;
  heroInspiration: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroCubeEyebrow: string;
  heroCubeTitle: string;
  heroCubeDesc: string;
  feat1Title: string;
  feat1Desc: string;
  feat2Title: string;
  feat2Desc: string;
  feat3Title: string;
  feat3Desc: string;

  modeFull: string;
  modePartial: string;
  modePseudonymize: string;
  uploadLabel: string;
  clearLabel: string;
  copyLabel: string;
  copiedLabel: string;
  downloadLabel: string;
  auditJsonLabel: string;
  activeLabel: string;
  flaggedLabel: string;

  inputBadge: string;
  rawStageTitle: string;
  annotatedStream: string;
  directEditor: string;
  findingsLabel: string;
  noPiiDetected: string;
  outputBadge: string;
  shieldedStageTitle: string;
  linesShielded: string;
  safeLedger: string;
  emptyLedger: string;

  auditTotalPii: string;
  auditScanSpeed: string;
  auditActiveMode: string;
  auditLuhnValidated: string;
  auditBreakdownTitle: string;
  auditBreakdownDesc: string;
  auditPseudoTitle: string;
  auditAdvisorTitle: string;
  auditAdvisorCta: string;
  auditAdvisorAnalyzing: string;
  auditPrivacyNotice: string;
  auditRiskRating: string;
  auditOriginalToken: string;
  auditPlaceholder: string;
}

const EN_TRANSLATIONS: TranslationBundle = {
  navHome: 'Home',
  navSanitize: 'Sanitize',
  navAudit: 'Audit & AI',
  navTryNow: 'Try now',
  navMenuOpen: 'Open menu',
  navMenuClose: 'Close menu',

  heroEyebrow: 'ZERO-SERVER • 100% CLIENT-SIDE PRIVACY ENGINE',
  heroSubtitle:
    'Detect, checksum-validate, and redact sensitive PII directly in your browser with zero backend transmission.',
  heroInspiration:
    "Named after Karna's legendary protective armor (Kavach) — safeguarding sensitive data locally.",
  heroPrimaryCta: 'ENTER SANITIZER STUDIO',
  heroSecondaryCta: 'TRY LIVE SAMPLE',
  heroCubeEyebrow: 'Six Engraved Detection Seals',
  heroCubeTitle: 'Precision Pattern & Checksum Armor',
  heroCubeDesc:
    'Every seal rotates locally in browser memory—validating card checksums, IPv4 octets, Indian PAN, Aadhaar, emails, and phone formats before masking.',
  feat1Title: 'Luhn + 6 PII Patterns',
  feat1Desc:
    'Validates credit cards via mod-10 Luhn, strict IPv4 octets, PAN, Aadhaar, Email, and Phone with zero false positives.',
  feat2Title: '3 Redaction Modes',
  feat2Desc:
    'Switch instantaneously between Full Mask, context-preserving Partial Mask, and deterministic Pseudonymization.',
  feat3Title: 'Zero Network Leakage',
  feat3Desc:
    '100% browser-side regex & FileReader processing with optional metadata-only Gemini DPDP/GDPR compliance insights.',

  modeFull: 'Full',
  modePartial: 'Partial',
  modePseudonymize: 'Pseudonymize',
  uploadLabel: 'Upload .txt/.csv',
  clearLabel: 'Clear',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  downloadLabel: 'Download',
  auditJsonLabel: 'Audit JSON',
  activeLabel: 'active',
  flaggedLabel: 'flagged',

  inputBadge: 'INPUT',
  rawStageTitle: 'Raw Payload Stage',
  annotatedStream: 'Annotated Stream',
  directEditor: 'Direct Editor',
  findingsLabel: 'Findings',
  noPiiDetected: 'No validated PII detected in payload',
  outputBadge: 'OUTPUT',
  shieldedStageTitle: 'Shielded Output Stage',
  linesShielded: 'lines shielded',
  safeLedger: 'safe ledger',
  emptyLedger: 'EMPTY LEDGER',

  auditTotalPii: 'Total PII Found',
  auditScanSpeed: 'Scan Speed',
  auditActiveMode: 'Active Mode',
  auditLuhnValidated: 'Luhn Validated',
  auditBreakdownTitle: 'Per-Entity Detection Breakdown',
  auditBreakdownDesc:
    'Proportional distribution across all 6 validated PII categories.',
  auditPseudoTitle: 'Consistent Pseudonymization Map',
  auditAdvisorTitle: 'KarnKavach • DPDP Act / GDPR Compliance Advisor',
  auditAdvisorCta: 'Analyze Risk with Gemini AI (Metadata Only)',
  auditAdvisorAnalyzing: 'Analyzing Counts...',
  auditPrivacyNotice:
    'Only numeric entity counts are sent—ZERO raw text or PII ever leaves your browser.',
  auditRiskRating: 'Risk Rating',
  auditOriginalToken: 'Original Token',
  auditPlaceholder: 'Consistent Placeholder',
};

const DICTIONARIES: Record<LanguageCode, Partial<TranslationBundle>> = {
  en: EN_TRANSLATIONS,
  hi: {
    navHome: 'होम',
    navSanitize: 'सैनिटाइज़',
    navAudit: 'ऑडिट और AI',
    navTryNow: 'अभी आज़माएँ',
    heroEyebrow: 'ज़ीरो-सर्वर • 100% ब्राउज़र-आधारित गोपनीयता इंजन',
    heroSubtitle:
      'बिना किसी सर्वर ट्रांसमिशन के सीधे अपने ब्राउज़र में संवेदनशील PII की पहचान, सत्यापन और रेडैक्शन करें।',
    heroInspiration:
      'कर्ण के प्रसिद्ध रक्षा कवच से प्रेरित — आपके संवेदनशील डेटा की स्थानीय सुरक्षा।',
    heroPrimaryCta: 'सैनिटाइज़र स्टूडियो खोलें',
    heroSecondaryCta: 'लाइव सैंपल देखें',
    heroCubeEyebrow: 'छह उत्कीर्ण सुरक्षा मुहरें',
    heroCubeTitle: 'सटीक पैटर्न और चेकसम कवच',
    modeFull: 'पूर्ण मास्क',
    modePartial: 'आंशिक मास्क',
    modePseudonymize: 'छद्म नामकरण',
    uploadLabel: '.txt/.csv अपलोड',
    clearLabel: 'साफ़ करें',
    copyLabel: 'कॉपी',
    copiedLabel: 'कॉपी हुआ',
    downloadLabel: 'डाउनलोड',
    auditJsonLabel: 'ऑडिट JSON',
    activeLabel: 'सक्रिय',
    flaggedLabel: 'चिह्नित',
    inputBadge: 'इनपुट',
    rawStageTitle: 'मूल पेलोड चरण',
    annotatedStream: 'एनोटेटेड स्ट्रीम',
    directEditor: 'डायरेक्ट एडिटर',
    findingsLabel: 'निष्कर्ष',
    noPiiDetected: 'पेलोड में कोई मान्य PII नहीं मिला',
    outputBadge: 'आउटपुट',
    shieldedStageTitle: 'सुरक्षित आउटपुट चरण',
    linesShielded: 'पंक्तियाँ सुरक्षित',
    safeLedger: 'सुरक्षित लेज़र',
    auditTotalPii: 'कुल PII मिले',
    auditScanSpeed: 'स्कैन गति',
    auditActiveMode: 'सक्रिय मोड',
    auditLuhnValidated: 'Luhn सत्यापित',
    auditBreakdownTitle: 'श्रेणी-वार पहचान विवरण',
    auditPseudoTitle: 'सुसंगत छद्मनाम मानचित्र',
    auditAdvisorTitle: 'KarnKavach • DPDP अधिनियम / GDPR अनुपालन सलाहकार',
    auditAdvisorCta: 'Gemini AI से जोखिम विश्लेषण (केवल मेटाडेटा)',
    auditAdvisorAnalyzing: 'विश्लेषण जारी...',
    auditPrivacyNotice:
      'केवल संख्यात्मक गणना भेजी जाती है—कोई भी मूल टेक्स्ट या PII आपके ब्राउज़र से बाहर नहीं जाता।',
    auditRiskRating: 'जोखिम स्तर',
    auditOriginalToken: 'मूल टोकन',
    auditPlaceholder: 'सुसंगत प्लेसहोल्डर',
  },
  mr: {
    navHome: 'मुख्यपृष्ठ',
    navSanitize: 'सॅनिटाइझ',
    navAudit: 'ऑडिट आणि AI',
    navTryNow: 'आता वापरा',
    heroEyebrow: 'झिरो-सर्व्हर • 100% ब्राउझर-आधारित गोपनीयता इंजिन',
    heroSubtitle:
      'कोणत्याही सर्व्हरशिवाय थेट तुमच्या ब्राउझरमध्ये संवेदनशील PII शोधा, तपासा आणि सुरक्षित करा.',
    heroInspiration:
      'कर्णाच्या अजेय कवचापासून प्रेरित — तुमच्या डेटासाठी स्थानिक सुरक्षा कवच.',
    heroPrimaryCta: 'सॅनिटायझर स्टुडिओ उघडा',
    heroSecondaryCta: 'लाइव्ह नमुना पहा',
    modeFull: 'पूर्ण मास्क',
    modePartial: 'आंशिक मास्क',
    modePseudonymize: 'स्यूडोनिमाइझ',
    uploadLabel: '.txt/.csv अपलोड',
    clearLabel: 'साफ करा',
    copyLabel: 'कॉपी',
    copiedLabel: 'कॉपी झाले',
    downloadLabel: 'डाउनलोड',
    auditJsonLabel: 'ऑडिट JSON',
    activeLabel: 'सक्रिय',
    flaggedLabel: 'चिन्हांकित',
    inputBadge: 'इनपुट',
    rawStageTitle: 'मूळ पेलोड टप्पा',
    annotatedStream: 'अ‍ॅनोटेटेड स्ट्रीम',
    directEditor: 'थेट संपादक',
    findingsLabel: 'निष्कर्ष',
    outputBadge: 'आउटपुट',
    shieldedStageTitle: 'सुरक्षित आउटपुट टप्पा',
    linesShielded: 'ओळी सुरक्षित',
    safeLedger: 'सुरक्षित नोंद',
    auditTotalPii: 'एकूण PII आढळले',
    auditScanSpeed: 'स्कॅन वेग',
    auditActiveMode: 'सक्रिय मोड',
    auditLuhnValidated: 'Luhn प्रमाणित',
    auditBreakdownTitle: 'घटक-निहाय विश्लेषण',
    auditPseudoTitle: 'सातत्यपूर्ण छद्मनाम तक्ता',
    auditAdvisorTitle: 'KarnKavach • DPDP कायदा / GDPR अनुपालन सल्लागार',
    auditAdvisorCta: 'Gemini AI सह जोखीम तपासा (फक्त मेटाडेटा)',
    auditAdvisorAnalyzing: 'तपासणी सुरू आहे...',
    auditPrivacyNotice:
      'फक्त संख्यात्मक आकडेवारी पाठवली जाते—मूळ मजकूर किंवा PII कधीही ब्राउझरबाहेर जात नाही.',
    auditRiskRating: 'जोखीम श्रेणी',
  },
  ta: {
    navHome: 'முகப்பு',
    navSanitize: 'சுத்திகரி',
    navAudit: 'தணிக்கை & AI',
    navTryNow: 'இப்போது முயற்சி',
    heroEyebrow: 'சர்வர்-இல்லா • 100% உலாவி தனியுரிமை இயந்திரம்',
    heroSubtitle:
      'சர்வர் பரிமாற்றம் இல்லாமல் உங்கள் உலாவியிலேயே தனிப்பட்ட தரவைக் கண்டறிந்து பாதுகாக்கவும்.',
    heroInspiration:
      'கர்ணனின் பாதுகாப்பு கவசத்தால் ஈர்க்கப்பட்டது — உங்கள் தரவுக்கான உள்ளூர் கவசம்.',
    heroPrimaryCta: 'ஸ்டுடியோவைத் திற',
    heroSecondaryCta: 'மாதிரியைப் பார்',
    modeFull: 'முழு மறைப்பு',
    modePartial: 'பகுதி மறைப்பு',
    modePseudonymize: 'மாற்றுப்பெயர்',
    uploadLabel: '.txt/.csv பதிவேற்று',
    clearLabel: 'அழி',
    copyLabel: 'நகலெடு',
    copiedLabel: 'நகலெடுக்கப்பட்டது',
    downloadLabel: 'பதிவிறக்கு',
    auditJsonLabel: 'தணிக்கை JSON',
    activeLabel: 'செயலில்',
    flaggedLabel: 'குறிக்கப்பட்டது',
    inputBadge: 'உள்ளீடு',
    rawStageTitle: 'மூலத் தரவு நிலை',
    annotatedStream: 'குறியிடப்பட்ட பார்வை',
    directEditor: 'நேரடி திருத்தி',
    findingsLabel: 'கண்டறிதல்கள்',
    outputBadge: 'வெளியீடு',
    shieldedStageTitle: 'பாதுகாக்கப்பட்ட வெளியீடு',
    linesShielded: 'வரிகள் பாதுகாக்கப்பட்டன',
    safeLedger: 'பாதுகாப்புப் பதிவு',
    auditTotalPii: 'மொத்த PII',
    auditScanSpeed: 'ஸ்கேன் வேகம்',
    auditActiveMode: 'செயல் முறை',
    auditLuhnValidated: 'Luhn சரிபார்க்கப்பட்டது',
    auditBreakdownTitle: 'வகை வாரியான பகுப்பாய்வு',
    auditPseudoTitle: 'மாற்றுப்பெயர் அட்டவணை',
    auditAdvisorTitle: 'KarnKavach • DPDP சட்டம் / GDPR இணக்க ஆலோசகர்',
    auditAdvisorCta: 'Gemini AI ஆபத்து பகுப்பாய்வு (மெட்டாடேட்டா மட்டும்)',
    auditAdvisorAnalyzing: 'பகுப்பாய்வு செய்கிறது...',
    auditPrivacyNotice:
      'எண்ணிக்கை மட்டுமே அனுப்பப்படும்—மூல உரை அல்லது PII உலாவியை விட்டு வெளியேறாது.',
    auditRiskRating: 'ஆபத்து நிலை',
  },
  bn: {
    navHome: 'হোম',
    navSanitize: 'স্যানিটাইজ',
    navAudit: 'অডিট ও AI',
    navTryNow: 'এখনই দেখুন',
    heroEyebrow: 'জিরো-সার্ভার • ১০০% ব্রাউজার-ভিত্তিক প্রাইভেসি ইঞ্জিন',
    heroSubtitle:
      'কোনো সার্ভার ছাড়াই সরাসরি আপনার ব্রাউজারে সংবেদনশীল PII শনাক্ত, যাচাই ও সুরক্ষিত করুন।',
    heroInspiration:
      'কর্ণের কিংবদন্তি কবচ থেকে অনুপ্রাণিত — আপনার ডেটার জন্য স্থানীয় সুরক্ষা বর্ম।',
    heroPrimaryCta: 'স্টুডিও চালু করুন',
    heroSecondaryCta: 'লাইভ নমুনা দেখুন',
    modeFull: 'সম্পূর্ণ মাস্ক',
    modePartial: 'আংশিক মাস্ক',
    modePseudonymize: 'ছদ্মনামকরণ',
    uploadLabel: '.txt/.csv আপলোড',
    clearLabel: 'মুছুন',
    copyLabel: 'কপি',
    copiedLabel: 'কপি হয়েছে',
    downloadLabel: 'ডাউনলোড',
    auditJsonLabel: 'অডিট JSON',
    activeLabel: 'সক্রিয়',
    flaggedLabel: 'চিহ্নিত',
    inputBadge: 'ইনপুট',
    rawStageTitle: 'মূল পেলোড ধাপ',
    annotatedStream: 'টীকাযুক্ত স্ট্রিম',
    directEditor: 'সরাসরি সম্পাদক',
    findingsLabel: 'শনাক্ত তথ্য',
    outputBadge: 'আউটপুট',
    shieldedStageTitle: 'সুরক্ষিত আউটপুট ধাপ',
    linesShielded: 'লাইন সুরক্ষিত',
    safeLedger: 'নিরাপদ লেজার',
    auditTotalPii: 'মোট PII শনাক্ত',
    auditScanSpeed: 'স্ক্যান গতি',
    auditActiveMode: 'সক্রিয় মোড',
    auditLuhnValidated: 'Luhn যাচাইকৃত',
    auditBreakdownTitle: 'বিভাগভিত্তিক বিশ্লেষণ',
    auditPseudoTitle: 'সামঞ্জস্যপূর্ণ ছদ্মনাম তালিকা',
    auditAdvisorTitle: 'KarnKavach • DPDP আইন / GDPR কমপ্লায়েন্স উপদেষ্টা',
    auditAdvisorCta: 'Gemini AI ঝুঁকি বিশ্লেষণ (শুধু মেটাডেটা)',
    auditAdvisorAnalyzing: 'বিশ্লেষণ চলছে...',
    auditPrivacyNotice:
      'শুধুমাত্র সংখ্যাসূচক গণনা পাঠানো হয়—কোনো মূল টেক্সট বা PII ব্রাউজার ছাড়ে না।',
    auditRiskRating: 'ঝুঁকির মাত্রা',
  },
  es: {
    navHome: 'Inicio',
    navSanitize: 'Sanitizar',
    navAudit: 'Auditoría e IA',
    navTryNow: 'Probar ahora',
    heroEyebrow: 'CERO SERVIDORES • MOTOR DE PRIVACIDAD 100% LOCAL',
    heroSubtitle:
      'Detecta, valida y redacta PII sensible directamente en tu navegador sin enviar datos a ningún servidor.',
    heroInspiration:
      'Inspirado en la legendaria armadura protectora de Karna (Kavach) para blindar tus datos localmente.',
    heroPrimaryCta: 'ABRIR ESTUDIO DE SANITIZACIÓN',
    heroSecondaryCta: 'PROBAR MUESTRA EN VIVO',
    modeFull: 'Completo',
    modePartial: 'Parcial',
    modePseudonymize: 'Seudonimizar',
    uploadLabel: 'Subir .txt/.csv',
    clearLabel: 'Limpiar',
    copyLabel: 'Copiar',
    copiedLabel: 'Copiado',
    downloadLabel: 'Descargar',
    auditJsonLabel: 'Auditoría JSON',
    activeLabel: 'activos',
    flaggedLabel: 'detectados',
    inputBadge: 'ENTRADA',
    rawStageTitle: 'Panel de Carga Original',
    annotatedStream: 'Flujo Anotado',
    directEditor: 'Editor Directo',
    findingsLabel: 'Hallazgos',
    outputBadge: 'SALIDA',
    shieldedStageTitle: 'Registro Protegido',
    linesShielded: 'líneas protegidas',
    safeLedger: 'registro seguro',
    auditTotalPii: 'Total PII',
    auditScanSpeed: 'Velocidad',
    auditActiveMode: 'Modo Activo',
    auditLuhnValidated: 'Validado Luhn',
    auditBreakdownTitle: 'Desglose por Entidad',
    auditPseudoTitle: 'Mapa de Seudonimización',
    auditAdvisorTitle: 'KarnKavach • Asesor DPDP / GDPR',
    auditAdvisorCta: 'Analizar Riesgo con Gemini AI (Solo Metadatos)',
    auditAdvisorAnalyzing: 'Analizando...',
    auditPrivacyNotice:
      'Solo se envían conteos numéricos: CERO texto sin procesar o PII sale del navegador.',
    auditRiskRating: 'Nivel de Riesgo',
  },
  fr: {
    navHome: 'Accueil',
    navSanitize: 'Assainir',
    navAudit: 'Audit & IA',
    navTryNow: 'Essayer',
    heroEyebrow: 'ZÉRO SERVEUR • MOTEUR DE CONFIDENTIALITÉ 100% LOCAL',
    heroSubtitle:
      'Détectez, validez et masquez les données PII directement dans votre navigateur sans aucun transfert serveur.',
    heroInspiration:
      "Inspiré de l'armure légendaire de Karna (Kavach) — une protection locale inviolable pour vos données.",
    heroPrimaryCta: 'OUVRIR LE STUDIO',
    heroSecondaryCta: 'TESTER UN EXEMPLE',
    modeFull: 'Complet',
    modePartial: 'Partiel',
    modePseudonymize: 'Pseudonymiser',
    uploadLabel: 'Importer .txt/.csv',
    clearLabel: 'Effacer',
    copyLabel: 'Copier',
    copiedLabel: 'Copié',
    downloadLabel: 'Télécharger',
    auditJsonLabel: 'Audit JSON',
    activeLabel: 'actifs',
    flaggedLabel: 'signalés',
    inputBadge: 'ENTRÉE',
    rawStageTitle: 'Flux Source Brut',
    annotatedStream: 'Flux Annoté',
    directEditor: 'Éditeur Direct',
    findingsLabel: 'Détections',
    outputBadge: 'SORTIE',
    shieldedStageTitle: 'Registre Protégé',
    linesShielded: 'lignes protégées',
    safeLedger: 'registre sûr',
    auditTotalPii: 'Total PII',
    auditScanSpeed: 'Vitesse',
    auditActiveMode: 'Mode Actif',
    auditLuhnValidated: 'Validé Luhn',
    auditBreakdownTitle: 'Répartition par Entité',
    auditPseudoTitle: 'Table de Pseudonymisation',
    auditAdvisorTitle: 'KarnKavach • Conseiller DPDP / RGPD',
    auditAdvisorCta: 'Analyser le Risque avec Gemini AI (Métadonnées)',
    auditAdvisorAnalyzing: 'Analyse en cours...',
    auditPrivacyNotice:
      'Seuls les compteurs numériques sont envoyés — AUCUN texte brut ni PII ne quitte votre navigateur.',
    auditRiskRating: 'Niveau de Risque',
  },
  de: {
    navHome: 'Start',
    navSanitize: 'Bereinigen',
    navAudit: 'Audit & KI',
    navTryNow: 'Jetzt testen',
    heroEyebrow: 'ZERO-SERVER • 100% LOKALE DATENSCHUTZ-ENGINE',
    heroSubtitle:
      'Erkennen, prüfen und schwärzen Sie sensible PII-Daten direkt im Browser – ganz ohne Serverübertragung.',
    heroInspiration:
      'Benannt nach Karnas legendärer Schutzrüstung (Kavach) — lokaler Schutz für sensible Daten.',
    heroPrimaryCta: 'STUDIO ÖFFNEN',
    heroSecondaryCta: 'BEISPIEL LADEN',
    modeFull: 'Voll',
    modePartial: 'Teilweise',
    modePseudonymize: 'Pseudonym',
    uploadLabel: '.txt/.csv laden',
    clearLabel: 'Leeren',
    copyLabel: 'Kopieren',
    copiedLabel: 'Kopiert',
    downloadLabel: 'Export',
    auditJsonLabel: 'Audit JSON',
    activeLabel: 'aktiv',
    flaggedLabel: 'markiert',
    inputBadge: 'EINGABE',
    rawStageTitle: 'Rohdaten-Ansicht',
    annotatedStream: 'Annotierter Stream',
    directEditor: 'Direkt-Editor',
    findingsLabel: 'Treffer',
    outputBadge: 'AUSGABE',
    shieldedStageTitle: 'Geschütztes Ledger',
    linesShielded: 'Zeilen geschützt',
    safeLedger: 'sicheres Ledger',
    auditTotalPii: 'PII Gesamt',
    auditScanSpeed: 'Scan-Tempo',
    auditActiveMode: 'Aktiver Modus',
    auditLuhnValidated: 'Luhn Geprüft',
    auditBreakdownTitle: 'Aufschlüsselung nach Typ',
    auditPseudoTitle: 'Pseudonymisierungs-Tabelle',
    auditAdvisorTitle: 'KarnKavach • DPDP / DSGVO-Berater',
    auditAdvisorCta: 'Risiko mit Gemini AI prüfen (Nur Metadaten)',
    auditAdvisorAnalyzing: 'Analyse läuft...',
    auditPrivacyNotice:
      'Es werden nur aggregierte Zahlen gesendet — KEIN Rohtext und keine PII verlassen den Browser.',
    auditRiskRating: 'Risikostufe',
  },
  ar: {
    navHome: 'الرئيسية',
    navSanitize: 'تنقية البيانات',
    navAudit: 'التدقيق والذكاء',
    navTryNow: 'جرّب الآن',
    navMenuOpen: 'فتح القائمة',
    navMenuClose: 'إغلاق القائمة',
    heroEyebrow: 'بدون خادم • محرك خصوصية محلي 100% داخل المتصفح',
    heroSubtitle:
      'اكتشف البيانات الشخصية الحساسة وتحقق منها وأخفِها مباشرة داخل متصفحك دون أي إرسال للخوادم.',
    heroInspiration:
      'مستوحى من درع كارنا الأسطوري (كافاتش) — حماية محلية متينة لبياناتك الحساسة.',
    heroPrimaryCta: 'دخول استوديو التنقية',
    heroSecondaryCta: 'تجربة نموذج مباشر',
    heroCubeEyebrow: 'ستة أختام كشف منقوشة',
    heroCubeTitle: 'درع الأنماط والتحقق الدقيق',
    modeFull: 'إخفاء كامل',
    modePartial: 'إخفاء جزئي',
    modePseudonymize: 'تسمية مستعارة',
    uploadLabel: 'رفع .txt/.csv',
    clearLabel: 'مسح',
    copyLabel: 'نسخ',
    copiedLabel: 'تم النسخ',
    downloadLabel: 'تنزيل',
    auditJsonLabel: 'تقرير JSON',
    activeLabel: 'نشط',
    flaggedLabel: 'مرصود',
    inputBadge: 'الإدخال',
    rawStageTitle: 'منصة النص الأصلي',
    annotatedStream: 'العرض المُعلَّم',
    directEditor: 'المحرر المباشر',
    findingsLabel: 'النتائج',
    noPiiDetected: 'لم يتم رصد بيانات حساسة في النص',
    outputBadge: 'المخرجات',
    shieldedStageTitle: 'سجل المخرجات المحمي',
    linesShielded: 'أسطر محمية',
    safeLedger: 'سجل آمن',
    emptyLedger: 'سجل فارغ',
    auditTotalPii: 'إجمالي PII',
    auditScanSpeed: 'سرعة الفحص',
    auditActiveMode: 'الوضع النشط',
    auditLuhnValidated: 'تحقق Luhn',
    auditBreakdownTitle: 'التوزيع حسب نوع البيانات',
    auditPseudoTitle: 'جدول الأسماء المستعارة',
    auditAdvisorTitle: 'KarnKavach • مستشار الامتثال DPDP / GDPR',
    auditAdvisorCta: 'تحليل المخاطر عبر Gemini AI (البيانات الوصفية فقط)',
    auditAdvisorAnalyzing: 'جارٍ التحليل...',
    auditPrivacyNotice:
      'يتم إرسال الأعداد الرقمية فقط — لا يغادر أي نص خام أو بيانات شخصية متصفحك مطلقاً.',
    auditRiskRating: 'تصنيف المخاطر',
    auditOriginalToken: 'القيمة الأصلية',
    auditPlaceholder: 'البديل المتسق',
  },
};

export function getTranslations(lang: LanguageCode): TranslationBundle {
  if (lang === 'en') {
    return EN_TRANSLATIONS;
  }
  return {
    ...EN_TRANSLATIONS,
    ...DICTIONARIES[lang],
  };
}
