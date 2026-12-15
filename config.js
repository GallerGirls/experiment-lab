// Site settings.
//
// FIREBASE: paste the "firebaseConfig" values from your Firebase project here
// (Firebase console > Project settings > Your apps > Web app).
// These values are NOT secret. Every Firebase website shows them to visitors.
// What protects the data is the security rules in firestore.rules and storage.rules.
// Never put a password, a service account file, or any "private key" in this file.
//
// While FIREBASE.apiKey is empty, the site runs in DEMO MODE: it works in your
// browser for previewing, but nothing is saved anywhere and nobody else sees it.
window.SITE_CONFIG = {
  FIREBASE: {
    apiKey: "AIzaSyDXnqH_H7-91o8d3_2mk0aJdMGky8H2odA",
    authDomain: "galler-girls-lab.firebaseapp.com",
    projectId: "galler-girls-lab",
    storageBucket: "galler-girls-lab.firebasestorage.app",
    messagingSenderId: "396581331295",
    appId: "1:396581331295:web:d0b2bfb3e6bc90723616ea"
  },
  CONTACT_EMAIL: "support@gallergirls.com",
  SITE_NAME: "Big Questions, Bright Futures Experiment Lab",
  CONSENT_VERSION: "v5-2026-12",

  // Who runs the site. COPPA asks the privacy notice to list a mailing address and phone number.
  // A P.O. box or a business phone line is fine. Leave blank until you have them.
  OPERATOR_NAME: "The Galler Girls",
  CONTACT_ADDRESS: "",
  CONTACT_PHONE: "",

  // How long feedback, photos, and videos are kept before they're deleted.
  RETENTION_YEARS: 2,

  // Spam protection for the no-login feedback form (Firebase App Check with reCAPTCHA).
  // Paste the reCAPTCHA *site key* here (it's public). A secret key, if you have one, goes only in Firebase.
  // RECAPTCHA_TYPE is "enterprise" for a key made in Google Cloud's reCAPTCHA page, or "v3" for a classic v3 key.
  RECAPTCHA_SITE_KEY: "6LeMY0AuAAAAAH-h9j3Kp0viZRtZG5ouxktQFRFM",
  RECAPTCHA_TYPE: "enterprise",

  // Reader survey for The Tessera Files. A section opens to the public only when its id is in this list.
  // Ids: "file0", "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "final". The About You page opens with the first one.
  // Open a chapter's survey only once that revised chapter is live. Test anytime at #/survey/preview.
  SURVEY_LIVE: ["file0", "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "final"],

  // Upload limits (the security rules enforce the same limits on the server)
  MAX_FILES: 4,
  MAX_VIDEO_MB: 50,
  MAX_VIDEO_SECONDS: 30,
  PHOTO_MAX_PX: 1600
};
