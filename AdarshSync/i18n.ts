// i18n.ts
export type LangCode = "en" | "hi" | "gu";

export const languages: { code: LangCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "gu", label: "ગુજરાતી" },
];

// Minimal translation dictionary — add more keys as you need.
export const translations: Record<LangCode, Record<string, string>> = {
  en: {
    titleLine1: "For Authorized Users Of Village, District,",
    titleLine2: "State & Ministry Only",
    loginId: "Login Id",
    password: "Password",
    show: "Show",
    hide: "Hide",
    forgot: "Forgot password ?",
    signIn: "Sign In",
    version: "v1.0.0",
    validation: "Please enter username and password",
    success: "Logged in!",
  },
  hi: {
    titleLine1: "ग्राम, जिला के अधिकृत उपयोगकर्ताओं के लिए,",
    titleLine2: "राज्य और मंत्रालय के लिए ही",
    loginId: "लॉगिन आईडी",
    password: "पासवर्ड",
    show: "दिखाएँ",
    hide: "छिपाएँ",
    forgot: "पासवर्ड भूल गए ?",
    signIn: "साइन इन",
    version: "संस्करण 1.0.0",
    validation: "कृपया उपयोगकर्ता नाम और पासवर्ड दर्ज करें",
    success: "लॉगिन सफल!",
  },
  gu: {
    titleLine1: "ગામ, જિલ્લાનાં અધિકૃત વપરાશકર્તાઓ માટે,",
    titleLine2: "રાજ્ય અને મંત્રાલય માટે જ",
    loginId: "લોગિન આઈડી",
    password: "પાસવર્ડ",
    show: "જુઓ",
    hide: "છુપાવો",
    forgot: "પાસવર્ડ ભૂલી ગયા ?",
    signIn: "સાઇન ઇન",
    version: "v1.0.0",
    validation: "કૃપયા યૂઝરનેમ અને પાસવર્ડ દાખલ કરો",
    success: "લૉગિન સફળ!",
  },
};

export function t(lang: LangCode, key: string) {
  return translations[lang]?.[key] ?? translations["en"][key] ?? key;
}
