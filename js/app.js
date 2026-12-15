(function () {
  const B = window.Backend;
  const CFG = window.SITE_CONFIG || {};
  const EXPS = window.EXPERIMENTS || [];
  const app = document.getElementById("app");
  const nav = document.getElementById("nav");
  const AGE_RANGES = ["Under 8", "8 to 9", "10 to 11", "12 to 13", "14 and up"];
  // STEM names are built only from these words plus a number, so kids can't type a real name.
  // The same lists are in setup/firestore.rules. Change both together.
  const STEM_ADJ = ["Bouncy", "Brave", "Breezy", "Bright", "Clever", "Cosmic", "Curious", "Daring", "Dazzling", "Electric", "Fizzy", "Glowing", "Gusty", "Humming", "Jolly", "Lucky", "Magnetic", "Mighty", "Nimble", "Plucky", "Quick", "Rapid", "Speedy", "Sparky", "Swift", "Turbo", "Zesty", "Zippy"];
  const STEM_NOUN = ["Atom", "Beaker", "Circuit", "Comet", "Crystal", "Engine", "Falcon", "Galaxy", "Gizmo", "Glider", "Laser", "Magnet", "Meteor", "Molecule", "Nebula", "Neutron", "Orbit", "Photon", "Pixel", "Prism", "Proton", "Pulsar", "Quasar", "Radish", "Robot", "Rocket", "Satellite", "Sprocket", "Turbine", "Volcano"];
  const STEM_KEY = "bqbf-stem-name";
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const newStemName = () => ({ adj: pick(STEM_ADJ), noun: pick(STEM_NOUN), num: 1 + Math.floor(Math.random() * 99) });
  const stemText = (n) => n.adj + " " + n.noun + " " + n.num;
  function loadStemName() {
    try { const v = JSON.parse(localStorage.getItem(STEM_KEY)); if (v && STEM_ADJ.includes(v.adj) && STEM_NOUN.includes(v.noun) && v.num >= 1 && v.num <= 99) return v; } catch (e) { /* not available */ }
    return null;
  }
  function saveStemName(n) { try { localStorage.setItem(STEM_KEY, JSON.stringify(n)); } catch (e) { /* not available */ } }
  // Every visitor on this device keeps the same STEM name until they change it.
  function getStemName() { const n = loadStemName(); if (n) return n; const fresh = newStemName(); saveStemName(fresh); return fresh; }

  // Shuffle / Pick my own / Not me controls. onChange gets the new name.
  function stemControls(start, onChange, opts) {
    let stem = start;
    const adjSel = h("select", { "aria-label": "First word" }, ...STEM_ADJ.map(w => h("option", { value: w }, w)));
    const nounSel = h("select", { "aria-label": "Second word" }, ...STEM_NOUN.map(w => h("option", { value: w }, w)));
    const numSel = h("select", { "aria-label": "Number" }, ...Array.from({ length: 99 }, (_, i) => h("option", { value: String(i + 1) }, String(i + 1))));
    const sync = () => { adjSel.value = stem.adj; nounSel.value = stem.noun; numSel.value = String(stem.num); };
    const set = (n) => { stem = n; sync(); saveStemName(stem); onChange(stem); };
    [adjSel, nounSel, numSel].forEach(el => el.addEventListener("change", () => set({ adj: adjSel.value, noun: nounSel.value, num: Number(numSel.value) })));
    const pickerNote = h("p", { class: "small", style: { margin: "10px 0 0", flexBasis: "100%" } });
    const pickerWrap = h("div", { hidden: true }, pickerNote, h("div", { class: "stem-picker" }, adjSel, nounSel, numSel));
    const picker = pickerWrap;
    let pickMode = "";
    const openPicker = (m) => {
      if (!picker.hidden && pickMode === m) { picker.hidden = true; return; }
      pickMode = m; picker.hidden = false;
      pickerNote.textContent = m === "have"
        ? "Choose the same three parts you picked on your other device. As soon as they match, this device remembers your name."
        : "Choose any first word, science word, and number you like.";
    };
    const buttons = [
      h("button", { class: "btn small sun", type: "button", onclick: () => set(newStemName()) }, "Shuffle"),
      h("button", { class: "btn small ghost", type: "button", onclick: () => openPicker("pick") }, "Pick my own"),
      (opts && opts.hideHave) ? null : h("button", { class: "btn small ghost", type: "button", onclick: () => openPicker("have") }, "I already have a STEM name")
    ].filter(Boolean);
    if (opts && opts.notMe) buttons.push(h("button", { class: "btn small ghost", type: "button", onclick: () => { set(newStemName()); picker.hidden = true; } }, "Not me, give me my own"));
    sync();
    if (opts && opts.open) openPicker(opts.open);
    if (opts && opts.pickerOnly) { pickerNote.hidden = true; return h("div", {}, picker); }
    return h("div", {}, h("div", { class: "toolbar", style: { margin: 0 } }, ...buttons), picker);
  }
  const WORKED = [["yes", "Yes!"], ["sort of", "Sort of"], ["no", "Not yet"]];
  const RELEASE_PLACES = ["the Experiment Lab website", "Galler Girls social media", "talks and school visits"];
  const CONSENT_POINTS = [
    "I'm the parent or legal guardian of every child named on my signed form, or a teacher or club leader with written permission from each child's parent or guardian.",
    "The Galler Girls may receive photos and videos of these children doing the experiments, and may share the ones I mark OK to share on " + RELEASE_PLACES[0] + ", on " + RELEASE_PLACES[1] + ", and in " + RELEASE_PLACES[2] + ".",
    "Shared photos and videos show the experiment and age range only, never a child's name.",
    "I can take back this permission anytime on My account. That deletes every photo and video from my account."
  ];
  const RETENTION_YEARS = CFG.RETENTION_YEARS || 2;
  const consentOk = (c) => !!(c && c.verified_at && !c.withdrawn_at);
  const consentState = (c) => !c ? "none" : c.withdrawn_at ? "withdrawn" : c.verified_at ? "on-file" : "waiting";

  // ---------- tiny DOM helper (text is always set safely) ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style" && typeof v === "object") { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith("--")) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v; // only ever used with our own static strings
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  const exp = (id) => EXPS.find(e => e.id === id);
  const fmtDate = (s) => new Date(s).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  function render(...nodes) { app.replaceChildren(...nodes); app.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  function errorBox(msg) { return h("div", { class: "error", role: "alert" }, msg); }
  function go(hash) { location.hash = hash; }

  async function busy(btn, label, fn) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = label;
    try { return await fn(); } finally { btn.disabled = false; btn.textContent = old; }
  }

  // ---------- nav ----------
  async function renderNav() {
    const user = await B.currentUser();
    const items = [h("a", { href: "#/" }, "Home"), h("a", { href: "#/experiments" }, "Experiments"), h("a", { href: "#/gallery" }, "Kids in the Lab")];
    if (user) {
      items.push(h("a", { href: "#/feedback" }, "Send feedback"));
      items.push(h("a", { href: "#/account" }, "My account"));
      if (user.profile && user.profile.is_admin) items.push(h("a", { href: "#/admin" }, "Admin"));
      items.push(h("button", { class: "linkish", onclick: async () => { await B.signOut(); go("#/"); } }, "Log out"));
    } else {
      const mine = loadStemName();
      if (mine) items.unshift(h("a", { href: "#/stem-name", class: "stem-badge", title: "Your STEM name. Tap to change it." }, "Hi, " + stemText(mine) + "!"),
        h("button", { class: "linkish not-you", type: "button", title: "Using someone else's device? Get your own STEM name.",
          onclick: () => showWelcome("ask") }, "Not you?"));
      else items.unshift(h("button", { class: "linkish stem-badge", type: "button", onclick: () => showWelcome("ask") }, "Get your STEM name"));
      items.push(h("a", { href: "#/feedback" }, "Send feedback"));
      items.push(h("a", { href: "#/login" }, "Log in"));
      items.push(h("a", { href: "#/join", class: "cta" }, "Join free"));
    }
    nav.replaceChildren(...items);
  }

  // ---------- pages ----------
  function expCard(e) {
    return h("a", { class: "exp-card", href: "#/experiments/" + e.id, style: { "--c": e.color } },
      h("div", { class: "band" }, h("small", {}, "Book " + e.book + " · " + e.lead), h("h3", {}, e.title)),
      h("div", { class: "body" },
        h("p", { class: "q" }, e.question),
        h("div", { class: "meta" }, h("span", { class: "chip" }, e.time), h("span", { class: "chip" }, e.cost.split("(")[0].trim()))
      ));
  }

  function pageHome() {
    render(
      h("section", { class: "hero" },
        h("div", {},
          h("span", { class: "test-badge" }, "Testers wanted"),
          h("h1", {}, "Real experiments. Real data. Help us get them right."),
          h("p", { class: "lead" }, "Five big questions from the Big Questions, Bright Futures books, each with a real experiment you can run at home or in class. Download the instructions, run the test, and tell us what worked and what flopped. Your results shape the books."),
          h("div", { class: "hero-actions" },
            h("a", { class: "btn sun", href: "#/experiments" }, "See the experiments"),
            h("a", { class: "btn ghost", href: "#/gallery" }, "Kids in the Lab")
          )
        ),
        h("div", { class: "hero-art" },
          ...EXPS.map(e => h("a", { class: "hero-tile", href: "#/experiments/" + e.id, style: { "--c": e.color } },
            h("small", {}, "Book " + e.book + " · " + e.lead), h("b", {}, e.title))))
      ),
      h("h2", {}, "How it works"),
      h("ol", { class: "steps-3" },
        h("li", {}, h("h3", {}, "Download and try it"), h("p", {}, "Pick an experiment and download the printable instructions. No account needed. Test it with what you have at home.")),
        h("li", {}, h("h3", {}, "Tell us how it went"), h("p", {}, "Rate it and tell us what worked and what was tricky. No account needed for written feedback.")),
        h("li", {}, h("h3", {}, "Grown-ups can add photos"), h("p", {}, "With a free grown-up account, add photos or short videos of the setup and results. Kids can even star in them with a parent's signed consent."))
      ),
      h("h2", {}, "The five experiments"),
      h("div", { class: "grid" }, ...EXPS.map(expCard))
    );
  }

  function pageExperiments() {
    render(
      h("h1", {}, "The experiments"),
      h("p", { class: "lead muted" }, "Each one comes from a Big Questions, Bright Futures book. These are test versions, so we really want to hear what happens when you try them."),
      h("div", { class: "grid" }, ...EXPS.map(expCard))
    );
  }

  async function pageExperiment(id) {
    const e = exp(id);
    if (!e) return pageNotFound();
    const user = await B.currentUser();
    const galleryBox = h("section", { style: { marginTop: "8px" } });
    const dlBtn = h("a", { class: "btn sun", href: await B.sheetUrl(e.id), download: e.id + "-instructions.pdf", target: "_blank", rel: "noopener" }, "Download printable instructions (PDF)");

    render(
      h("div", { class: "exp-head", style: { "--c": e.color } },
        h("span", { class: "test-badge" }, "Test Version 1"),
        h("div", { class: "kicker" }, "Book " + e.book + " · " + e.lead + "'s experiment"),
        h("h1", {}, e.title),
        h("p", { class: "q" }, e.question),
        h("div", { class: "meta" }, h("span", { class: "chip" }, "Time: " + e.time), h("span", { class: "chip" }, "Cost: " + e.cost), h("span", { class: "chip" }, e.adult))
      ),
      h("div", { class: "callout" },
        h("p", { style: { margin: 0 } }, e.intro),
        h("div", { class: "download-row" },
          dlBtn,
          h("a", { class: "btn ghost", href: "#/feedback/" + e.id }, "I tried it! Send feedback")
        )
      ),
      h("div", { class: "two-col", style: { "--c": e.color } },
        h("div", {},
          h("section", { class: "panel" }, h("h2", {}, "You will need"), h("ul", {}, ...e.materials.map(m => h("li", {}, m)))),
          h("section", { class: "panel safety" }, h("h2", {}, "Stay safe"), h("ul", {}, ...e.safety.map(m => h("li", {}, m))))
        ),
        h("div", {},
          h("section", { class: "panel" }, h("h2", {}, "Steps"), h("ol", { class: "big-steps" }, ...e.steps.map(s => h("li", {}, s)))),
          h("section", { class: "panel" }, h("h2", {}, "What to measure"), h("p", {}, e.measure)),
          h("section", { class: "panel" }, h("h2", {}, "When you send feedback, tell us"), h("ul", {}, ...e.tellUs.map(s => h("li", {}, s))))
        )
      ),
      galleryBox,
      h("nav", { class: "exp-nav", "aria-label": "More experiments" },
        h("h2", {}, "Try another experiment"),
        h("div", { class: "exp-nav-grid" }, ...EXPS.filter(x => x.id !== e.id).map(x =>
          h("a", { class: "exp-nav-btn", href: "#/experiments/" + x.id, style: { "--c": x.color } },
            h("small", {}, "Book " + x.book + " · " + x.lead), h("b", {}, x.title)))),
        h("div", { class: "hero-actions", style: { marginTop: "14px" } },
          h("a", { class: "btn", href: "#/" }, "Home"),
          h("a", { class: "btn ghost", href: "#/experiments" }, "All experiments")))
    );
    B.listGallery().then(items => {
      const mine = items.filter(it => it.experiment === e.id);
      if (mine.length) galleryBox.replaceChildren(h("h2", {}, "Kids trying it"), galleryGrid(mine));
    }).catch(() => {});
  }

  function galleryGrid(items) {
    return h("div", { class: "gallery" }, ...items.map(it => {
      const e = exp(it.experiment);
      const media = it.mime.startsWith("video") ? h("video", { src: it.url, controls: true, preload: "metadata", playsinline: true })
        : h("img", { src: it.url, alt: "A kid testing " + (e ? e.title : "an experiment"), loading: "lazy" });
      return h("figure", { style: { "--c": e ? e.color : "#1F2A44" } }, media,
        h("figcaption", {}, h("b", {}, e ? e.title : ""), it.kidAge ? " · Age " + it.kidAge : ""));
    }));
  }

  function pageStemName(mode) {
    let stem = getStemName();
    const hello = h("h1", { class: "stem-hello" }, stemText(stem));
    render(h("div", { class: "narrow" }, h("div", { class: "form" },
      h("p", { class: "muted", style: { margin: "0 0 4px" } }, "Your STEM name is"),
      h("div", { class: "stem-card" }, hello,
        h("p", { style: { margin: "0 0 10px" } }, "It's your scientist name on this site. We use it instead of your real name, so we know when feedback comes from you. It stays the same every time you visit on this device."),
        stemControls(stem, (n) => { stem = n; hello.textContent = stemText(n); renderNav(); }, { notMe: true, open: mode === "have" ? "have" : null })),
      h("p", { class: "small muted" }, "Picked a name on another device? Tap I already have a STEM name and choose the same words. Using a shared computer, like at school? Tap Not me so you get your own name."),
      h("div", { class: "hero-actions" }, h("a", { class: "btn", href: "#/feedback" }, "Send feedback"), h("a", { class: "btn ghost", href: "#/experiments" }, "See the experiments")))));
  }

  // ---------- welcome / STEM name chooser (shown once per visit to logged-out visitors) ----------
  const WELCOMED_KEY = "bqbf-welcomed";
  function welcomedThisVisit() { try { return sessionStorage.getItem(WELCOMED_KEY) === "1"; } catch (e) { return false; } }
  function markWelcomed() { try { sessionStorage.setItem(WELCOMED_KEY, "1"); } catch (e) { /* not available */ } }
  function showWelcome(start) {
    const old = document.getElementById("welcome"); if (old) old.remove();
    const box = h("div", { class: "welcome-box", role: "dialog", "aria-modal": "true", "aria-labelledby": "welcome-title" });
    const overlay = h("div", { id: "welcome", class: "welcome" }, box);
    const close = () => { markWelcomed(); overlay.remove(); renderNav(); };
    const skip = () => h("button", { class: "welcome-skip", type: "button", onclick: close }, "I'm a grown-up, skip this");
    const choice = (title, desc, onclick) => h("button", { class: "photo-choice", type: "button", style: { textAlign: "left" }, onclick }, h("span", {}, h("b", {}, title), h("small", {}, desc)));
    function stateBack(n) {
      box.replaceChildren(
        h("h1", { id: "welcome-title", class: "stem-hello" }, "Welcome back, " + stemText(n) + "!"),
        h("p", {}, "Ready to do some science?"),
        h("div", { class: "photo-choices" },
          choice("That's me!", "Let's go.", close),
          choice("I'm not " + stemText(n), "Someone else used this device. Get your own name.", () => stateAsk())),
        skip());
    }
    function stateAsk() {
      box.replaceChildren(
        h("h1", { id: "welcome-title", class: "stem-hello" }, "Hi, scientist! Are you new here?"),
        h("p", {}, "On this site you use a STEM name instead of your real name. It's how we know which feedback is yours."),
        h("div", { class: "photo-choices" },
          choice("Yes, I'm new!", "Give me a STEM name.", () => statePick("new")),
          choice("No, I already have a STEM name", "I picked one before. Let me choose the same words.", () => statePick("have"))),
        skip());
    }
    function statePick(mode) {
      let stem = mode === "new" ? newStemName() : (loadStemName() || newStemName());
      if (mode === "new") saveStemName(stem);
      const hello = h("h1", { id: "welcome-title", class: "stem-hello" }, mode === "new" ? "You're " + stemText(stem) + "!" : "Find your STEM name");
      const controls = stemControls(stem, (n) => { stem = n; hello.textContent = (mode === "new" ? "You're " : "You're ") + stemText(n) + "!"; }, { open: mode === "have" ? "have" : null, hideHave: mode === "new", pickerOnly: mode === "have" });
      box.replaceChildren(hello,
        h("p", {}, mode === "new" ? "That's your STEM name. Like it? Keep it. Want a different one? Shuffle or pick your own words." : "Choose the same three words and number you picked before."),
        controls,
        h("div", { class: "hero-actions", style: { marginTop: "16px" } },
          h("button", { class: "btn", type: "button", onclick: () => { saveStemName(stem); close(); } }, mode === "new" ? "Let's go!" : "That's me, let's go!"),
          h("button", { class: "btn ghost", type: "button", onclick: () => stateAsk() }, "Back")));
    }
    const saved = loadStemName();
    if (start === "ask" || !saved) stateAsk(); else stateBack(saved);
    overlay.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    document.body.append(overlay);
    const first = box.querySelector("button"); if (first) first.focus();
  }
  async function maybeWelcome() {
    if (welcomedThisVisit() || document.getElementById("welcome")) return;
    if (await B.currentUser()) return;
    showWelcome();
  }

  async function pageGallery() {
    const box = h("div", {}, h("p", { class: "muted" }, "Loading..."));
    render(h("h1", {}, "Kids in the Lab"),
      h("p", { class: "lead muted" }, "Real kids testing the experiments from the books. Every photo and video here is shared with a parent's signed permission."),
      box);
    try {
      const items = await B.listGallery();
      box.replaceChildren(items.length ? galleryGrid(items) : h("p", { class: "muted" }, "No photos yet. Try an experiment and you could be first!"));
    } catch (e) { box.replaceChildren(errorBox(e.message)); }
  }

  function pageJoin() {
    const err = h("div");
    const f = h("form", { class: "form", novalidate: true },
      h("h1", {}, "Grown-up sign up"),
      h("p", { class: "muted" }, "Accounts are for adults only. Kids never get their own login. You'll add them by first name or nickname after you sign up."),
      h("div", { class: "callout small" },
        h("b", {}, "Before you sign up, here's what we collect"),
        h("ul", { style: { margin: "6px 0 0", paddingLeft: "1.2em" } },
          h("li", {}, "From you: your name, email, password, and whether you're a parent or teacher."),
          h("li", {}, "About each kid: a first name or nickname and an age range. Nothing else."),
          h("li", {}, "Only if you choose to send them: written feedback, and photos or videos without faces. Kids star with their faces only after we check a hand-signed parent consent form."),
          h("li", {}, "We use it only to improve the experiments and books, keep it " + RETENTION_YEARS + " years at most, and never sell it. You can review or delete everything anytime.")),
        h("p", { style: { margin: "6px 0 0" } }, "Full details are on the ", h("a", { href: "#/privacy", target: "_blank" }, "privacy and parent info"), " page.")),
      err,
      h("div", { class: "field" }, h("span", { class: "label" }, "I am a"),
        h("div", { class: "choice-row" },
          h("label", {}, h("input", { type: "radio", name: "role", value: "parent", checked: true }), h("span", {}, "Parent or guardian")),
          h("label", {}, h("input", { type: "radio", name: "role", value: "teacher" }), h("span", {}, "Teacher or club leader"))
        )),
      h("div", { class: "field" }, h("label", { for: "fullName" }, "Your full name"), h("input", { type: "text", id: "fullName", name: "fullName", autocomplete: "name", required: true })),
      h("div", { class: "field", id: "orgField", hidden: true },
        h("label", { for: "orgName" }, "School, class, or club name"),
        h("input", { type: "text", id: "orgName", name: "orgName" })),
      h("div", { class: "field" }, h("label", { for: "email" }, "Email"), h("input", { type: "email", id: "email", name: "email", autocomplete: "email", required: true })),
      h("div", { class: "field" }, h("label", { for: "password" }, "Password"), h("p", { class: "hint" }, "At least 8 characters."), h("input", { type: "password", id: "password", name: "password", autocomplete: "new-password", minlength: "8", required: true })),
      h("div", { class: "field" }, h("label", { class: "check" }, h("input", { type: "checkbox", name: "consent", required: true }),
        h("span", {}, "I'm the parent, guardian or teacher, and I give permission for my kids to use this site")),
        h("p", { class: "hint", style: { margin: "6px 0 0 28px" } }, "See exactly what we collect and how to delete it on the ", h("a", { href: "#/privacy", target: "_blank" }, "privacy and parent info"), " page.")),
      h("button", { class: "btn", type: "submit" }, "Create account"),
      h("p", { class: "small muted", style: { marginTop: "14px" } }, "Already have an account? ", h("a", { href: "#/login" }, "Log in"))
    );
    f.addEventListener("change", () => { f.querySelector("#orgField").hidden = f.role.value !== "teacher"; });
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); err.replaceChildren();
      const role = f.role.value, fullName = f.fullName.value.trim(), email = f.email.value.trim(), password = f.password.value, orgName = f.orgName.value.trim();
      const problems = [];
      if (fullName.length < 2) problems.push("your full name");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("a valid email");
      if (password.length < 8) problems.push("a password with at least 8 characters");
      if (role === "teacher" && !orgName) problems.push("your school, class, or club name");
      if (!f.consent.checked) problems.push("a check in the permission box");
      if (problems.length) { err.replaceChildren(errorBox("Please add " + problems.join(", ") + ".")); return; }
      const btn = f.querySelector("button[type=submit]");
      await busy(btn, "Creating...", async () => {
        try {
          const res = await B.signUp({ email, password, fullName, role, orgName });
          if (res.needsConfirm) {
            render(h("div", { class: "narrow form" }, h("h1", {}, "Check your email"),
              h("p", {}, "We sent a confirmation link to " + email + ". Click it to finish signing up, then come back to My account and add your kids."),
              h("a", { class: "btn", href: "#/account" }, "Go to My account"),
              h("p", { class: "muted small" }, "Don't see it? Check your spam folder.")));
          } else { go("#/account"); }
        } catch (e) { err.replaceChildren(errorBox(e.message)); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  function pageLogin() {
    const err = h("div");
    const f = h("form", { class: "form" },
      h("h1", {}, "Log in"), err,
      h("div", { class: "field" }, h("label", { for: "email" }, "Email"), h("input", { type: "email", id: "email", name: "email", autocomplete: "email", required: true })),
      h("div", { class: "field" }, h("label", { for: "password" }, "Password"), h("input", { type: "password", id: "password", name: "password", autocomplete: "current-password", required: true })),
      h("button", { class: "btn", type: "submit" }, "Log in"),
      h("p", { class: "small", style: { marginTop: "14px" } }, h("a", { href: "#/forgot" }, "Forgot your password?"), " · ", h("a", { href: "#/join" }, "Make an account"))
    );
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); err.replaceChildren();
      await busy(f.querySelector("button"), "Logging in...", async () => {
        try { await B.signIn(f.email.value.trim(), f.password.value); go("#/account"); }
        catch (e) { err.replaceChildren(errorBox(e.message)); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  function pageForgot() {
    const msg = h("div");
    const f = h("form", { class: "form" }, h("h1", {}, "Reset your password"), msg,
      h("div", { class: "field" }, h("label", { for: "email" }, "Email"), h("input", { type: "email", id: "email", name: "email", required: true })),
      h("button", { class: "btn", type: "submit" }, "Send reset link"));
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      await busy(f.querySelector("button"), "Sending...", async () => {
        try { await B.resetPassword(f.email.value.trim()); msg.replaceChildren(h("div", { class: "success" }, "If that email has an account, a reset link is on its way.")); }
        catch (e) { msg.replaceChildren(errorBox(e.message)); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  function pageNewPassword() {
    const msg = h("div");
    const f = h("form", { class: "form" }, h("h1", {}, "Choose a new password"), msg,
      h("div", { class: "field" }, h("label", { for: "pw" }, "New password"), h("input", { type: "password", id: "pw", name: "pw", minlength: "8", autocomplete: "new-password", required: true })),
      h("button", { class: "btn", type: "submit" }, "Save password"));
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (f.pw.value.length < 8) { msg.replaceChildren(errorBox("Use at least 8 characters.")); return; }
      await busy(f.querySelector("button"), "Saving...", async () => {
        try { await B.updatePassword(f.pw.value); go("#/account"); } catch (e) { msg.replaceChildren(errorBox(e.message)); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  async function requireUser() {
    const u = await B.currentUser();
    if (!u) { go("#/login"); return null; }
    return u;
  }

  async function mediaThumbs(media, onRemove) {
    const wrap = h("div", { class: "thumbs" });
    for (const m of media || []) {
      const kind = m.mime.startsWith("video") ? "video" : "photo";
      const url = await B.mediaUrl(m.path).catch(() => null);
      if (!url) { wrap.append(h("span", { class: "chip" }, (kind === "video" ? "Video" : "Photo") + " removed")); continue; }
      const media_el = kind === "video" ? h("video", { src: url, controls: true, preload: "metadata" }) : h("a", { href: url, target: "_blank", rel: "noopener" }, h("img", { src: url, alt: "Uploaded photo" }));
      if (!onRemove) { wrap.append(media_el); continue; }
      const btn = h("button", { class: "btn danger small", type: "button" }, "Remove " + kind);
      btn.addEventListener("click", () => {
        if (!confirm("Remove this " + kind + " for good? The written feedback stays.")) return;
        busy(btn, "Removing...", () => onRemove(m, kind));
      });
      wrap.append(h("div", { style: { display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start" } }, media_el, btn));
    }
    return wrap;
  }

  function subSummary(s) {
    const e = exp(s.experiment);
    return [
      h("header", {},
        h("strong", {}, (e ? e.title : s.experiment) + (s.kids ? " · " + s.kids.nickname : "")),
        h("span", {}, h("span", { class: "status " + s.status }, s.status), " ", h("span", { class: "muted small" }, fmtDate(s.created_at)))),
      h("p", { class: "small", style: { margin: "6px 0 0" } }, "Worked: " + s.worked + " · Rating: " + "★".repeat(s.rating) + "☆".repeat(5 - s.rating)),
      s.results ? h("p", { class: "small", style: { margin: "6px 0 0" } }, h("b", {}, "Results: "), s.results) : null,
      s.hard_part ? h("p", { class: "small", style: { margin: "6px 0 0" } }, h("b", {}, "Tricky part: "), s.hard_part) : null,
      s.improve ? h("p", { class: "small", style: { margin: "6px 0 0" } }, h("b", {}, "Make it better: "), s.improve) : null,
      (s.submission_media || []).length ? h("p", { class: "small", style: { margin: "6px 0 0" } },
        s.photo_mode === "star"
          ? (s.share_ok ? h("span", { class: "status used" }, "Starring · OK to share") : h("span", { class: "status" }, "Starring · private"))
          : (s.share_ok ? h("span", { class: "status used" }, "No faces · OK to share") : h("span", { class: "status" }, "No faces · private"))) : null
    ];
  }

  function verifyBanner(user, after) {
    const msg = h("div");
    const again = h("button", { class: "btn small ghost", type: "button" }, "Send the email again");
    const done = h("button", { class: "btn small", type: "button" }, "I've verified");
    again.addEventListener("click", () => busy(again, "Sending...", async () => {
      try { await B.resendVerification(); msg.replaceChildren(h("div", { class: "success" }, "Sent. Check your inbox and spam folder.")); }
      catch (e) { msg.replaceChildren(errorBox(e.message)); }
    }));
    done.addEventListener("click", () => busy(done, "Checking...", async () => {
      const ok = await B.refreshVerified();
      if (ok) after(); else msg.replaceChildren(errorBox("Not verified yet. Click the link in the email from us first."));
    }));
    return h("div", { class: "callout" },
      h("h2", { style: { fontSize: "1.2rem" } }, "One more step. Verify your email."),
      h("p", {}, "We sent a link to " + user.email + ". Click it, then come back and press I've verified. This proves a real grown-up owns this account."),
      h("div", { class: "toolbar", style: { margin: 0 } }, done, again), msg);
  }

  function deleteAccountPanel() {
    const box = h("div");
    const start = h("button", { class: "btn danger" }, "Delete my account and everything in it");
    start.addEventListener("click", () => {
      const err = h("div");
      const pw = h("input", { type: "password", id: "delpw", autocomplete: "current-password" });
      const yes = h("button", { class: "btn danger", type: "button" }, "Yes, delete everything");
      const no = h("button", { class: "btn ghost small", type: "button", onclick: () => box.replaceChildren(start) }, "Cancel");
      yes.addEventListener("click", () => busy(yes, "Deleting...", async () => {
        err.replaceChildren();
        if (!pw.value) { err.replaceChildren(errorBox("Type your password to confirm.")); return; }
        try {
          await B.deleteAccount(pw.value);
          render(h("div", { class: "narrow form" }, h("h1", {}, "Your account is deleted"),
            h("p", {}, "Your account, your kids' nicknames, every piece of feedback, and every photo and video you sent are gone for good."),
            h("a", { class: "btn", href: "#/" }, "Back home")));
          renderNav();
        } catch (e) { err.replaceChildren(errorBox(e.message)); }
      }));
      box.replaceChildren(h("div", { class: "callout safety", style: { background: "#FFF1E8", borderColor: "#F6C9AE" } },
        h("p", {}, h("b", {}, "This can't be undone. "), "It deletes your account, your kids' nicknames, all your feedback, and every photo and video you uploaded."),
        h("div", { class: "field" }, h("label", { for: "delpw" }, "Type your password to confirm"), pw),
        err, h("div", { class: "toolbar", style: { margin: 0 } }, yes, no)));
    });
    box.append(start);
    return h("section", { class: "panel" }, h("h2", {}, "Delete your account"), box);
  }

  async function pageAccount() {
    const user = await requireUser(); if (!user) return;
    if (!user.emailVerified) {
      render(h("h1", {}, "Hi, " + (user.profile.full_name || "there").split(" ")[0]), verifyBanner(user, () => route()), deleteAccountPanel());
      return;
    }
    const kidsBox = h("div"), subsBox = h("div", {}, h("p", { class: "muted" }, "Loading..."));
    const consentBox = h("section", { class: "panel", id: "consent" }, h("h2", {}, "Starring in the Lab"), h("p", { class: "muted" }, "Loading..."));
    async function loadConsent() {
      let c = null;
      try { c = await B.getMyConsent(); } catch (e) { consentBox.replaceChildren(h("h2", {}, "Starring in the Lab"), errorBox(e.message)); return; }
      const st = consentState(c);
      const head = h("h2", {}, "Starring in the Lab");
      if (st === "on-file") {
        const w = h("button", { class: "btn danger small" }, "Take back starring permission");
        w.addEventListener("click", () => {
          if (!confirm("Take back starring permission? Every photo and video from your account will be deleted and removed from Kids in the Lab. Your written feedback stays.")) return;
          busy(w, "Updating...", async () => { try { await B.withdrawConsent(); loadConsent(); loadSubs(); } catch (e) { alert(e.message); } });
        });
        consentBox.replaceChildren(head,
          h("p", {}, h("span", { class: "status used" }, "Consent on file"), " Signed by " + c.signer + ". Your kids can star in their feedback photos and videos."),
          h("p", { class: "small muted" }, "On each feedback you choose whether star photos are OK to share. Shared ones may appear on " + RELEASE_PLACES.join(", ") + ", with the experiment and age range only."),
          w);
        return;
      }
      const intro = st === "waiting"
        ? [h("p", {}, h("span", { class: "status new" }, "Waiting for our check"), " We got your signed form from " + c.signer + ". Starring turns on as soon as we check it. Written feedback and photos without faces work now."),
           h("p", { class: "small muted" }, "Need to fix something? Upload a new form below and it replaces the old one.")]
        : st === "withdrawn"
        ? [h("p", {}, h("span", { class: "status" }, "Permission taken back"), " Your kids can't star right now. To turn starring back on, send a new signed form.")]
        : [h("p", {}, "Want your kids to star in their experiment photos and videos, faces and all? We need a hand-signed parent consent form on file first. Written feedback and photos without faces don't need one.")];
      const err = h("div");
      const agree = h("input", { type: "checkbox" });
      const sig = h("input", { type: "text", id: "csig", autocomplete: "name", maxlength: "100", placeholder: "Your full name" });
      const forms = h("input", { type: "file", id: "cforms", accept: "image/*,application/pdf", multiple: true });
      const send = h("button", { class: "btn", type: "button" }, st === "waiting" ? "Replace my signed form" : "Send my signed form");
      send.addEventListener("click", () => {
        err.replaceChildren();
        if (!agree.checked) { err.replaceChildren(errorBox("Check the box to agree.")); return; }
        if (sig.value.trim().split(/\s+/).length < 2) { err.replaceChildren(errorBox("Type your full name (first and last).")); return; }
        if (!forms.files.length) { err.replaceChildren(errorBox("Upload a photo or scan of the signed form.")); return; }
        busy(send, "Sending...", async () => {
          try { await B.submitConsent(sig.value.trim(), RELEASE_PLACES, Array.from(forms.files), (m) => { send.textContent = m; }); loadConsent(); }
          catch (e) { err.replaceChildren(errorBox(e.message)); }
        });
      });
      consentBox.replaceChildren(head, ...intro,
        h("ol", { class: "small", style: { paddingLeft: "1.2em" } },
          h("li", {}, "Download the ", h("a", { href: "sheets/parent-consent-form.pdf", target: "_blank", rel: "noopener" }, "parent consent form (PDF)"), ", print it, fill it in by hand, and sign it."),
          h("li", {}, "Take a clear photo or scan of it and upload it below. Teachers, upload one signed form per child. You can also email forms to " + CFG.CONTACT_EMAIL + "."),
          h("li", {}, "We check every form, usually within a few days. Then starring turns on for your account.")),
        h("div", { class: "callout small" }, h("b", {}, "By sending the form, you agree that"), h("ul", { style: { margin: "6px 0 0", paddingLeft: "1.2em" } }, ...CONSENT_POINTS.map(t => h("li", {}, t)))),
        h("div", { class: "field" }, h("label", { class: "check" }, agree, h("span", {}, "I agree, and the signed form I'm uploading is real and signed by me (or by each child's parent or guardian)."))),
        h("div", { class: "field" }, h("label", { for: "csig" }, "Type your full name"), sig),
        h("div", { class: "field" }, h("label", { for: "cforms" }, "Signed form (photo, scan, or PDF)"), forms),
        err, send);
    }
    async function loadKids() {
      const kids = await B.listKids();
      const err = h("div");
      const f = h("form", { class: "toolbar", style: { alignItems: "flex-end" } },
        h("div", { style: { flex: "1 1 180px" } }, h("label", { class: "small", for: "nick" }, h("b", {}, "First name or nickname")), h("input", { type: "text", id: "nick", name: "nick", maxlength: "30", placeholder: "e.g. Sam or Rocket" })),
        h("div", {}, h("label", { class: "small", for: "age" }, h("b", {}, "Age")), h("select", { id: "age", name: "age" }, ...AGE_RANGES.map(a => h("option", { selected: a === "10 to 11" }, a)))),
        h("button", { class: "btn small", type: "submit" }, "Add kid"));
      f.addEventListener("submit", async (ev) => {
        ev.preventDefault(); err.replaceChildren();
        const nick = f.nick.value.trim();
        if (!nick) { err.replaceChildren(errorBox("Add a first name or nickname.")); return; }
        if (nick.split(/\s+/).length > 2) { err.replaceChildren(errorBox("Please use just a first name or nickname, not a full name.")); return; }
        try { await B.addKid(nick, f.age.value); loadKids(); } catch (e) { err.replaceChildren(errorBox(e.message)); }
      });
      kidsBox.replaceChildren(
        kids.length ? h("ul", { class: "kid-list" }, ...kids.map(k => h("li", {}, h("span", {}, h("b", {}, k.nickname), " · ", h("span", { class: "muted" }, k.age_range)),
          h("button", { class: "btn danger small", onclick: async () => { if (confirm("Remove " + k.nickname + "? Their past feedback stays but won't show a name.")) { await B.removeKid(k.id); loadKids(); } } }, "Remove"))))
          : h("p", { class: "muted" }, user.profile.role === "teacher" ? "Add each student or team by first name or nickname. You can also add one entry for your whole group." : "Add each kid who will try the experiments."),
        f, err);
    }
    async function loadSubs() {
      const subs = await B.listMySubmissions();
      if (!subs.length) { subsBox.replaceChildren(h("p", { class: "muted" }, "Nothing yet. Try an experiment and send your first feedback!")); return; }
      const items = [];
      for (const s of subs) {
        const del = h("button", { class: "btn danger small" }, "Delete");
        del.addEventListener("click", async () => { if (confirm("Delete this feedback and its photos and videos? This can't be undone.")) { await B.deleteSubmission(s); loadSubs(); } });
        items.push(h("div", { class: "sub-item" }, ...subSummary(s), await mediaThumbs(s.submission_media), h("div", { style: { marginTop: "10px" } }, del)));
      }
      subsBox.replaceChildren(...items);
    }
    render(
      h("h1", {}, "Hi, " + (user.profile.full_name || "there").split(" ")[0]),
      h("p", { class: "muted" }, user.profile.role === "teacher" ? "Teacher or club leader account" + (user.profile.org_name ? " · " + user.profile.org_name : "") : "Parent or guardian account"),
      h("div", { class: "two-col" },
        h("section", { class: "panel" }, h("h2", {}, user.profile.role === "teacher" ? "Your students" : "Your kids"), kidsBox),
        h("section", { class: "panel" },
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" } },
            h("h2", { style: { margin: 0 } }, "Your feedback"), h("a", { class: "btn small sun", href: "#/feedback" }, "Send new feedback")),
          h("div", { style: { marginTop: "14px" } }, subsBox))
      ),
      consentBox,
      deleteAccountPanel()
    );
    loadKids(); loadSubs(); loadConsent();
  }

  function pagePublicFeedback(preset) {
    let rating = 0;
    const err = h("div");
    const starWrap = h("div", { class: "stars", role: "radiogroup", "aria-label": "Rating out of 5" });
    function drawStars() {
      starWrap.replaceChildren(...[1, 2, 3, 4, 5].map(n => h("button", { type: "button", class: n <= rating ? "on" : "", role: "radio", "aria-checked": String(n === rating), "aria-label": n + " star" + (n > 1 ? "s" : ""), onclick: () => { rating = n; drawStars(); } }, "★")));
    }
    drawStars();
    const hintBox = h("ul", { class: "small muted" });
    let stem = getStemName();
    const hello = h("h1", { class: "stem-hello" }, "Hi, " + stemText(stem) + "!");
    const stemCard = h("div", { class: "stem-card" },
      hello,
      h("p", { style: { margin: "0 0 10px" } }, "That's your STEM name! We use it instead of your real name, so we know when feedback comes from the same scientist. It stays the same every time you visit on this device."),
      stemControls(stem, (n) => { stem = n; hello.textContent = "Hi, " + stemText(n) + "!"; renderNav(); }, { notMe: true }),
      h("p", { class: "small muted", style: { margin: "10px 0 0" } }, "Picked a name on another device? Tap I already have a STEM name. Using a shared computer? Tap Not me so you get your own."));
    const f = h("form", { class: "form" },
      stemCard,
      h("p", { class: "muted" }, "Flops are just as helpful as wins. Tell us exactly what happened. No account needed."),
      h("div", { class: "reminder", role: "note" }, "Don't type your name, your school, an email, a phone number, or where you live. Just tell us about the experiment!"),
      err,
      h("div", { class: "field" }, h("label", { for: "experiment" }, "Which experiment?"),
        h("select", { id: "experiment", name: "experiment" }, ...EXPS.map(e => h("option", { value: e.id, selected: e.id === preset }, "Book " + e.book + ": " + e.title + " (" + e.lead + ")")))),
      h("div", { class: "field" }, h("label", { for: "age" }, "How old is the person who tried it? (optional)"),
        h("select", { id: "age", name: "age" }, h("option", { value: "" }, "Rather not say"), ...AGE_RANGES.map(a => h("option", { value: a }, a)))),
      h("div", { class: "field" }, h("span", { class: "label" }, "Did it work?"),
        h("div", { class: "choice-row" }, ...WORKED.map(([v, t], i) => h("label", {}, h("input", { type: "radio", name: "worked", value: v, checked: i === 0 }), h("span", {}, t))))),
      h("div", { class: "field" }, h("span", { class: "label" }, "How fun was it?"), starWrap),
      h("div", { class: "field" }, h("label", { for: "results" }, "What were your results?"), h("p", { class: "hint" }, "Numbers are great. Distances, temperatures, weights, times, scores."), h("textarea", { id: "results", name: "results", maxlength: "2000" })),
      h("div", { class: "field" }, h("label", { for: "hard" }, "What was tricky or didn't work?"), h("textarea", { id: "hard", name: "hard", maxlength: "2000" })),
      h("div", { class: "field" }, h("label", { for: "improve" }, "How could we make it better?"), h("textarea", { id: "improve", name: "improve", maxlength: "2000" })),
      h("div", { class: "callout small" }, h("b", {}, "Ideas for this experiment"), hintBox),
      h("button", { class: "btn", type: "submit" }, "Send feedback"),
      h("p", { class: "small muted", style: { marginTop: "14px" } }, "Want to add photos or videos? A grown-up can ", h("a", { href: "#/join" }, "make a free account"), " or ", h("a", { href: "#/login" }, "log in"), ".")
    );
    function updateHints() { const e = exp(f.experiment.value); hintBox.replaceChildren(...e.tellUs.map(t => h("li", {}, t))); }
    f.experiment.addEventListener("change", updateHints); updateHints();
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); err.replaceChildren();
      if (!rating) { err.replaceChildren(errorBox("Tap a star rating.")); return; }
      if (!f.results.value.trim() && !f.hard.value.trim() && !f.improve.value.trim()) { err.replaceChildren(errorBox("Tell us at least a little about how it went.")); return; }
      const btn = f.querySelector("button[type=submit]");
      await busy(btn, "Sending...", async () => {
        try {
          await B.sendPublicFeedback({ stem_name: stemText(stem), experiment: f.experiment.value, age_range: f.age.value || null, worked: f.worked.value, rating,
            results: f.results.value.trim() || null, hard_part: f.hard.value.trim() || null, improve: f.improve.value.trim() || null });
          render(h("div", { class: "narrow form" }, h("h1", {}, "Thank you, " + stemText(stem) + "!"),
            h("p", {}, "The Galler Girls read every single one. Your feedback helps make the experiments work for kids everywhere."),
            h("p", {}, "Remember your STEM name, ", h("b", {}, stemText(stem)), ", for next time. This device will remember it for you."),
            h("p", { class: "small muted" }, "Grown-ups: want to send photos or videos next time? Make a free account."),
            h("div", { class: "hero-actions" }, h("a", { class: "btn", href: "#/experiments" }, "Try another experiment"), h("a", { class: "btn ghost", href: "#/join" }, "Grown-up sign up"))));
        } catch (e) { err.replaceChildren(errorBox("Couldn't send it. " + e.message)); window.scrollTo(0, 0); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  async function pageFeedback(preset) {
    if (!(await B.currentUser())) return pagePublicFeedback(preset);
    const user = await requireUser(); if (!user) return;
    if (!user.emailVerified) { render(h("div", { class: "narrow" }, verifyBanner(user, () => route()))); return; }
    const kids = await B.listKids();
    if (!kids.length) {
      render(h("div", { class: "narrow form" }, h("h1", {}, "Add a kid first"), h("p", {}, "Before sending feedback, add the kid (or group) who tried the experiment. Just a first name or nickname."), h("a", { class: "btn", href: "#/account" }, "Go to my account")));
      return;
    }
    let rating = 0, files = [];
    const err = h("div");
    const starWrap = h("div", { class: "stars", role: "radiogroup", "aria-label": "Rating out of 5" });
    function drawStars() {
      starWrap.replaceChildren(...[1, 2, 3, 4, 5].map(n => h("button", { type: "button", class: n <= rating ? "on" : "", role: "radio", "aria-checked": String(n === rating), "aria-label": n + " star" + (n > 1 ? "s" : ""), onclick: () => { rating = n; drawStars(); } }, "★")));
    }
    drawStars();
    const hintBox = h("ul", { class: "small muted" });
    const fileList = h("ul", { class: "file-list" });
    const fileInput = h("input", { type: "file", id: "files", accept: "image/*,video/*", multiple: true });
    fileInput.addEventListener("change", () => {
      const picked = Array.from(fileInput.files);
      files = picked.slice(0, B.limits.MAX_FILES);
      const items = files.map(f => h("li", {}, f.name + " (" + (f.size / 1048576).toFixed(1) + " MB)"));
      if (picked.length > files.length) items.push(h("li", { class: "muted" }, "Only the first " + B.limits.MAX_FILES + " files will be sent."));
      fileList.replaceChildren(...items); err.replaceChildren();
    });

    let consent = null;
    try { consent = await B.getMyConsent(); } catch (e) { consent = null; }
    const canStar = consentOk(consent);
    const shareCheck = h("input", { type: "checkbox", name: "share", checked: true });
    const shareLabel = () => h("label", { class: "check", style: { marginTop: "10px" } }, shareCheck,
      h("span", {}, "OK to share these on " + RELEASE_PLACES[0] + ", on " + RELEASE_PLACES[1] + ", and in " + RELEASE_PLACES[2] + ", never with your kid's name. Uncheck to keep them private."));
    const limitsHint = () => h("p", { class: "hint" }, "Up to " + B.limits.MAX_FILES + " files. Photos are shrunk automatically before they upload. Videos can be up to " + B.limits.MAX_SECONDS + " seconds and " + (CFG.MAX_VIDEO_MB || 50) + " MB.");
    const uploadArea = h("div", { class: "field", style: { marginTop: "14px" } });
    let mode = "none";
    const MODES = [
      ["none", "No thanks", "Just my written feedback."],
      ["no-faces", "Yes, photos or videos without faces", "Show hands and the experiment. No faces, names, school logos, or anything that shows where you live. You choose whether they can be shared."],
      ["star", "Yes, and my kid wants to star in it!", "Faces welcome. With a signed parent consent form on file, these can be shared in Kids in the Lab, on Galler Girls social media, and in talks and school visits. Never with your kid's name."]
    ];
    function drawUpload() {
      files = []; fileInput.value = ""; fileList.replaceChildren();
      if (mode === "none") { uploadArea.replaceChildren(); return; }
      if (mode === "no-faces") {
        uploadArea.replaceChildren(
          h("label", { for: "files" }, "Your photos or videos"),
          h("div", { class: "reminder", role: "note" }, "No faces, names, school logos or anything that shows where you live."),
          limitsHint(), fileInput, fileList, shareLabel());
        return;
      }
      if (canStar) {
        uploadArea.replaceChildren(
          h("label", { for: "files" }, "Your star photos or videos"),
          h("div", { class: "reminder", role: "note" }, "Faces are OK. Still no names, school logos or anything that shows where you live."),
          limitsHint(), fileInput, fileList, shareLabel());
        return;
      }
      uploadArea.replaceChildren(h("div", { class: "callout small", style: { margin: 0 } },
        h("b", {}, consentState(consent) === "waiting" ? "Almost there!" : "First, a parent signs a consent form"),
        h("p", { style: { margin: "6px 0 8px" } }, consentState(consent) === "waiting"
          ? "Your signed parent consent form is waiting for our check. Starring turns on as soon as we check it, usually within a few days. You can send photos without faces today."
          : "To keep kids safe, a parent or guardian needs to print, sign, and upload our consent form before kids can star with their faces. It takes about five minutes, and you only do it once. You can send photos without faces today."),
        consentState(consent) === "waiting" ? null : h("a", { class: "btn small sun", href: "#/account" }, "Set up starring on My account")));
    }
    const modeChoices = h("div", { class: "photo-choices", role: "radiogroup", "aria-label": "Add photos or videos" },
      ...MODES.map(([v, title, desc]) => {
        const input = h("input", { type: "radio", name: "photomode", value: v, checked: v === "none" });
        input.addEventListener("change", () => { mode = v; drawUpload(); err.replaceChildren(); });
        return h("label", { class: "photo-choice" }, input, h("span", {}, h("b", {}, title), h("small", {}, desc)));
      }));
    const mediaSection = h("div", { class: "field" },
      h("span", { class: "label" }, "Want to add photos or videos to your feedback?"),
      modeChoices, uploadArea);
    const f = h("form", { class: "form" },
      h("h1", {}, "Send feedback"),
      h("p", { class: "muted" }, "Flops are just as helpful as wins. Tell us exactly what happened."),
      err,
      h("div", { class: "field" }, h("label", { for: "experiment" }, "Which experiment?"),
        h("select", { id: "experiment", name: "experiment" }, ...EXPS.map(e => h("option", { value: e.id, selected: e.id === preset }, "Book " + e.book + ": " + e.title + " (" + e.lead + ")")))),
      h("div", { class: "field" }, h("label", { for: "kid" }, "Who tried it?"),
        h("select", { id: "kid", name: "kid" }, ...kids.map(k => h("option", { value: k.id }, k.nickname + " (" + k.age_range + ")")))),
      h("div", { class: "field" }, h("span", { class: "label" }, "Did it work?"),
        h("div", { class: "choice-row" }, ...WORKED.map(([v, t], i) => h("label", {}, h("input", { type: "radio", name: "worked", value: v, checked: i === 0 }), h("span", {}, t))))),
      h("div", { class: "field" }, h("span", { class: "label" }, "How fun was it?"), starWrap),
      h("div", { class: "field" }, h("label", { for: "results" }, "What were your results?"), h("p", { class: "hint" }, "Numbers are great. Distances, temperatures, weights, times, scores."), h("textarea", { id: "results", name: "results", maxlength: "2000" })),
      h("div", { class: "field" }, h("label", { for: "hard" }, "What was tricky or didn't work?"), h("textarea", { id: "hard", name: "hard", maxlength: "2000" })),
      h("div", { class: "field" }, h("label", { for: "improve" }, "How could we make it better?"), h("textarea", { id: "improve", name: "improve", maxlength: "2000" })),
      h("div", { class: "callout small" }, h("b", {}, "Ideas for this experiment"), hintBox),
      mediaSection,
      h("div", { class: "field" }, h("label", { class: "check" }, h("input", { type: "checkbox", name: "mediaOk" }),
        h("span", {}, "I'm the grown-up on this account. Any photos and videos follow the reminder above, and I'm OK with The Galler Girls using this feedback to improve the experiments and books."))),
      h("button", { class: "btn", type: "submit" }, "Send feedback")
    );
    function updateHints() { const e = exp(f.experiment.value); hintBox.replaceChildren(...e.tellUs.map(t => h("li", {}, t))); }
    f.experiment.addEventListener("change", updateHints); updateHints();

    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); err.replaceChildren();
      if (!rating) { err.replaceChildren(errorBox("Tap a star rating.")); return; }
      if (!f.mediaOk.checked) { err.replaceChildren(errorBox("Please check the box at the bottom.")); return; }
      if (!f.results.value.trim() && !f.hard.value.trim() && !f.improve.value.trim() && !files.length) { err.replaceChildren(errorBox("Tell us at least a little about how it went.")); return; }
      if (mode === "star" && !canStar) { err.replaceChildren(errorBox("Starring needs a signed parent consent form on file first. Pick \u201cNo thanks\u201d or \u201cwithout faces\u201d to send your feedback now.")); window.scrollTo(0, 0); return; }
      if (mode !== "none" && !files.length) { err.replaceChildren(errorBox("Choose at least one photo or video, or pick \u201cNo thanks.\u201d")); window.scrollTo(0, 0); return; }
      const btn = f.querySelector("button[type=submit]");
      await busy(btn, "Sending...", async () => {
        try {
          await B.createSubmission({
            experiment: f.experiment.value, kid_id: f.kid.value, worked: f.worked.value, rating,
            results: f.results.value.trim() || null, hard_part: f.hard.value.trim() || null, improve: f.improve.value.trim() || null,
            media_ok: true, photo_mode: mode, share_ok: (mode === "no-faces" || (mode === "star" && canStar)) && shareCheck.checked
          }, mode === "none" ? [] : files, (m) => { btn.textContent = m; });
          render(h("div", { class: "narrow form" }, h("h1", {}, "Thank you!"),
            h("p", {}, "The Galler Girls read every single one. Your feedback helps make the experiments work for kids everywhere."),
            h("div", { class: "hero-actions" }, h("a", { class: "btn", href: "#/account" }, "See my feedback"), h("a", { class: "btn ghost", href: "#/experiments" }, "Try another experiment"))));
        } catch (e) { err.replaceChildren(errorBox(e.message)); window.scrollTo(0, 0); }
      });
    });
    render(h("div", { class: "narrow" }, f));
  }

  async function pageAdmin() {
    const user = await requireUser(); if (!user) return;
    if (!user.profile.is_admin) { render(h("h1", {}, "Admins only"), h("p", {}, "This page is just for The Galler Girls.")); return; }
    const [subsAll, publicAll, consents] = await Promise.all([B.listAllSubmissions(), B.listPublicFeedback().catch(() => []), B.listConsents().catch(() => [])]);
    const all = subsAll.concat(publicAll).sort((a, b) => b.created_at.localeCompare(a.created_at));
    const isPub = (s) => s.source === "public";
    const stemCount = {}; publicAll.forEach(s => { if (s.stem_name) stemCount[s.stem_name] = (stemCount[s.stem_name] || 0) + 1; });
    const consentBy = {}; consents.forEach(c => { consentBy[c.uid] = c; });
    let inGallery = new Set();
    try { inGallery = new Set((await B.listGallery()).map(g => g.id)); } catch (e) { /* gallery empty or unavailable */ }
    const ownerOk = (s) => consentOk(consentBy[s.owner_id]);

    // ---- consent forms waiting for a check ----
    const consentPanel = h("section", { class: "panel" });
    async function drawConsents() {
      const waiting = consents.filter(c => consentState(c) === "waiting");
      const onFile = consents.filter(c => consentState(c) === "on-file").length;
      const items = [];
      for (const c of waiting) {
        const links = [];
        let n = 0;
        for (const p of c.form_paths) {
          n++;
          const url = await B.mediaUrl(p).catch(() => null);
          if (url) links.push(h("a", { href: url, target: "_blank", rel: "noopener", style: { marginRight: "12px" } }, "Open form " + n));
        }
        const who = (c.account.role === "teacher" ? "Teacher" + (c.account.org_name ? " · " + c.account.org_name : "") : "Parent") + " · account name " + (c.account.full_name || "unknown");
        const ok = h("button", { class: "btn small", type: "button" }, "I checked the signed form");
        ok.addEventListener("click", () => {
          if (!confirm("Confirm the form is hand-signed, the name matches " + c.signer + ", and it lists the children on this account? This turns on photos and videos for this account.")) return;
          busy(ok, "Saving...", async () => { try { await B.verifyConsent(c.uid); c.verified_at = new Date().toISOString(); drawConsents(); draw(); } catch (e) { alert(e.message); } });
        });
        items.push(h("div", { class: "sub-item" },
          h("header", {}, h("strong", {}, "Signed by " + c.signer), h("span", { class: "muted small" }, fmtDate(c.signed_at))),
          h("p", { class: "small muted", style: { margin: "6px 0" } }, who),
          h("p", { class: "small", style: { margin: "0 0 8px" } }, ...(links.length ? links : ["No form uploaded. Look in the " + CFG.CONTACT_EMAIL + " inbox."])),
          h("p", { class: "small", style: { margin: "0 0 8px" } }, "Check that it's hand-signed, the parent name matches, and the children listed match the nicknames on this account."),
          ok));
      }
      consentPanel.replaceChildren(
        h("h2", {}, "Parent consent forms"),
        h("p", { class: "small muted" }, onFile + " account" + (onFile === 1 ? " has" : "s have") + " consent on file. Only those accounts can send photos and videos."),
        ...(items.length ? items : [h("p", { class: "muted" }, "No forms waiting for a check.")]));
    }

    // ---- feedback list ----
    const listBox = h("div");
    const fExp = h("select", {}, h("option", { value: "" }, "All experiments"), ...EXPS.map(e => h("option", { value: e.id }, e.lead + ": " + e.title)));
    const fStatus = h("select", {}, h("option", { value: "" }, "Any status"), ...["new", "reviewed", "used"].map(s => h("option", { value: s }, s)));
    const fShare = h("select", {}, h("option", { value: "" }, "All feedback"), h("option", { value: "public" }, "No account (anonymous)"), h("option", { value: "share" }, "OK to share"), h("option", { value: "star" }, "Starring (faces)"), h("option", { value: "no-faces" }, "Photos without faces"), h("option", { value: "written" }, "Written only"));
    const stats = h("div", { class: "stats" }, ...EXPS.map(e => {
      const rows = all.filter(s => s.experiment === e.id);
      const avg = rows.length ? (rows.reduce((a, s) => a + s.rating, 0) / rows.length).toFixed(1) : "–";
      const worked = rows.filter(s => s.worked === "yes").length;
      return h("div", { class: "stat", style: { "--c": e.color } }, h("span", { class: "small muted" }, e.lead), h("b", {}, String(rows.length)), h("span", { class: "small" }, rows.length ? avg + "★ avg · " + worked + " worked" : "No feedback yet"));
    }));
    function galleryButtons(s) {
      const media = s.submission_media || [];
      if (!media.length) return null;
      if (s.photo_mode === "star" && !ownerOk(s)) return h("p", { class: "small muted", style: { margin: "6px 0 0" } }, "This account doesn't have consent on file right now. Don't share these.");
      if (!s.share_ok) return h("p", { class: "small muted", style: { margin: "6px 0 0" } }, "The parent marked these private. Don't share them." + (s.photo_mode !== "star" ? " Remove any that show a face." : ""));
      const tip = s.photo_mode !== "star" ? h("p", { class: "small", style: { margin: "6px 0 0", width: "100%" } }, h("b", {}, "No-faces upload. "), "Before adding, make sure there are no faces, names, school logos, or anything that shows where they live. If there's a face, remove it instead.") : null;
      return h("div", { class: "toolbar", style: { marginTop: "8px", marginBottom: 0 } }, tip, ...media.map((m, i) => {
        const gid = B.galleryId(s.id, m.path), on = inGallery.has(gid);
        const label = (m.mime.startsWith("video") ? "video " : "photo ") + (i + 1);
        const b = h("button", { class: "btn small" + (on ? " ghost" : " sun"), type: "button" }, on ? "Remove " + label + " from gallery" : "Add " + label + " to gallery");
        b.addEventListener("click", () => busy(b, "Saving...", async () => {
          try { if (on) { await B.removeFromGallery(s, m); inGallery.delete(gid); } else { await B.addToGallery(s, m); inGallery.add(gid); } draw(); }
          catch (e) { alert("Couldn't update the gallery. " + e.message); }
        }));
        return b;
      }));
    }
    async function draw() {
      const has = (s) => (s.submission_media || []).length > 0;
      const rows = all.filter(s => (!fExp.value || s.experiment === fExp.value) && (!fStatus.value || s.status === fStatus.value)
        && (!fShare.value || (fShare.value === "public" ? isPub(s) : fShare.value === "share" ? (s.share_ok && (s.photo_mode !== "star" || ownerOk(s)))
          : fShare.value === "written" ? !has(s) : (has(s) && s.photo_mode === fShare.value)))
        && (!fStem.value.trim() || (s.stem_name || "").toLowerCase().includes(fStem.value.trim().toLowerCase())));
      if (!rows.length) { listBox.replaceChildren(h("p", { class: "muted" }, "No feedback matches.")); return; }
      const items = [];
      for (const s of rows) {
        const note = h("textarea", { placeholder: "Private note (only admins see this)", style: { minHeight: "60px", marginTop: "8px" } }); note.value = s.admin_note || "";
        const btns = h("div", { class: "toolbar", style: { marginTop: "8px", marginBottom: 0 } }, ...["new", "reviewed", "used"].map(st =>
          h("button", { class: "btn small" + (s.status === st ? "" : " ghost"), onclick: async () => { await B.setStatus(s.id, st, note.value.trim() || null, isPub(s)); s.status = st; s.admin_note = note.value.trim() || null; draw(); } }, "Mark " + st)));
        if (isPub(s)) {
          const del = h("button", { class: "btn danger small", type: "button" }, "Delete");
          del.addEventListener("click", () => { if (!confirm("Delete this feedback for good?")) return; busy(del, "Deleting...", async () => { await B.deletePublicFeedback(s.id); all.splice(all.indexOf(s), 1); draw(); }); });
          btns.append(del);
        }
        const who = isPub(s) ? "No account · STEM name " + (s.stem_name || "none") + (s.stem_name ? " · " + stemCount[s.stem_name] + " feedback from this name" : "") : s.profiles ? (s.profiles.role === "teacher" ? "Teacher" + (s.profiles.org_name ? " · " + s.profiles.org_name : "") : "Parent") + " · " + s.profiles.full_name : "";
        items.push(h("div", { class: "sub-item" }, ...subSummary(s),
          h("p", { class: "small muted", style: { margin: "6px 0 0" } }, (s.kids && s.kids.age_range ? "Age " + s.kids.age_range + " · " : "") + who + (ownerOk(s) ? " · consent on file" : "")),
          await mediaThumbs(s.submission_media, async (m, kind) => {
            try {
              await B.removeMedia(m.path, s.id); inGallery.delete(B.galleryId(s.id, m.path));
              const stamp = "Removed 1 " + kind + " (privacy).";
              const newNote = (note.value.trim() ? note.value.trim() + " " : "") + stamp;
              await B.setStatus(s.id, s.status, newNote, isPub(s));
              s.admin_note = newNote;
              draw();
            } catch (e) { alert("Couldn't remove it. " + e.message); }
          }), galleryButtons(s), note, btns));
      }
      listBox.replaceChildren(...items);
    }
    const fStem = h("input", { type: "search", placeholder: "Search STEM name", style: { width: "auto" } });
    fExp.addEventListener("change", draw); fStatus.addEventListener("change", draw); fShare.addEventListener("change", draw); fStem.addEventListener("input", draw);
    const csv = h("button", { class: "btn ghost small" }, "Download all as spreadsheet (CSV)");
    csv.addEventListener("click", () => {
      const cols = ["created_at", "source", "experiment", "kid", "age_range", "role", "org", "worked", "rating", "results", "hard_part", "improve", "files", "photo_type", "ok_to_share", "consent_on_file", "status", "admin_note"];
      const esc = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const lines = [cols.join(",")].concat(all.map(s => [s.created_at, isPub(s) ? "no account" : "account", s.experiment, isPub(s) ? s.stem_name : s.kids && s.kids.nickname, s.kids && s.kids.age_range, s.profiles && s.profiles.role, s.profiles && s.profiles.org_name, s.worked, s.rating, s.results, s.hard_part, s.improve, (s.submission_media || []).length, s.photo_mode, s.share_ok ? "yes" : "no", ownerOk(s) ? "yes" : "no", s.status, s.admin_note].map(esc).join(",")));
      const a = h("a", { href: URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })), download: "experiment-feedback.csv" });
      document.body.append(a); a.click(); a.remove();
    });
    const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - RETENTION_YEARS);
    const old = all.filter(s => new Date(s.created_at) < cutoff);
    const retention = h("div", { class: "callout small" }, old.length
      ? [h("b", {}, old.length + " feedback item" + (old.length > 1 ? "s are" : " is") + " older than " + RETENTION_YEARS + " years. "),
         "The privacy page promises to delete feedback after " + RETENTION_YEARS + " years. ",
         (() => { const b = h("button", { class: "btn danger small", type: "button" }, "Delete them now");
           b.addEventListener("click", () => { if (!confirm("Delete " + old.length + " old feedback items and their photos and videos for good?")) return;
             busy(b, "Deleting...", async () => { for (const s of old) { if (isPub(s)) await B.deletePublicFeedback(s.id); else await B.deleteSubmissionAsAdmin(s); } pageAdmin(); }); }); return b; })()]
      : "Nothing is older than " + RETENTION_YEARS + " years, so there's nothing to clean up yet.");
    render(h("h1", {}, "Feedback inbox"), stats, consentPanel, retention, h("div", { class: "toolbar" }, fExp, fStatus, fShare, fStem, csv), listBox);
    drawConsents(); draw();
    svAdminPanel().then(p => app.append(p)).catch(() => {});
  }

  function pagePrivacy() {
    const mail = CFG.CONTACT_EMAIL;
    const contactLines = [h("li", {}, "Email ", h("a", { href: "mailto:" + mail }, mail))];
    if (CFG.CONTACT_ADDRESS) contactLines.push(h("li", {}, "Mail " + CFG.CONTACT_ADDRESS));
    if (CFG.CONTACT_PHONE) contactLines.push(h("li", {}, "Phone " + CFG.CONTACT_PHONE));
    render(h("div", { class: "narrow prose panel" },
      h("h1", {}, "Privacy and parent info"),
      h("p", {}, "This site is run by " + (CFG.OPERATOR_NAME || "The Galler Girls") + ", the authors of the Big Questions, Bright Futures books. We built it so kids can try our experiments and tell us how to make them better. Here is exactly what we collect, why, who sees it, how long we keep it, and how to delete it."),
      h("h2", {}, "Who runs this site"),
      h("ul", {}, h("li", {}, CFG.OPERATOR_NAME || "The Galler Girls"), ...contactLines),
      h("h2", {}, "Downloading is anonymous"),
      h("p", {}, "Anyone can download the experiment instructions without an account. We don't ask for anything to download them, and the site doesn't use ads, analytics, or tracking cookies."),
      h("h2", {}, "Written feedback without an account"),
      h("p", {}, "Anyone, including kids, can send written feedback without an account. We ask for the experiment, how it went, optionally an age range, and a STEM name. A STEM name is made only from science words and a number (like Curious Comet 27), so it can't be a real name. It lets us see when feedback comes from the same kid. The site gives each visitor a STEM name on their first visit and remembers it only on their own device (in the browser), so the same kid keeps the same name across the site. It's only sent to us when they send feedback, and we never use it to contact anyone. The form reminds kids not to type their name, school, email, phone number, or where they live, and the site automatically blanks out anything that looks like an email address or phone number before it's saved. If anything personal still gets through, we delete it. We never publish this feedback as written. We may describe what testers found in general terms."),
      h("h2", {}, "The reader survey"),
      h("p", {}, "Readers of The Tessera Files can answer a short survey about each chapter, without an account. It's anonymous. We ask who's answering (kid, parent, teacher), an age group, a grade, and reading habits, then multiple-choice and 1 to 5 ratings about the chapter. There are no boxes to type in. A parent or guardian has to say it's OK before a kid starts. The site makes a random code and keeps it only in that browser so we can see how one reader felt across chapters. It isn't a name, it isn't used to contact anyone, and it isn't shared or used for ads. To start over with a new code, clear the site's data in your browser."),
      h("h2", {}, "Only grown-ups have accounts"),
      h("p", {}, "To send photos or videos, a parent, guardian, or teacher makes the account, confirms their email, gives permission, and does all the uploading. Kids never get their own login and never give us their email or full name."),
      h("h2", {}, "What we collect and why"),
      h("ul", {},
        h("li", {}, h("b", {}, "From the grown-up. "), "Your name, email, and password, so you can log in and we can reach you if something goes wrong. Whether you're a parent or a teacher, plus your school or club name if you're a teacher, so we know what setting the feedback came from. The date you gave permission."),
        h("li", {}, h("b", {}, "About each kid. "), "A first name or nickname and an age range, so we can tell which experiments work for which ages. Nothing else."),
        h("li", {}, h("b", {}, "Written feedback you choose to send. "), "Ratings and written answers, so we can see what worked and fix what didn't."),
        h("li", {}, h("b", {}, "Photos or videos without faces, if you choose. "), "Hands and the experiment only, so we can see how it really went."),
        h("li", {}, h("b", {}, "Star photos and videos with faces, only with consent on file. "), "Your typed name, the date, and a photo or scan of the hand-signed parent consent form are kept as proof of your permission.")),
      h("p", {}, "Photos are shrunk before they upload. No photo or video should show names, school logos, or anything that shows where you live."),
      h("p", {}, "We use your feedback only to improve the experiments and the books. We may describe what testers found in general terms, without names. We never sell your information, we don't show ads, and we don't use it to market to you or your kids."),
      h("h2", {}, "Your choices when you send feedback"),
      h("ul", {},
        h("li", {}, h("b", {}, "Written feedback only. "), "Anyone, with or without an account."),
        h("li", {}, h("b", {}, "Add photos or videos without faces. "), "Any grown-up with a verified account. You choose whether they're OK to share. If one shows a face by mistake, we delete it and never share it."),
        h("li", {}, h("b", {}, "Let your kid star, faces and all. "), "The parent (or each child's parent, for teachers) prints, signs, and sends our parent consent form first. We check every form before starring is turned on for that account.")),
      h("h2", {}, "Sharing photos and videos"),
      h("p", {}, "On each feedback with photos or videos, you choose whether they're OK to share. Only those can appear on " + RELEASE_PLACES[0] + " (the Kids in the Lab gallery), on " + RELEASE_PLACES[1] + ", and in " + RELEASE_PLACES[2] + ". They show the experiment and age range only, never a child's name. Star photos with faces can only be shared once your consent form is checked. Anything you mark private is seen only by you and The Galler Girls."),
      h("p", {}, "You can take back starring permission anytime on My account or by emailing us. That deletes every photo and video from your account right away and removes them from the gallery. We'll also take down any social media posts that used them within 30 days. We can't pull back copies other people may have already saved, and we can't undo a talk that already happened."),
      h("h2", {}, "Who sees it"),
      h("p", {}, "Only The Galler Girls, the authors of the books, except photos and videos you marked OK to share (star photos only after your consent form was checked). You can see your own account and feedback. No other family, teacher, or visitor can see anything you send."),
      h("h2", {}, "Services that hold the information for us"),
      h("p", {}, "We don't sell or give your information to anyone. These companies store or deliver it for us, only to run this site."),
      h("ul", {},
        h("li", {}, h("b", {}, "Google Firebase "), "stores accounts, feedback, photos, and videos in the United States."),
        h("li", {}, h("b", {}, "Resend "), "sends the sign-up and password emails, so it receives your email address."),
        h("li", {}, h("b", {}, "GitHub Pages "), "shows the website's pages. It doesn't receive anything you type into forms.")),
      h("h2", {}, "How long we keep it"),
      h("p", {}, "We keep feedback, photos, and videos for up to " + RETENTION_YEARS + " years after you send them, then delete them. Shared photos stay in the gallery until you take back permission or the " + RETENTION_YEARS + " years are up. Your account, your kids' nicknames, and your consent form stay until you delete your account, because the form is our proof of your permission."),
      h("h2", {}, "Your choices as a parent"),
      h("ul", {},
        h("li", {}, "Review everything we have about your kid anytime on My account. It shows their nickname, age range, every piece of feedback, and every photo and video."),
        h("li", {}, "Delete any piece of feedback, with its photos and videos, from My account."),
        h("li", {}, "Remove a kid's nickname from My account."),
        h("li", {}, "Stop sending feedback anytime. Nothing more is collected unless you send it."),
        h("li", {}, "Press \u201cDelete my account and everything in it\u201d at the bottom of My account. That instantly erases your account, your kids' nicknames, all your feedback, every photo and video, and your consent form."),
        h("li", {}, "Or email ", h("a", { href: "mailto:" + mail }, mail), " and we'll delete everything within 30 days.")),
      h("p", {}, "Photos and videos are always optional. You can send written feedback only."),
      h("h2", {}, "How we protect it"),
      h("p", {}, "The site uses a secure (HTTPS) connection. Each family's information is locked so only that family and The Galler Girls can open it. Only a small number of admins on The Galler Girls team can see feedback."),
      h("h2", {}, "Teachers and clubs"),
      h("p", {}, "If you sign up as a teacher or club leader, please make sure you have each family's permission, following your school or organization's photo and media rules, before adding students or uploading anything. For photos and videos, upload one hand-signed parent consent form per child."),
      h("h2", {}, "Questions"),
      h("p", {}, "Email ", h("a", { href: "mailto:" + mail }, mail), ". A grown-up will answer."),
      h("p", { class: "small muted" }, "Version " + CFG.CONSENT_VERSION)
    ));
  }

  function pageNotFound() { render(h("h1", {}, "Page not found"), h("p", {}, h("a", { href: "#/" }, "Back home"))); }

  // ---------- reader survey (The Tessera Files, Book 1 opening) ----------
  // Anonymous: no names, emails, schools, cities, photos, or location. A random ID stays in this browser
  // so one reader's answers across chapters can be linked. Sections open only when listed in SURVEY_LIVE.
  const SV = window.SURVEY || { order: [], sections: {} };
  const SV_KEY = "tessera-survey-v1";
  const SV_SCALE = ["Not at all", "A little", "Somewhat", "Mostly", "Totally"];
  const SV_CHAPTERS = SV.order.filter(k => k !== "about" && k !== "every");
  const SV_BADGE = { about: "Hi", file0: "0", ch1: "1", ch2: "2", ch3: "3", ch4: "4", ch5: "5", ch6: "6", ch7: "7", final: "★" };
  const SV_BLURB = { about: "A few quick questions about you", file0: "The file that starts it all", final: "Your thoughts on the whole opening" };
  const svBlurb = (k) => SV_BLURB[k] || (SV.sections[k].title.indexOf("Classified") >= 0 ? "Plus Classified File 001" : "Questions about this chapter");
  function svState() {
    let s = null; try { s = JSON.parse(localStorage.getItem(SV_KEY)); } catch (e) { s = null; }
    if (!s || !s.id) {
      const a = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(a);
      s = { id: Array.from(a, b => b.toString(36).padStart(2, "0")).join("").slice(0, 24), done: {}, about: null };
      try { localStorage.setItem(SV_KEY, JSON.stringify(s)); } catch (e) { /* private browsing */ }
    }
    s.done = s.done || {};
    return s;
  }
  function svSave(s) { try { localStorage.setItem(SV_KEY, JSON.stringify(s)); } catch (e) { /* private browsing */ } }
  const svPreview = () => sessionStorage.getItem("tessera-survey-preview") === "1";
  const svLive = () => svPreview() ? SV_CHAPTERS.slice() : SV_CHAPTERS.filter(k => (CFG.SURVEY_LIVE || []).indexOf(k) >= 0);

  function svQuestion(q, store) {
    const name = "q_" + q.id;
    const wrap = h("fieldset", { class: "sv-q" }, h("legend", {}, q.text));
    const set = (v) => { store[q.id] = v; wrap.classList.add("answered"); };
    if (q.type === "rating") {
      const row = h("div", { class: "sv-scale" });
      SV_SCALE.forEach((lab, i) => {
        const input = h("input", { type: "radio", name, value: String(i + 1), onchange: () => set(i + 1) });
        row.append(h("label", { class: "sv-pill" }, input, h("b", {}, String(i + 1)), h("span", {}, lab)));
      });
      wrap.append(row);
    } else if (q.type === "stars") {
      const row = h("div", { class: "sv-stars", role: "radiogroup", "aria-label": q.text });
      const btns = [];
      for (let i = 1; i <= 5; i++) {
        const b = h("button", { type: "button", class: "sv-star", role: "radio", "aria-checked": "false", "aria-label": i + " star" + (i > 1 ? "s" : "") }, "★");
        b.addEventListener("click", () => { set(i); btns.forEach((x, k) => { x.classList.toggle("on", k < i); x.setAttribute("aria-checked", k === i - 1 ? "true" : "false"); }); });
        btns.push(b); row.append(b);
      }
      wrap.append(row);
    } else {
      const multi = q.type === "multi";
      const row = h("div", { class: "sv-opts" });
      q.options.forEach(o => {
        const input = h("input", { type: multi ? "checkbox" : "radio", name, value: o });
        input.addEventListener("change", () => {
          if (multi) { const picked = Array.from(row.querySelectorAll("input:checked")).map(x => x.value); if (picked.length) set(picked); else { delete store[q.id]; wrap.classList.remove("answered"); } }
          else set(o);
        });
        row.append(h("label", { class: "sv-pill opt" }, input, h("span", {}, o)));
      });
      if (multi) wrap.append(h("p", { class: "hint", style: { margin: "0 0 6px" } }, "Pick all that apply."));
      wrap.append(row);
    }
    return wrap;
  }
  function svHeader(sub, k) {
    if (k) return [
      svPreview() ? h("div", { class: "callout small" }, h("b", {}, "Preview mode. "), "Answers are marked as tests. ", h("a", { href: "#/survey", onclick: () => sessionStorage.removeItem("tessera-survey-preview") }, "Leave preview")) : null,
      h("div", { class: "sv-hero" }, h("i", { class: "sv-badge big", "aria-hidden": "true" }, SV_BADGE[k]),
        h("div", {}, h("p", { class: "sv-hero-kick" }, "The Tessera Files · Book 1 survey"), h("h1", {}, sub)))
    ];
    return [
      svPreview() ? h("div", { class: "callout small" }, h("b", {}, "Preview mode. "), "Every section is open and answers are marked as tests, so they're left out of the results. ", h("a", { href: "#/survey", onclick: () => sessionStorage.removeItem("tessera-survey-preview") }, "Leave preview")) : null,
      h("p", { class: "kicker", style: { margin: "0 0 4px" } }, "The Tessera Files · Book 1"),
      h("h1", {}, sub)
    ];
  }
  async function svSubmit(btn, section, store, after) {
    const st = svState();
    const qs = (section === "about" ? [] : SV.sections.every.qs).concat(SV.sections[section].qs);
    const answers = {}; qs.forEach(q => { if (store[q.id] != null) answers[q.id] = store[q.id]; });
    const reverse = qs.filter(q => q.reverse).map(q => q.id);
    await busy(btn, "Sending...", async () => {
      await B.sendSurvey({ anonId: st.id, section, answers, reverse, role: section === "about" ? answers.about_q01 : st.about && st.about.role, age: section === "about" ? answers.about_q02 : st.about && st.about.age, preview: svPreview() });
      if (section === "about") st.about = { role: answers.about_q01 || null, age: answers.about_q02 || null };
      st.done[section] = new Date().toISOString(); svSave(st); after();
    });
  }
  function svErr(e) {
    const m = String(e && e.message || e);
    return /permission|insufficient|wasn.t allowed/i.test(m) ? "Your answers couldn't be saved yet. The survey is still being set up. Please try again later." : m;
  }
  function pageSurvey(a, b) {
    if (a === "preview") { sessionStorage.setItem("tessera-survey-preview", "1"); go("#/survey"); return; }
    const live = svLive(), st = svState();
    if (!live.length) { render(h("div", { class: "narrow panel" }, ...svHeader("Reader survey"), h("p", {}, "The reader survey isn't open yet. Check back soon!"), h("a", { class: "btn", href: "#/" }, "Back home"))); return; }
    if (!st.about) return svAbout();
    if (a && live.indexOf(a) >= 0) return svChapter(a);
    // list of open sections
    const list = h("div", { class: "sv-list" }, ...live.map(k => {
      const done = !!st.done[k];
      return h("a", { class: "sv-item sv-t-" + k + (done ? " done" : ""), href: done ? null : "#/survey/" + k },
        h("i", { class: "sv-badge", "aria-hidden": "true" }, done ? "✔" : SV_BADGE[k]),
        h("div", { class: "sv-item-txt" }, h("b", {}, SV.sections[k].title), h("small", {}, done ? "Done. Thank you!" : svBlurb(k))),
        h("span", { class: "sv-go" }, done ? "Done" : "Start →"));
    }));
    const pv = svHeader("Reader survey")[0];
    const dots = h("div", { class: "sv-dots", "aria-hidden": "true" }, ...live.map(k => h("i", { class: "sv-t-" + k + (st.done[k] ? " on" : "") })));
    render(h("div", { class: "narrow sv-home" }, pv,
      h("div", { class: "sv-hero sv-rainbow" }, h("i", { class: "sv-badge big", "aria-hidden": "true" }, "?"),
        h("div", {}, h("p", { class: "sv-hero-kick" }, "The Tessera Files · Book 1"), h("h1", {}, "Reader survey"), dots)),
      h("p", { class: "sv-intro" }, "Pick a chapter you've finished reading. There are no right or wrong answers. Tell us what you really think, because that's how we make the book better."),
      list, h("p", { class: "small muted", style: { marginTop: "16px" } }, "This survey is anonymous. We never ask for your name, email, school, or where you live. ", h("a", { href: "#/privacy" }, "Privacy and parent info"))));
  }
  // One survey page: required questions, a progress bar, and optional ones behind "Want to answer more?"
  function svForm(opts) {
    const store = {};
    const req = opts.req, opt = opts.opt;
    const fill = h("i"), label = h("span");
    const bar = h("div", { class: "sv-progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(req.length) }, h("div", { class: "sv-track" }, fill), label);
    let optOpen = false;
    function prog() {
      const rDone = req.filter(q => store[q.id] != null).length;
      const total = req.length + (optOpen ? opt.length : 0);
      const done = rDone + (optOpen ? opt.filter(q => store[q.id] != null).length : 0);
      fill.style.width = (total ? Math.round(done / total * 100) : 0) + "%";
      label.textContent = rDone < req.length ? rDone + " of " + req.length + " required questions answered" : (optOpen ? done + " of " + total + " answered. You can send anytime." : "All required questions answered!");
      bar.setAttribute("aria-valuenow", String(rDone));
    }
    const make = (q) => { const el = svQuestion(q, store); el.addEventListener("change", prog); el.addEventListener("click", () => setTimeout(prog, 0)); return el; };
    const reqEls = req.map(make);
    const optBox = h("div", { class: "sv-opt", hidden: true }, h("h2", {}, "Optional questions"), h("p", { class: "muted", style: { margin: "0 0 4px" } }, "Answer as many as you like, or skip them."), ...opt.map(make));
    const more = h("button", { class: "btn ghost sv-more", type: "button" }, "Want to answer more? (" + opt.length + " optional questions)");
    more.addEventListener("click", () => { optOpen = true; optBox.hidden = false; more.hidden = true; prog(); optBox.querySelector("fieldset").scrollIntoView({ behavior: "smooth", block: "start" }); });
    const msg = h("div");
    const btn = h("button", { class: "btn", type: "button" }, opts.submitLabel || "Send my answers");
    btn.addEventListener("click", () => {
      msg.replaceChildren();
      if (opts.check && !opts.check(msg)) return;
      const missing = req.filter(q => store[q.id] == null);
      reqEls.forEach((el, i) => el.classList.toggle("missing", store[req[i].id] == null));
      if (missing.length) {
        msg.append(errorBox("Please answer the " + (missing.length === 1 ? "question" : missing.length + " questions") + " marked in red. Then press the button again."));
        reqEls[req.indexOf(missing[0])].scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      opts.onSubmit(btn, store).catch(e => msg.replaceChildren(errorBox(svErr(e))));
    });
    prog();
    return h("div", {}, bar, opts.top || null, h("div", { class: "sv-form" }, ...(opts.reqHeads ? opts.reqHeads(reqEls) : reqEls)),
      opt.length ? more : null, optBox, msg, h("div", { class: "hero-actions" }, btn, opts.back || null));
  }
  function svAbout() {
    const qs = SV.sections.about.qs;
    const ok = h("input", { type: "checkbox", id: "svOk" });
    render(h("div", { class: "narrow sv-t-about" }, ...svHeader("About you", "about"),
      h("p", { class: "sv-intro" }, "Before the chapter questions, tell us a little about yourself. You only do this once. We don't ask for your name, email, school, or where you live."),
      svForm({
        req: qs.filter(q => q.req), opt: qs.filter(q => !q.req), submitLabel: "Start the survey",
        top: h("label", { class: "sv-consent" }, ok, h("span", {}, "A parent or guardian said I can take this survey.")),
        check: (msg) => { if (ok.checked) return true; msg.append(errorBox("Please check the box to show a parent or guardian said you can take this survey.")); ok.focus(); return false; },
        onSubmit: (btn, store) => svSubmit(btn, "about", store, () => pageSurvey())
      })));
  }
  function svChapter(k) {
    const st = svState();
    if (st.done[k]) { go("#/survey"); return; }
    const sec = SV.sections[k], ev = SV.sections.every.qs;
    const evReq = ev.filter(q => q.req), chReq = sec.qs.filter(q => q.req);
    render(h("div", { class: "narrow sv-t-" + k }, ...svHeader(sec.title, k),
      h("p", { class: "sv-intro" }, "Pick the answer that fits best. For ratings, 1 means not at all and 5 means totally."),
      svForm({
        req: evReq.concat(chReq), opt: ev.filter(q => !q.req).concat(sec.qs.filter(q => !q.req)),
        reqHeads: (els) => [h("h2", {}, "Every chapter"), ...els.slice(0, evReq.length), h("h2", {}, "About " + sec.title), ...els.slice(evReq.length)],
        back: h("a", { class: "btn ghost", href: "#/survey" }, "Back"),
        onSubmit: (btn, store) => svSubmit(btn, k, store, () => {
          const nextK = svLive().find(x => !svState().done[x]);
          render(h("div", { class: "narrow sv-t-" + k }, ...svHeader("Thank you!", k),
            h("p", {}, "Your answers for " + sec.title + " were sent. They really help us make the book better."),
            h("div", { class: "hero-actions" }, nextK ? h("a", { class: "btn sv-next sv-t-" + nextK, href: "#/survey/" + nextK }, "Next: " + SV.sections[nextK].title) : null, h("a", { class: "btn ghost", href: "#/survey" }, "All survey sections"))));
        })
      })));
  }

  // admin: survey results panel with filters and CSV exports
  async function svAdminPanel() {
    const box = h("section", { class: "panel", id: "survey-results" });
    let rows = [];
    try { rows = await B.listSurvey(); } catch (e) { box.append(h("h2", {}, "Reader survey"), errorBox(e.message)); return box; }
    const qById = {}; SV.order.forEach(k => SV.sections[k].qs.forEach(q => { qById[q.id] = Object.assign({ section: k }, q); }));
    const esc = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const dl = (name, lines) => { const a = h("a", { href: URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })), download: name }); document.body.append(a); a.click(); a.remove(); };
    const sectionOrder = ["about"].concat(SV_CHAPTERS);
    const AGES = SV.sections.about.qs[1].options, ROLES = SV.sections.about.qs[0].options;
    const sel = (lab, opts) => h("label", { class: "small" }, lab + " ", h("select", {}, h("option", { value: "" }, "All"), ...opts.map(o => h("option", { value: o[0] }, o[1]))));
    const fCh = sel("Chapter", sectionOrder.map(k => [k, SV.sections[k].title]));
    const fAge = sel("Age", AGES.map(a => [a, a]).concat([["__none", "Not given"]]));
    const fRole = sel("Who is answering", ROLES.map(a => [a, a]).concat([["__none", "Not given"]]));
    const incl = h("input", { type: "checkbox" });
    const v = (lab) => lab.querySelector("select").value;
    const match = (val, f) => !f || (f === "__none" ? !val : val === f);
    function use() { return rows.filter(r => (incl.checked || !r.preview) && match(r.section, v(fCh)) && match(r.age, v(fAge)) && match(r.role, v(fRole))); }
    const body = h("div");
    function draw() {
      const R = use(), byS = {};
      R.forEach(r => { (byS[r.section] = byS[r.section] || []).push(r); });
      const readers = new Set(R.map(r => r.anonId)).size;
      body.replaceChildren(
        h("p", {}, R.length + " submissions from " + readers + " anonymous reader" + (readers === 1 ? "" : "s") + " match these filters."),
        h("table", { class: "sv-tbl" }, h("tr", {}, h("th", {}, "Section"), h("th", {}, "Responses"), h("th", {}, "Wanted to keep reading (avg 1 to 5)"), h("th", {}, "Felt too long (avg, low is good)")),
          ...sectionOrder.filter(k => !v(fCh) || k === v(fCh)).map(k => { const list = byS[k] || [];
            const avg = (qid) => { const vals = list.map(r => r.answers && r.answers[qid]).filter(x => typeof x === "number"); return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : ""; };
            return h("tr", {}, h("td", {}, SV.sections[k].title), h("td", {}, String(list.length)), h("td", {}, k === "about" ? "" : avg("every_q01")), h("td", {}, k === "about" ? "" : avg("every_q09"))); })));
    }
    const rawBtn = h("button", { class: "btn ghost small", type: "button" }, "Download every answer (CSV)");
    rawBtn.addEventListener("click", () => {
      const lines = [["anon_id", "chapter", "question_id", "question", "type", "required_or_optional", "low_is_good", "answer", "who_is_answering", "reader_age", "date", "preview"].join(",")];
      use().forEach(r => Object.entries(r.answers || {}).forEach(([qid, val]) => { const q = qById[qid] || {};
        lines.push([r.anonId, SV.sections[r.section] ? SV.sections[r.section].title : r.section, qid, q.text, q.type, q.req ? "required" : "optional", (r.reverse || []).indexOf(qid) >= 0 || q.reverse ? "yes" : "no", Array.isArray(val) ? val.join("; ") : val, r.role, r.age, r.created_at, r.preview ? "yes" : "no"].map(esc).join(",")); }));
      dl("tessera-survey-answers.csv", lines);
    });
    const sumBtn = h("button", { class: "btn ghost small", type: "button" }, "Download summary by chapter, age, and who is answering (CSV)");
    sumBtn.addEventListener("click", () => {
      const agg = {};
      use().forEach(r => Object.entries(r.answers || {}).forEach(([qid, val]) => { const q = qById[qid]; if (!q) return;
        [["All", "All"], [r.age || "Not given", "All"], ["All", r.role || "Not given"]].forEach(([age, role]) => {
          const key = r.section + "|" + qid + "|" + age + "|" + role;
          const a = agg[key] = agg[key] || { section: r.section, q, age, role, n: 0, sum: 0, counts: {} }; a.n++;
          if (typeof val === "number") a.sum += val; (Array.isArray(val) ? val : [val]).forEach(x => { a.counts[x] = (a.counts[x] || 0) + 1; }); }); }));
      const lines = [["chapter", "question_id", "question", "type", "required_or_optional", "low_is_good", "reader_age", "who_is_answering", "responses", "average_1_to_5", "answer_counts"].join(",")];
      const ord = ["All"].concat(AGES, ROLES, ["Not given"]);
      Object.values(agg).sort((x, y) => sectionOrder.indexOf(x.section) - sectionOrder.indexOf(y.section) || x.q.id.localeCompare(y.q.id) || ord.indexOf(x.age) - ord.indexOf(y.age) || ord.indexOf(x.role) - ord.indexOf(y.role)).forEach(a => {
        const numeric = a.q.type === "rating" || a.q.type === "stars";
        lines.push([SV.sections[a.section].title, a.q.id, a.q.text, a.q.type, a.q.req ? "required" : "optional", a.q.reverse ? "yes" : "no", a.age, a.role, a.n, numeric ? (a.sum / a.n).toFixed(2) : "", Object.entries(a.counts).map(([k2, c]) => k2 + ": " + c).join("; ")].map(esc).join(","));
      });
      dl("tessera-survey-summary.csv", lines);
    });
    [fCh, fAge, fRole].forEach(l => l.querySelector("select").addEventListener("change", draw)); incl.addEventListener("change", draw);
    box.append(h("h2", {}, "Reader survey (The Tessera Files)"),
      h("p", { class: "small muted" }, "Survey link: " + location.origin + location.pathname + "#/survey · Test link (answers marked as tests): #/survey/preview"),
      h("div", { class: "toolbar" }, fCh, fAge, fRole, h("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "center" } }, incl, "Include test answers")),
      body, h("div", { class: "toolbar" }, rawBtn, sumBtn),
      h("p", { class: "small muted" }, "Downloads use the filters above. low_is_good = yes marks problem-check questions, where a LOW score is the good result."));
    draw();
    return box;
  }

  // ---------- router ----------
  async function route() {
    await renderNav();
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const [p, a] = parts;
    try {
      if (!p) return pageHome();
      if (p === "experiments") return a ? pageExperiment(a) : pageExperiments();
      if (p === "join") return pageJoin();
      if (p === "login") return pageLogin();
      if (p === "forgot") return pageForgot();
      if (p === "new-password") return pageNewPassword();
      if (p === "account") return pageAccount();
      if (p === "feedback") return pageFeedback(a);
      if (p === "privacy") return pagePrivacy();
      if (p === "gallery") return pageGallery();
      if (p === "stem-name") return pageStemName(a);
      if (p === "not-you") { showWelcome("ask"); return pageHome(); }
      if (p === "admin") return pageAdmin();
      if (p === "survey") return pageSurvey(a, parts[2]);
      pageNotFound();
    } catch (e) {
      render(h("h1", {}, "Something went wrong"), errorBox(e.message), h("a", { class: "btn", href: "#/" }, "Back home"));
    }
  }
  B.onAuthChange(() => renderNav());
  if (B.demo) document.getElementById("demo-banner").hidden = false;
  window.addEventListener("hashchange", route);
  route().then(maybeWelcome);
})();
