/* ─── i18n ─────────────────────────────────────────────────────────────── */
const TRANSLATIONS = {
  en: {
    appName:"WheatGuard AI", tagline:"Intelligent Wheat Disease Diagnosis",
    signIn:"Sign In", signUp:"Create Account", register:"Register",
    username:"Username", password:"Password", confirmPassword:"Confirm Password",
    noAccount:"Don't have an account?", hasAccount:"Already have an account?",
    passwordHint:"Min 8 chars: 1 uppercase, 1 lowercase, 1 number",
    uploadImage:"Upload Image", takePhoto:"Take Photo", orText:"or",
    diagnose:"Diagnose", diagnosisTitle:"Upload Wheat Image",
    diagnosisDesc:"Upload or capture a photo of wheat leaves for disease detection",
    history:"History", logout:"Logout", dashboard:"Dashboard",
    healthy:"Healthy", diseased:"Diseased",
    diseaseName:"Disease Name", precautions:"Precautions", curingMethods:"Curing Methods",
    noHistory:"No diagnosis history yet", searchHistory:"Search history…",
    analyzing:"Analyzing image…", selectLanguage:"Language",
    welcomeBack:"Welcome back", getStarted:"Get started by uploading a wheat image",
    passwordMismatch:"Passwords do not match", passwordWeak:"Password does not meet requirements",
    usernameRequired:"Username is required", loginFailed:"Invalid username or password",
    dragDrop:"Drag & drop an image here", supportedFormats:"JPG, PNG, WEBP up to 10MB",
    back:"Back", confidence:"Confidence", cvAnalysis:"Image Analysis",
    modelMetrics:"Model Metrics", accuracy:"Accuracy", precision:"Precision",
    recall:"Recall", f1:"F1 Score",
    pwUpper:"Uppercase letter", pwLower:"Lowercase letter", pwDigit:"Number", pwLen:"8+ characters",
  },
  kn: {
    appName:"ವೀಟ್‌ಗಾರ್ಡ್ AI", tagline:"ಬುದ್ಧಿವಂತ ಗೋಧಿ ರೋಗ ನಿರ್ಣಯ",
    signIn:"ಸೈನ್ ಇನ್", signUp:"ಖಾತೆ ರಚಿಸಿ", register:"ನೋಂದಣಿ",
    username:"ಬಳಕೆದಾರ ಹೆಸರು", password:"ಪಾಸ್‌ವರ್ಡ್",
    confirmPassword:"ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
    noAccount:"ಖಾತೆ ಇಲ್ಲವೇ?", hasAccount:"ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?",
    passwordHint:"ಕನಿಷ್ಠ 8 ಅಕ್ಷರ: 1 ದೊಡ್ಡ, 1 ಸಣ್ಣ, 1 ಸಂಖ್ಯೆ",
    uploadImage:"ಚಿತ್ರ ಅಪ್‌ಲೋಡ್", takePhoto:"ಫೋಟೋ ತೆಗೆಯಿರಿ", orText:"ಅಥವಾ",
    diagnose:"ರೋಗ ನಿರ್ಣಯ", diagnosisTitle:"ಗೋಧಿ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್",
    diagnosisDesc:"ರೋಗ ಪತ್ತೆಗಾಗಿ ಗೋಧಿ ಎಲೆಗಳ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    history:"ಇತಿಹಾಸ", logout:"ಲಾಗ್ ಔಟ್", dashboard:"ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    healthy:"ಆರೋಗ್ಯಕರ", diseased:"ರೋಗಗ್ರಸ್ತ",
    diseaseName:"ರೋಗದ ಹೆಸರು", precautions:"ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು",
    curingMethods:"ಚಿಕಿತ್ಸೆ ವಿಧಾನಗಳು",
    noHistory:"ಇನ್ನೂ ರೋಗ ನಿರ್ಣಯ ಇತಿಹಾಸ ಇಲ್ಲ", searchHistory:"ಇತಿಹಾಸ ಹುಡುಕಿ",
    analyzing:"ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ…", selectLanguage:"ಭಾಷೆ",
    welcomeBack:"ಮರಳಿ ಸ್ವಾಗತ", getStarted:"ಗೋಧಿ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    passwordMismatch:"ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಾಣಿಕೆಯಾಗಿಲ್ಲ",
    passwordWeak:"ಪಾಸ್‌ವರ್ಡ್ ಅವಶ್ಯಕತೆಗಳನ್ನು ಪೂರೈಸುವುದಿಲ್ಲ",
    usernameRequired:"ಬಳಕೆದಾರ ಹೆಸರು ಅಗತ್ಯ", loginFailed:"ತಪ್ಪಾದ ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್",
    dragDrop:"ಇಲ್ಲಿ ಚಿತ್ರ ಎಳೆದು ಬಿಡಿ", supportedFormats:"JPG, PNG, WEBP 10MB ವರೆಗೆ",
    back:"ಹಿಂದೆ", confidence:"ವಿಶ್ವಾಸ", cvAnalysis:"ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ",
    modelMetrics:"ಮಾದರಿ ಮೆಟ್ರಿಕ್ಸ್", accuracy:"ನಿಖರತೆ", precision:"ನಿಖರತೆ",
    recall:"ಮರುಕ", f1:"F1 ಅಂಕ",
    pwUpper:"ದೊಡ್ಡಕ್ಷರ", pwLower:"ಸಣ್ಣಕ್ಷರ", pwDigit:"ಸಂಖ್ಯೆ", pwLen:"8+ ಅಕ್ಷರಗಳು",
  },
  hi: {
    appName:"व्हीटगार्ड AI", tagline:"बुद्धिमान गेहूं रोग निदान",
    signIn:"साइन इन", signUp:"खाता बनाएं", register:"रजिस्टर",
    username:"उपयोगकर्ता नाम", password:"पासवर्ड",
    confirmPassword:"पासवर्ड की पुष्टि करें",
    noAccount:"खाता नहीं है?", hasAccount:"पहले से खाता है?",
    passwordHint:"न्यूनतम 8 अक्षर: 1 बड़ा, 1 छोटा, 1 अंक",
    uploadImage:"छवि अपलोड करें", takePhoto:"फ़ोटो लें", orText:"या",
    diagnose:"निदान करें", diagnosisTitle:"गेहूं की छवि अपलोड करें",
    diagnosisDesc:"रोग का पता लगाने के लिए गेहूं की पत्तियों की फ़ोटो अपलोड करें",
    history:"इतिहास", logout:"लॉगआउट", dashboard:"डैशबोर्ड",
    healthy:"स्वस्थ", diseased:"रोगग्रस्त",
    diseaseName:"रोग का नाम", precautions:"सावधानियाँ",
    curingMethods:"उपचार के तरीके",
    noHistory:"अभी तक कोई निदान इतिहास नहीं", searchHistory:"इतिहास खोजें",
    analyzing:"छवि का विश्लेषण…", selectLanguage:"भाषा",
    welcomeBack:"वापसी पर स्वागत", getStarted:"गेहूं की छवि अपलोड करके शुरू करें",
    passwordMismatch:"पासवर्ड मेल नहीं खाते",
    passwordWeak:"पासवर्ड आवश्यकताओं को पूरा नहीं करता",
    usernameRequired:"उपयोगकर्ता नाम आवश्यक है",
    loginFailed:"अमान्य उपयोगकर्ता नाम या पासवर्ड",
    dragDrop:"यहां छवि खींचें और छोड़ें", supportedFormats:"JPG, PNG, WEBP 10MB तक",
    back:"वापस", confidence:"विश्वास", cvAnalysis:"छवि विश्लेषण",
    modelMetrics:"मॉडल मेट्रिक्स", accuracy:"सटीकता", precision:"परिशुद्धता",
    recall:"रिकॉल", f1:"F1 स्कोर",
    pwUpper:"बड़ा अक्षर", pwLower:"छोटा अक्षर", pwDigit:"अंक", pwLen:"8+ अक्षर",
  },
};

let currentLang = localStorage.getItem('wg-lang') || 'en';

function t(key) {
  return (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[key] || key;
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('wg-lang', lang);
  applyI18n();
  // Sync language with server
  fetch('/api/language', {
    method:'POST', credentials:'include',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({language: lang})
  }).catch(() => {});
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  // Highlight active lang button
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim().toLowerCase() === currentLang
      || (currentLang==='kn' && btn.textContent.includes('ಕ'))
      || (currentLang==='hi' && btn.textContent.includes('हि')));
  });
}

// Apply on load
document.addEventListener('DOMContentLoaded', applyI18n);
