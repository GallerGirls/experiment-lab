// Backend: Firebase when configured, otherwise an in-browser demo store.
// Both return data in the same shape so the pages don't care which is running.
(function () {
  const cfg = window.SITE_CONFIG || {};
  const MAX_FILES = cfg.MAX_FILES || 4;
  const MAX_VIDEO = (cfg.MAX_VIDEO_MB || 50) * 1024 * 1024;
  const MAX_SECONDS = cfg.MAX_VIDEO_SECONDS || 30;
  const PHOTO_PX = cfg.PHOTO_MAX_PX || 1600;
  const MAX_PHOTO = 10 * 1024 * 1024;
  const CONSENT_FORM_VERSION = "consent-v1-2026-12";
  const MAX_FORM_FILES = 10;
  const fileOf = (path) => path.split("/").pop();
  const galleryId = (subId, path) => subId + "_" + fileOf(path);

  // ---------- shared file prep: shrink photos, check videos ----------
  function videoDuration(file) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      const url = URL.createObjectURL(file);
      const done = (d) => { URL.revokeObjectURL(url); resolve(d); };
      v.preload = "metadata"; v.muted = true;
      v.onloadedmetadata = () => done(v.duration);
      v.onerror = () => done(NaN);
      setTimeout(() => done(NaN), 8000);
      v.src = url;
    });
  }
  async function shrinkPhoto(file) {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, PHOTO_PX / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(bmp, 0, 0, w, h);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.82));
      if (!blob) throw new Error("no blob");
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch (e) {
      // Some phones' photo formats can't be shrunk in every browser. Send the original if it's small enough.
      if (file.size > MAX_PHOTO) throw new Error(file.name + " couldn't be shrunk and is over 10 MB. Try taking a screenshot of it, or use a JPG.");
      return file;
    }
  }
  async function prepareFiles(files, onProgress) {
    if (files.length > MAX_FILES) throw new Error("Please attach " + MAX_FILES + " files or fewer.");
    const out = [];
    let i = 0;
    for (const f of files) {
      i++;
      const isImg = f.type.startsWith("image/"), isVid = f.type.startsWith("video/");
      if (!isImg && !isVid) throw new Error(f.name + " is not a photo or video.");
      if (isImg) { onProgress && onProgress("Shrinking photo " + i + "..."); out.push(await shrinkPhoto(f)); continue; }
      if (f.size > MAX_VIDEO) throw new Error(f.name + " is over " + (cfg.MAX_VIDEO_MB || 50) + " MB. Please trim it to " + MAX_SECONDS + " seconds or less.");
      const d = await videoDuration(f);
      if (d > MAX_SECONDS + 0.5) throw new Error(f.name + " is " + Math.round(d) + " seconds long. Please trim it to " + MAX_SECONDS + " seconds or less.");
      out.push(f);
    }
    return out;
  }
  function safeName(f) {
    const ext = (f.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    return Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  }
  // Blank out anything that looks like an email address or phone number before saving.
  function scrub(t) {
    if (!t) return t;
    return t.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[removed]")
            .replace(/(\+?\d[\d\s().-]{6,}\d)/g, (m) => (m.replace(/\D/g, "").length >= 7 ? "[removed]" : m));
  }
  const iso = (ts) => ts && ts.toDate ? ts.toDate().toISOString() : (ts || new Date().toISOString());

  // ---------------- Firebase ----------------
  function firebaseBackend() {
    const F = window.FB;
    const app = F.initializeApp(cfg.FIREBASE);
    if (cfg.RECAPTCHA_SITE_KEY) {
      try {
        const Provider = cfg.RECAPTCHA_TYPE === "v3" ? F.ReCaptchaV3Provider : F.ReCaptchaEnterpriseProvider;
        F.initializeAppCheck(app, { provider: new Provider(cfg.RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled: true });
      }
      catch (e) { console.warn("App Check not started", e); }
    }
    const auth = F.getAuth(app), db = F.getFirestore(app), storage = F.getStorage(app);
    let cache = null;

    function shape(id, d) {
      return {
        id, experiment: d.experiment, worked: d.worked, rating: d.rating,
        results: d.results, hard_part: d.hardPart, improve: d.improve,
        status: d.status, admin_note: d.adminNote, created_at: iso(d.createdAt), owner_id: d.ownerId,
        kids: { nickname: d.kidNickname, age_range: d.kidAge },
        share_ok: !!d.shareOk, photo_mode: d.photoMode || ((d.media || []).length ? "no-faces" : "none"),
        profiles: { full_name: d.ownerName, role: d.ownerRole, org_name: d.ownerOrg },
        submission_media: (d.media || []).map(m => ({ path: m.path, mime: m.mime, size_bytes: m.size }))
      };
    }
    async function currentUser() {
      await auth.authStateReady();
      const u = auth.currentUser;
      if (!u) { cache = null; return null; }
      if (!cache || cache.id !== u.uid) {
        const [p, a] = await Promise.all([
          F.getDoc(F.doc(db, "users", u.uid)).catch(() => null),
          F.getDoc(F.doc(db, "admins", u.uid)).catch(() => null)
        ]);
        const pd = p && p.exists() ? p.data() : {};
        cache = { id: u.uid, profile: { full_name: pd.fullName || "", role: pd.role || "parent", org_name: pd.orgName || null, is_admin: !!(a && a.exists()) } };
      }
      return { id: u.uid, email: u.email, emailVerified: u.emailVerified, profile: cache.profile };
    }
    async function mySubs(uid) {
      const snap = await F.getDocs(F.query(F.collection(db, "submissions"), F.where("ownerId", "==", uid)));
      return snap.docs.map(d => shape(d.id, d.data())).sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    async function galleryDocsFor(subId, ownerId) {
      const cons = [F.where("submissionId", "==", subId)];
      if (ownerId) cons.push(F.where("ownerId", "==", ownerId));
      return (await F.getDocs(F.query(F.collection(db, "gallery"), ...cons))).docs;
    }
    async function removeSub(s) {
      for (const g of await galleryDocsFor(s.id, auth.currentUser.uid === s.owner_id ? s.owner_id : null)) await F.deleteDoc(g.ref);
      for (const m of s.submission_media || []) {
        await F.deleteObject(F.ref(storage, m.path)).catch(e => { if (e.code !== "storage/object-not-found") throw e; });
      }
      await F.deleteDoc(F.doc(db, "submissions", s.id));
    }
    const shapePublic = (id, d) => ({
      id, source: "public", experiment: d.experiment, worked: d.worked, rating: d.rating,
      results: d.results, hard_part: d.hardPart, improve: d.improve, status: d.status, admin_note: d.adminNote,
      created_at: iso(d.createdAt), owner_id: null, stem_name: d.stemName || null, kids: { nickname: d.stemName || null, age_range: d.ageRange }, profiles: null,
      submission_media: [], photo_mode: "none", share_ok: false
    });
    const delFile = (path) => F.deleteObject(F.ref(storage, path)).catch(e => { if (e.code !== "storage/object-not-found") throw e; });
    const shapeConsent = (uid, d) => d ? {
      uid, signer: d.signerName, signed_at: iso(d.signedAt), places: d.places || [], form_paths: d.formPaths || [],
      verified_at: d.verifiedAt ? iso(d.verifiedAt) : null, withdrawn_at: d.withdrawnAt ? iso(d.withdrawnAt) : null
    } : null;
    async function getConsent(uid) {
      const snap = await F.getDoc(F.doc(db, "consents", uid));
      return snap.exists() ? shapeConsent(uid, snap.data()) : null;
    }
    const consentOk = (c) => !!(c && c.verified_at && !c.withdrawn_at);
    async function deleteConsent(uid) {
      const c = await getConsent(uid);
      if (!c) return;
      for (const p of c.form_paths) await delFile(p);
      await F.deleteDoc(F.doc(db, "consents", uid));
    }
    const friendly = (e) => {
      const map = {
        "auth/email-already-in-use": "That email already has an account. Try logging in.",
        "auth/invalid-credential": "Wrong email or password.",
        "auth/wrong-password": "Wrong password.",
        "auth/weak-password": "Use a password with at least 8 characters.",
        "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
        "permission-denied": "That wasn't allowed. If you just verified your email, click \"I've verified\" on My account first."
      };
      return new Error(map[e.code] || e.message);
    };
    const wrap = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { throw friendly(e); } };

    return {
      demo: false,
      currentUser,
      onAuthChange(cb) { F.onAuthStateChanged(auth, () => { cache = null; cb(); }); },
      signUp: wrap(async ({ email, password, fullName, role, orgName }) => {
        const cred = await F.createUserWithEmailAndPassword(auth, email, password);
        await F.updateProfile(cred.user, { displayName: fullName.split(" ")[0] }).catch(() => {}); // so the email says "Hello Pat,"
        await F.setDoc(F.doc(db, "users", cred.user.uid), {
          fullName, role, orgName: orgName || null, consent: true,
          consentVersion: cfg.CONSENT_VERSION, consentAt: F.serverTimestamp()
        });
        await F.sendEmailVerification(cred.user, { url: location.origin + location.pathname + "#/account" });
        cache = null;
        return { needsConfirm: true };
      }),
      signIn: wrap(async (email, password) => { await F.signInWithEmailAndPassword(auth, email, password); }),
      async signOut() { await F.signOut(auth); cache = null; },
      resetPassword: wrap(async (email) => { await F.sendPasswordResetEmail(auth, email, { url: location.origin + location.pathname + "#/login" }); }),
      async updatePassword() { throw new Error("Use the link in your password reset email."); },
      resendVerification: wrap(async () => { await F.sendEmailVerification(auth.currentUser, { url: location.origin + location.pathname + "#/account" }); }),
      async refreshVerified() {
        await F.reload(auth.currentUser);
        await auth.currentUser.getIdToken(true); // so the security rules see the new "verified" status
        cache = null;
        return auth.currentUser.emailVerified;
      },
      listKids: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "users", auth.currentUser.uid, "kids"));
        return snap.docs.map(d => ({ id: d.id, nickname: d.data().nickname, age_range: d.data().ageRange, created_at: iso(d.data().createdAt) }))
          .sort((a, b) => a.created_at.localeCompare(b.created_at));
      }),
      addKid: wrap(async (nickname, ageRange) => {
        await F.addDoc(F.collection(db, "users", auth.currentUser.uid, "kids"), { nickname, ageRange, createdAt: F.serverTimestamp() });
      }),
      removeKid: wrap(async (id) => { await F.deleteDoc(F.doc(db, "users", auth.currentUser.uid, "kids", id)); }),
      createSubmission: wrap(async (fields, files, onProgress) => {
        const user = await currentUser();
        const mode = files.length ? (fields.photo_mode === "star" ? "star" : "no-faces") : "none";
        if (mode === "star" && !consentOk(await getConsent(user.id))) throw new Error("Starring with faces needs a parent consent form on file. Choose photos without faces for now, or set up consent on My account.");
        const ready = await prepareFiles(files, onProgress);
        const subRef = F.doc(F.collection(db, "submissions"));
        const media = [];
        let i = 0;
        for (const f of ready) {
          i++;
          const path = "uploads/" + user.id + "/" + subRef.id + "/" + (mode === "star" ? "star-" : "nf-") + safeName(f);
          await new Promise((res, rej) => {
            const task = F.uploadBytesResumable(F.ref(storage, path), f, { contentType: f.type });
            task.on("state_changed",
              (s) => onProgress && onProgress("Uploading " + i + " of " + ready.length + " (" + Math.round(100 * s.bytesTransferred / s.totalBytes) + "%)"),
              rej, res);
          });
          media.push({ path, mime: f.type, size: f.size });
        }
        const kidDoc = fields.kid_id ? await F.getDoc(F.doc(db, "users", user.id, "kids", fields.kid_id)) : null;
        const kid = kidDoc && kidDoc.exists() ? kidDoc.data() : {};
        await F.setDoc(subRef, {
          ownerId: user.id, ownerName: user.profile.full_name, ownerRole: user.profile.role, ownerOrg: user.profile.org_name || null,
          kidNickname: kid.nickname || null, kidAge: kid.ageRange || null,
          experiment: fields.experiment, worked: fields.worked, rating: fields.rating,
          results: fields.results, hardPart: fields.hard_part, improve: fields.improve,
          media, status: "new", adminNote: null, createdAt: F.serverTimestamp(),
          photoMode: mode, shareOk: !!(mode !== "none" && fields.share_ok)
        });
        return { id: subRef.id };
      }),
      listMySubmissions: wrap(async () => mySubs(auth.currentUser.uid)),
      deleteSubmission: wrap(removeSub),
      deleteAccount: wrap(async (password) => {
        const u = auth.currentUser;
        await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, password));
        for (const s of await mySubs(u.uid)) await removeSub(s);
        const kids = await F.getDocs(F.collection(db, "users", u.uid, "kids"));
        for (const k of kids.docs) await F.deleteDoc(k.ref);
        await deleteConsent(u.uid);
        await F.deleteDoc(F.doc(db, "users", u.uid));
        await F.deleteUser(u);
        cache = null;
      }),
      sheetUrl: async (expId) => "sheets/" + expId + ".pdf",
      mediaUrl: async (path) => F.getDownloadURL(F.ref(storage, path)),
      removeMedia: wrap(async (path, subId) => {
        if (subId) await F.deleteDoc(F.doc(db, "gallery", galleryId(subId, path))).catch(() => {});
        await F.deleteObject(F.ref(storage, path)).catch(e => { if (e.code !== "storage/object-not-found") throw e; });
      }),
      getMyConsent: wrap(async () => getConsent(auth.currentUser.uid)),
      submitConsent: wrap(async (signer, places, formFiles, onProgress) => {
        const uid = auth.currentUser.uid;
        if (!formFiles.length) throw new Error("Upload a photo or scan of the signed form.");
        if (formFiles.length > MAX_FORM_FILES) throw new Error("Please upload " + MAX_FORM_FILES + " forms or fewer at a time.");
        await deleteConsent(uid); // replaces a form that's waiting, or one that was taken back
        const paths = [];
        let i = 0;
        for (const f of formFiles) {
          i++;
          if (!(f.type.startsWith("image/") || f.type === "application/pdf")) throw new Error(f.name + " must be a photo or a PDF.");
          const rf = f.type.startsWith("image/") ? await shrinkPhoto(f) : f;
          if (rf.size > MAX_PHOTO) throw new Error(f.name + " is over 10 MB. Try a smaller photo or scan.");
          const path = "uploads/" + uid + "/consent/consent-form-" + safeName(rf);
          onProgress && onProgress("Uploading form " + i + " of " + formFiles.length + "...");
          await new Promise((res, rej) => F.uploadBytesResumable(F.ref(storage, path), rf, { contentType: rf.type }).on("state_changed", null, rej, res));
          paths.push(path);
        }
        await F.setDoc(F.doc(db, "consents", uid), {
          signerName: signer, places, version: CONSENT_FORM_VERSION, formPaths: paths,
          signedAt: F.serverTimestamp(), verifiedAt: null, withdrawnAt: null
        });
      }),
      withdrawConsent: wrap(async () => {
        const uid = auth.currentUser.uid;
        await F.updateDoc(F.doc(db, "consents", uid), { withdrawnAt: F.serverTimestamp() });
        const g = await F.getDocs(F.query(F.collection(db, "gallery"), F.where("ownerId", "==", uid)));
        for (const d of g.docs) await F.deleteDoc(d.ref);
        for (const s of await mySubs(uid)) for (const m of s.submission_media || []) await delFile(m.path);
      }),
      listConsents: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "consents"));
        const out = [];
        for (const d of snap.docs) {
          const c = shapeConsent(d.id, d.data());
          const u = await F.getDoc(F.doc(db, "users", d.id)).catch(() => null);
          const ud = u && u.exists() ? u.data() : {};
          c.account = { full_name: ud.fullName || "", role: ud.role || "", org_name: ud.orgName || null };
          out.push(c);
        }
        return out.sort((a, b) => b.signed_at.localeCompare(a.signed_at));
      }),
      verifyConsent: wrap(async (uid) => { await F.updateDoc(F.doc(db, "consents", uid), { verifiedAt: F.serverTimestamp() }); }),
      deleteSubmissionAsAdmin: wrap(async (s) => removeSub(s)),
      listGallery: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "gallery"));
        const items = snap.docs.map(d => ({ id: d.id, ...d.data(), added_at: iso(d.data().addedAt) }));
        items.sort((a, b) => b.added_at.localeCompare(a.added_at));
        for (const it of items) it.url = await F.getDownloadURL(F.ref(storage, it.path)).catch(() => null);
        return items.filter(it => it.url);
      }),
      addToGallery: wrap(async (s, m) => {
        await F.setDoc(F.doc(db, "gallery", galleryId(s.id, m.path)), {
          submissionId: s.id, ownerId: s.owner_id, path: m.path, mime: m.mime,
          experiment: s.experiment, kidAge: (s.kids && s.kids.age_range) || null, addedAt: F.serverTimestamp()
        });
      }),
      removeFromGallery: wrap(async (s, m) => { await F.deleteDoc(F.doc(db, "gallery", galleryId(s.id, m.path))); }),
      listAllSubmissions: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "submissions"));
        return snap.docs.map(d => shape(d.id, d.data())).sort((a, b) => b.created_at.localeCompare(a.created_at));
      }),
      setStatus: wrap(async (id, status, note, isPublic) => { await F.updateDoc(F.doc(db, isPublic ? "publicFeedback" : "submissions", id), { status, adminNote: note || null }); }),
      sendPublicFeedback: wrap(async (f) => {
        await F.addDoc(F.collection(db, "publicFeedback"), {
          stemName: f.stem_name, experiment: f.experiment, ageRange: f.age_range || null, worked: f.worked, rating: f.rating,
          results: scrub(f.results), hardPart: scrub(f.hard_part), improve: scrub(f.improve),
          status: "new", adminNote: null, createdAt: F.serverTimestamp()
        });
      }),
      listPublicFeedback: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "publicFeedback"));
        return snap.docs.map(d => shapePublic(d.id, d.data()));
      }),
      deletePublicFeedback: wrap(async (id) => { await F.deleteDoc(F.doc(db, "publicFeedback", id)); }),
      // ---- reader survey (anonymous, no account) ----
      sendSurvey: wrap(async (r) => {
        await F.addDoc(F.collection(db, "surveyResponses"), {
          anonId: r.anonId, section: r.section, answers: r.answers, reverse: r.reverse,
          role: r.role || null, age: r.age || null, preview: !!r.preview, v: 1, createdAt: F.serverTimestamp()
        });
      }),
      listSurvey: wrap(async () => {
        const snap = await F.getDocs(F.collection(db, "surveyResponses"));
        return snap.docs.map(d => { const x = d.data(); return Object.assign({ id: d.id }, x, { created_at: x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toISOString() : new Date().toISOString() }); });
      }),
      deleteSurvey: wrap(async (id) => { await F.deleteDoc(F.doc(db, "surveyResponses", id)); })
    };
  }

  // ---------------- Demo (browser only) ----------------
  function demoBackend() {
    const KEY = "bqbf-demo-v3";
    const blobs = {};
    let mem = null;
    const listeners = [];
    function load() {
      if (mem) return mem;
      try { mem = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { mem = null; }
      mem = mem || { users: [], session: null, kids: [], subs: [], media: [], consents: {}, gallery: [] };
      mem.consents = mem.consents || {}; mem.gallery = mem.gallery || []; mem.publicFb = mem.publicFb || [];
      return mem;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* preview only */ } }
    const id = () => Math.random().toString(36).slice(2, 10);
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const fire = () => listeners.forEach(cb => cb());
    function expand(s) {
      const d = load();
      const kid = d.kids.find(k => k.id === s.kid_id);
      const owner = d.users.find(u => u.id === s.owner_id);
      return Object.assign({}, s, {
        kids: kid ? { nickname: kid.nickname, age_range: kid.age_range } : { nickname: s.kidNick || null, age_range: null },
        profiles: owner ? owner.profile : null,
        submission_media: d.media.filter(m => m.submission_id === s.id)
      });
    }
    const api = {
      demo: true,
      async currentUser() {
        const d = load(); const u = d.users.find(x => x.id === d.session);
        return u ? { id: u.id, email: u.email, emailVerified: true, profile: u.profile } : null;
      },
      onAuthChange(cb) { listeners.push(cb); },
      async signUp({ email, password, fullName, role, orgName }) {
        const d = load(); await wait(200);
        if (d.users.some(u => u.email === email)) throw new Error("That email already has an account. Try logging in.");
        const u = { id: id(), email, password, profile: { full_name: fullName, role, org_name: orgName || null, is_admin: true } };
        d.users.push(u); d.session = u.id; save(); fire();
        return { needsConfirm: false };
      },
      async signIn(email, password) {
        const d = load(); await wait(200);
        const u = d.users.find(x => x.email === email && x.password === password);
        if (!u) throw new Error("Wrong email or password.");
        d.session = u.id; save(); fire();
      },
      async signOut() { load().session = null; save(); fire(); },
      async resetPassword() { await wait(200); },
      async updatePassword() { await wait(200); },
      async resendVerification() { await wait(200); },
      async refreshVerified() { return true; },
      async listKids() { const d = load(); return d.kids.filter(k => k.owner_id === d.session); },
      async addKid(nickname, ageRange) { const d = load(); d.kids.push({ id: id(), owner_id: d.session, nickname, age_range: ageRange, created_at: new Date().toISOString() }); save(); },
      async removeKid(kid) { const d = load(); d.kids = d.kids.filter(k => k.id !== kid); save(); },
      async createSubmission(fields, files, onProgress) {
        const d = load();
        const c = d.consents[d.session];
        const mode = files.length ? (fields.photo_mode === "star" ? "star" : "no-faces") : "none";
        if (mode === "star" && !(c && c.verified_at && !c.withdrawn_at)) throw new Error("Starring with faces needs a parent consent form on file. Choose photos without faces for now, or set up consent on My account.");
        const ready = await prepareFiles(files, onProgress);
        const kid = d.kids.find(k => k.id === fields.kid_id);
        const sub = Object.assign({ id: id(), owner_id: d.session, status: "new", admin_note: null, created_at: new Date().toISOString(), kidNick: kid && kid.nickname }, fields,
          { photo_mode: mode, share_ok: !!(mode !== "none" && fields.share_ok) });
        d.subs.unshift(sub);
        let i = 0;
        for (const f of ready) {
          i++; onProgress && onProgress("Uploading " + i + " of " + ready.length + "..."); await wait(250);
          const path = "uploads/" + d.session + "/" + sub.id + "/" + (mode === "star" ? "star-" : "nf-") + safeName(f);
          blobs[path] = URL.createObjectURL(f);
          d.media.push({ id: id(), submission_id: sub.id, path, mime: f.type, size_bytes: f.size });
        }
        save(); return sub;
      },
      async listMySubmissions() { const d = load(); return d.subs.filter(s => s.owner_id === d.session).map(expand); },
      async deleteSubmission(sub) { const d = load(); d.gallery = (d.gallery || []).filter(g => g.submissionId !== sub.id); d.subs = d.subs.filter(s => s.id !== sub.id); d.media = d.media.filter(m => m.submission_id !== sub.id); save(); },
      async deleteAccount(password) {
        const d = load(); const u = d.users.find(x => x.id === d.session);
        if (!u || u.password !== password) throw new Error("Wrong password.");
        const mine = d.subs.filter(s => s.owner_id === u.id).map(s => s.id);
        d.media = d.media.filter(m => !mine.includes(m.submission_id));
        d.subs = d.subs.filter(s => s.owner_id !== u.id);
        d.kids = d.kids.filter(k => k.owner_id !== u.id);
        delete d.consents[u.id]; d.gallery = d.gallery.filter(g => g.ownerId !== u.id);
        d.users = d.users.filter(x => x.id !== u.id);
        d.session = null; save(); fire();
      },
      async sheetUrl(expId) { return "sheets/" + expId + ".pdf"; },
      async mediaUrl(path) { return blobs[path] || null; },
      async removeMedia(path, subId) { delete blobs[path]; const d = load(); d.gallery = (d.gallery || []).filter(g => g.path !== path); save(); },
      async getMyConsent() { const d = load(); return d.consents[d.session] || null; },
      async submitConsent(signer, places, formFiles) {
        if (!formFiles.length) throw new Error("Upload a photo or scan of the signed form.");
        const d = load(); const paths = [];
        for (const f of formFiles) { const p = "uploads/" + d.session + "/consent/consent-form-" + safeName(f); blobs[p] = URL.createObjectURL(f); paths.push(p); }
        d.consents[d.session] = { uid: d.session, signer, places, form_paths: paths, signed_at: new Date().toISOString(), verified_at: null, withdrawn_at: null };
        save();
      },
      async withdrawConsent() {
        const d = load(); const c = d.consents[d.session]; if (c) c.withdrawn_at = new Date().toISOString();
        d.gallery = d.gallery.filter(g => g.ownerId !== d.session);
        const mine = d.subs.filter(s => s.owner_id === d.session).map(s => s.id);
        d.media.filter(m => mine.includes(m.submission_id)).forEach(m => delete blobs[m.path]);
        save();
      },
      async listConsents() {
        const d = load();
        return Object.values(d.consents).map(c => { const u = d.users.find(x => x.id === c.uid); return Object.assign({}, c, { account: u ? u.profile : {} }); });
      },
      async verifyConsent(uid) { const d = load(); if (d.consents[uid]) { d.consents[uid].verified_at = new Date().toISOString(); save(); } },
      async deleteSubmissionAsAdmin(sub) { return this.deleteSubmission(sub); },
      async listGallery() { const d = load(); return (d.gallery || []).map(g => Object.assign({}, g, { url: blobs[g.path] || null })).filter(g => g.url); },
      async addToGallery(s, m) { const d = load(); d.gallery = d.gallery || []; d.gallery.unshift({ id: galleryId(s.id, m.path), submissionId: s.id, ownerId: s.owner_id, path: m.path, mime: m.mime, experiment: s.experiment, kidAge: s.kids && s.kids.age_range, added_at: new Date().toISOString() }); save(); },
      async removeFromGallery(s, m) { const d = load(); d.gallery = (d.gallery || []).filter(g => g.id !== galleryId(s.id, m.path)); save(); },
      async listAllSubmissions() { return load().subs.map(expand); },
      async setStatus(sid, status, note, isPublic) { const d = load(); const s = (isPublic ? d.publicFb : d.subs).find(x => x.id === sid); if (s) { s.status = status; s.admin_note = note; save(); } },
      async sendPublicFeedback(f) {
        const d = load(); await wait(200);
        d.publicFb.unshift({ id: id(), source: "public", stem_name: f.stem_name, experiment: f.experiment, worked: f.worked, rating: f.rating,
          results: scrub(f.results), hard_part: scrub(f.hard_part), improve: scrub(f.improve), status: "new", admin_note: null,
          created_at: new Date().toISOString(), owner_id: null, kids: { nickname: f.stem_name, age_range: f.age_range || null }, profiles: null,
          submission_media: [], photo_mode: "none", share_ok: false });
        save();
      },
      async listPublicFeedback() { return load().publicFb.slice(); },
      async deletePublicFeedback(pid) { const d = load(); d.publicFb = d.publicFb.filter(x => x.id !== pid); save(); },
      async sendSurvey(r) { const d = load(); d.survey = d.survey || []; await wait(150); d.survey.push(Object.assign({ id: id(), created_at: new Date().toISOString(), v: 1 }, r, { preview: !!r.preview })); save(); },
      async listSurvey() { return (load().survey || []).slice(); },
      async deleteSurvey(sid) { const d = load(); d.survey = (d.survey || []).filter(x => x.id !== sid); save(); }
    };
    return api;
  }

  const ready = cfg.FIREBASE && cfg.FIREBASE.apiKey && window.FB;
  window.Backend = ready ? firebaseBackend() : demoBackend();
  window.Backend.limits = { MAX_FILES, MAX_VIDEO, MAX_SECONDS };
  window.Backend.galleryId = galleryId;
  window.Backend.scrub = scrub;
})();
