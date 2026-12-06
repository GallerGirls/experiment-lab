// Backend: Firebase when configured, otherwise an in-browser demo store.
// Both return data in the same shape so the pages don't care which is running.
(function () {
  const cfg = window.SITE_CONFIG || {};
  const MAX_FILES = cfg.MAX_FILES || 4;
  const MAX_VIDEO = (cfg.MAX_VIDEO_MB || 50) * 1024 * 1024;
  const MAX_SECONDS = cfg.MAX_VIDEO_SECONDS || 30;
  const PHOTO_PX = cfg.PHOTO_MAX_PX || 1600;
  const MAX_PHOTO = 10 * 1024 * 1024;
  const RELEASE_VERSION = "release-v2-2026-12";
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
  const iso = (ts) => ts && ts.toDate ? ts.toDate().toISOString() : (ts || new Date().toISOString());

  // ---------------- Firebase ----------------
  function firebaseBackend() {
    const F = window.FB;
    const app = F.initializeApp(cfg.FIREBASE);
    const auth = F.getAuth(app), db = F.getFirestore(app), storage = F.getStorage(app);
    let cache = null;

    function shape(id, d) {
      return {
        id, experiment: d.experiment, worked: d.worked, rating: d.rating,
        results: d.results, hard_part: d.hardPart, improve: d.improve,
        status: d.status, admin_note: d.adminNote, created_at: iso(d.createdAt), owner_id: d.ownerId,
        kids: { nickname: d.kidNickname, age_range: d.kidAge },
        release: d.release ? { signer: d.release.signerName, signed_at: iso(d.release.signedAt), places: d.release.places } : null,
        release_withdrawn_at: d.releaseWithdrawnAt ? iso(d.releaseWithdrawnAt) : null,
        release_form_path: d.releaseFormPath || null,
        release_verified_at: d.releaseVerifiedAt ? iso(d.releaseVerifiedAt) : null,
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
      if (s.release_form_path) await F.deleteObject(F.ref(storage, s.release_form_path)).catch(e => { if (e.code !== "storage/object-not-found") throw e; });
      await F.deleteDoc(F.doc(db, "submissions", s.id));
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
        const ready = await prepareFiles(files, onProgress);
        const subRef = F.doc(F.collection(db, "submissions"));
        const media = [];
        let i = 0;
        for (const f of ready) {
          i++;
          const path = "uploads/" + user.id + "/" + subRef.id + "/" + safeName(f);
          await new Promise((res, rej) => {
            const task = F.uploadBytesResumable(F.ref(storage, path), f, { contentType: f.type });
            task.on("state_changed",
              (s) => onProgress && onProgress("Uploading " + i + " of " + ready.length + " (" + Math.round(100 * s.bytesTransferred / s.totalBytes) + "%)"),
              rej, res);
          });
          media.push({ path, mime: f.type, size: f.size });
        }
        let releaseFormPath = null;
        if (fields.release && fields.release_form) {
          const rf = fields.release_form.type.startsWith("image/") ? await shrinkPhoto(fields.release_form) : fields.release_form;
          if (rf.size > MAX_PHOTO) throw new Error("The signed form is over 10 MB. Try a smaller photo or scan.");
          releaseFormPath = "uploads/" + user.id + "/" + subRef.id + "/release-form-" + safeName(rf);
          onProgress && onProgress("Uploading signed form...");
          await new Promise((res, rej) => F.uploadBytesResumable(F.ref(storage, releaseFormPath), rf, { contentType: rf.type }).on("state_changed", null, rej, res));
        }
        const kidDoc = fields.kid_id ? await F.getDoc(F.doc(db, "users", user.id, "kids", fields.kid_id)) : null;
        const kid = kidDoc && kidDoc.exists() ? kidDoc.data() : {};
        await F.setDoc(subRef, {
          ownerId: user.id, ownerName: user.profile.full_name, ownerRole: user.profile.role, ownerOrg: user.profile.org_name || null,
          kidNickname: kid.nickname || null, kidAge: kid.ageRange || null,
          experiment: fields.experiment, worked: fields.worked, rating: fields.rating,
          results: fields.results, hardPart: fields.hard_part, improve: fields.improve,
          media, status: "new", adminNote: null, createdAt: F.serverTimestamp(),
          release: fields.release ? { signerName: fields.release.signer, places: fields.release.places, version: RELEASE_VERSION, signedAt: F.serverTimestamp() } : null,
          releaseWithdrawnAt: null, releaseFormPath, releaseVerifiedAt: null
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
      withdrawRelease: wrap(async (s) => {
        const uid = auth.currentUser.uid;
        await F.updateDoc(F.doc(db, "submissions", s.id), { releaseWithdrawnAt: F.serverTimestamp() });
        for (const g of await galleryDocsFor(s.id, uid)) await F.deleteDoc(g.ref);
        for (const m of s.submission_media || []) {
          await F.deleteObject(F.ref(storage, m.path)).catch(e => { if (e.code !== "storage/object-not-found") throw e; });
        }
      }),
      verifyRelease: wrap(async (id) => { await F.updateDoc(F.doc(db, "submissions", id), { releaseVerifiedAt: F.serverTimestamp() }); }),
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
      setStatus: wrap(async (id, status, note) => { await F.updateDoc(F.doc(db, "submissions", id), { status, adminNote: note || null }); })
    };
  }

  // ---------------- Demo (browser only) ----------------
  function demoBackend() {
    const KEY = "bqbf-demo-v2";
    const blobs = {};
    let mem = null;
    const listeners = [];
    function load() {
      if (mem) return mem;
      try { mem = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { mem = null; }
      mem = mem || { users: [], session: null, kids: [], subs: [], media: [] };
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
        const ready = await prepareFiles(files, onProgress);
        const d = load();
        const kid = d.kids.find(k => k.id === fields.kid_id);
        const sub = Object.assign({ id: id(), owner_id: d.session, status: "new", admin_note: null, created_at: new Date().toISOString(), kidNick: kid && kid.nickname }, fields,
          { release: fields.release ? { signer: fields.release.signer, places: fields.release.places, signed_at: new Date().toISOString() } : null, release_withdrawn_at: null, release_verified_at: null, release_form_path: null });
        delete sub.release_form;
        if (fields.release && fields.release_form) { sub.release_form_path = "uploads/" + d.session + "/" + sub.id + "/release-form-" + safeName(fields.release_form); blobs[sub.release_form_path] = URL.createObjectURL(fields.release_form); }
        d.subs.unshift(sub);
        let i = 0;
        for (const f of ready) {
          i++; onProgress && onProgress("Uploading " + i + " of " + ready.length + "..."); await wait(250);
          const path = "uploads/" + d.session + "/" + sub.id + "/" + safeName(f);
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
        d.users = d.users.filter(x => x.id !== u.id);
        d.session = null; save(); fire();
      },
      async sheetUrl(expId) { return "sheets/" + expId + ".pdf"; },
      async mediaUrl(path) { return blobs[path] || null; },
      async removeMedia(path, subId) { delete blobs[path]; const d = load(); d.gallery = (d.gallery || []).filter(g => g.path !== path); save(); },
      async withdrawRelease(s) {
        const d = load(); const sub = d.subs.find(x => x.id === s.id); if (sub) sub.release_withdrawn_at = new Date().toISOString();
        d.gallery = (d.gallery || []).filter(g => g.submissionId !== s.id);
        for (const m of s.submission_media || []) delete blobs[m.path];
        save();
      },
      async verifyRelease(sid) { const d = load(); const s = d.subs.find(x => x.id === sid); if (s) { s.release_verified_at = new Date().toISOString(); save(); } },
      async deleteSubmissionAsAdmin(sub) { return this.deleteSubmission(sub); },
      async listGallery() { const d = load(); return (d.gallery || []).map(g => Object.assign({}, g, { url: blobs[g.path] || null })).filter(g => g.url); },
      async addToGallery(s, m) { const d = load(); d.gallery = d.gallery || []; d.gallery.unshift({ id: galleryId(s.id, m.path), submissionId: s.id, ownerId: s.owner_id, path: m.path, mime: m.mime, experiment: s.experiment, kidAge: s.kids && s.kids.age_range, added_at: new Date().toISOString() }); save(); },
      async removeFromGallery(s, m) { const d = load(); d.gallery = (d.gallery || []).filter(g => g.id !== galleryId(s.id, m.path)); save(); },
      async listAllSubmissions() { return load().subs.map(expand); },
      async setStatus(sid, status, note) { const d = load(); const s = d.subs.find(x => x.id === sid); if (s) { s.status = status; s.admin_note = note; save(); } }
    };
    return api;
  }

  const ready = cfg.FIREBASE && cfg.FIREBASE.apiKey && window.FB;
  window.Backend = ready ? firebaseBackend() : demoBackend();
  window.Backend.limits = { MAX_FILES, MAX_VIDEO, MAX_SECONDS };
  window.Backend.galleryId = galleryId;
})();
