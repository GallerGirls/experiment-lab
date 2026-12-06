(function () {
  const B = window.Backend;
  const CFG = window.SITE_CONFIG || {};
  const EXPS = window.EXPERIMENTS || [];
  const app = document.getElementById("app");
  const nav = document.getElementById("nav");
  const AGE_RANGES = ["Under 8", "8 to 9", "10 to 11", "12 to 13", "14 and up"];
  const WORKED = [["yes", "Yes!"], ["sort of", "Sort of"], ["no", "Not yet"]];
  const RELEASE_PLACES = ["the Experiment Lab website", "Galler Girls social media", "talks and school visits"];
  const RELEASE_TEXT = "I'm the parent or legal guardian of every child shown in these photos and videos, or a teacher or club leader with written permission from each child's parent or guardian. I give The Galler Girls permission to share them on " + RELEASE_PLACES[0] + ", on " + RELEASE_PLACES[1] + ", and in " + RELEASE_PLACES[2] + ". They will be shown with the experiment and age range only, never a child's name. I can take back this permission anytime from My account, and that deletes these photos and videos. Nothing is shared until The Galler Girls receive and check my hand-signed release form.";
  const RETENTION_YEARS = CFG.RETENTION_YEARS || 2;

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
    const items = [h("a", { href: "#/experiments" }, "Experiments"), h("a", { href: "#/gallery" }, "Kids in the Lab")];
    if (user) {
      items.push(h("a", { href: "#/feedback" }, "Send feedback"));
      items.push(h("a", { href: "#/account" }, "My account"));
      if (user.profile && user.profile.is_admin) items.push(h("a", { href: "#/admin" }, "Admin"));
      items.push(h("button", { class: "linkish", onclick: async () => { await B.signOut(); go("#/"); } }, "Log out"));
    } else {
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
    const dots = [
      [EXPS[0], "8%", "6%", "44%"], [EXPS[1], "54%", "2%", "38%"], [EXPS[2], "2%", "52%", "36%"],
      [EXPS[3], "40%", "40%", "34%"], [EXPS[4], "66%", "58%", "32%"]
    ];
    render(
      h("section", { class: "hero" },
        h("div", {},
          h("span", { class: "test-badge" }, "Kid testers wanted"),
          h("h1", {}, "Try the experiments from the books. Help us make them better."),
          h("p", { class: "lead" }, "Five kids. Five big questions. Five real experiments you can do at home or in class. Download the free instructions, try one out, and tell us what worked and what flopped. Your photos, videos, and ideas help shape the Big Questions, Bright Futures books."),
          h("div", { class: "hero-actions" },
            h("a", { class: "btn sun", href: "#/experiments" }, "See the experiments"),
            h("a", { class: "btn ghost", href: "#/join" }, "Grown-ups, sign up to send feedback")
          )
        ),
        h("div", { class: "hero-art", "aria-hidden": "true" },
          ...dots.map(([e, l, t, s]) => h("div", { class: "dot", style: { left: l, top: t, width: s, height: s, background: e.color } }, e.lead))
        )
      ),
      h("h2", {}, "How it works"),
      h("ol", { class: "steps-3" },
        h("li", {}, h("h3", {}, "Download and try it"), h("p", {}, "Pick an experiment and download the printable instructions. No account needed. Test it with what you have at home.")),
        h("li", {}, h("h3", {}, "A grown-up signs up"), h("p", {}, "To send feedback, a parent, guardian, teacher, or club leader makes a free account and adds kids by first name or nickname only.")),
        h("li", {}, h("h3", {}, "Tell us how it went"), h("p", {}, "Rate it, tell us what was tricky, and send photos or short videos of your setup and results."))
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
          user ? h("a", { class: "btn ghost", href: "#/feedback/" + e.id }, "I tried it. Send feedback")
               : h("a", { class: "btn ghost", href: "#/join" }, "Tried it? Grown-ups, sign up to send feedback")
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
      galleryBox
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
          h("li", {}, "Only if you choose to send them: feedback, photos, and videos. Faces only with a hand-signed release."),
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
      s.release ? h("p", { class: "small", style: { margin: "6px 0 0" } },
        s.release_withdrawn_at ? h("span", { class: "status" }, "Release withdrawn " + fmtDate(s.release_withdrawn_at))
          : s.release_verified_at ? h("span", { class: "status used" }, "Photo release checked · signed by " + s.release.signer)
          : h("span", { class: "status new" }, "Photo release signed by " + s.release.signer + " · waiting for signed form check")) : null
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
        let withdraw = null;
        if (s.release && !s.release_withdrawn_at) {
          withdraw = h("button", { class: "btn ghost small" }, "Take back photo permission");
          withdraw.addEventListener("click", () => {
            if (!confirm("Take back permission to share these photos and videos? They'll be deleted from the site and from our files. Your written feedback stays.")) return;
            busy(withdraw, "Updating...", async () => { try { await B.withdrawRelease(s); loadSubs(); } catch (e) { alert(e.message); } });
          });
        }
        items.push(h("div", { class: "sub-item" }, ...subSummary(s), await mediaThumbs(s.submission_media), h("div", { class: "toolbar", style: { marginTop: "10px", marginBottom: 0 } }, del, withdraw)));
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
      deleteAccountPanel()
    );
    loadKids(); loadSubs();
  }

  async function pageFeedback(preset) {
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

    const sigInput = h("input", { type: "text", id: "sig", name: "sig", autocomplete: "name", maxlength: "100", placeholder: "Your full name" });
    const sigWrap = h("div", { class: "field", hidden: true, style: { marginTop: "12px" } },
      h("label", { for: "sig" }, "Type your full name to sign"),
      h("p", { class: "hint" }, "Typing your name here counts as your signature. Today's date is saved with it."), sigInput);
    const formInput = h("input", { type: "file", id: "relform", accept: "image/*,application/pdf" });
    const formWrap = h("div", { class: "field", hidden: true },
      h("label", { for: "relform" }, "Upload your hand-signed release form"),
      h("p", { class: "hint" }, "Download the ", h("a", { href: "sheets/photo-release-form.pdf", target: "_blank", rel: "noopener" }, "photo release form (PDF)"),
        ", print it, fill it in, sign it, and upload a clear photo or scan here. You can also email it to " + CFG.CONTACT_EMAIL + " instead. We won't share anything until we've checked it."),
      formInput);
    const relCheck = h("input", { type: "checkbox", name: "release" });
    relCheck.addEventListener("change", () => { sigWrap.hidden = !relCheck.checked; formWrap.hidden = !relCheck.checked; });
    const releaseBox = h("div", { class: "callout" },
      h("b", {}, "Optional photo and video release"),
      h("p", { class: "small", style: { margin: "6px 0 10px" } }, "Want your kid to show up doing the experiment? Sign this and faces are OK. Skip it and please keep faces out."),
      h("label", { class: "check" }, relCheck, h("span", { class: "small" }, RELEASE_TEXT)),
      sigWrap, formWrap);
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
      h("div", { class: "field" }, h("label", { for: "files" }, "Photos or videos (optional)"),
        h("div", { class: "reminder", role: "note" }, "No names, school logos or anything that shows where you live. Faces are OK only if you sign the photo release below."),
        h("p", { class: "hint" }, "Up to " + B.limits.MAX_FILES + " files. Photos are shrunk automatically before they upload. Videos can be up to " + B.limits.MAX_SECONDS + " seconds and " + (CFG.MAX_VIDEO_MB || 50) + " MB."),
        fileInput, fileList),
      releaseBox,
      h("div", { class: "field" }, h("label", { class: "check" }, h("input", { type: "checkbox", name: "mediaOk" }),
        h("span", {}, "I'm the grown-up on this account. I checked that my photos and videos follow the reminder above, and I'm OK with The Galler Girls using this feedback to improve the experiments and books."))),
      h("button", { class: "btn", type: "submit" }, "Send feedback")
    );
    function updateHints() { const e = exp(f.experiment.value); hintBox.replaceChildren(...e.tellUs.map(t => h("li", {}, t))); }
    f.experiment.addEventListener("change", updateHints); updateHints();

    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); err.replaceChildren();
      if (!rating) { err.replaceChildren(errorBox("Tap a star rating.")); return; }
      if (!f.mediaOk.checked) { err.replaceChildren(errorBox("Please check the box at the bottom.")); return; }
      if (!f.results.value.trim() && !f.hard.value.trim() && !f.improve.value.trim() && !files.length) { err.replaceChildren(errorBox("Tell us at least a little about how it went.")); return; }
      let release = null;
      if (relCheck.checked) {
        const sig = sigInput.value.trim();
        if (!files.length) { err.replaceChildren(errorBox("The photo release only applies to photos or videos. Attach one, or uncheck the release.")); window.scrollTo(0, 0); return; }
        if (sig.split(/\s+/).length < 2) { err.replaceChildren(errorBox("To sign the release, type your full name (first and last).")); window.scrollTo(0, 0); return; }
        release = { signer: sig, places: RELEASE_PLACES };
        const rf = formInput.files[0];
        if (rf && !(rf.type.startsWith("image/") || rf.type === "application/pdf")) { err.replaceChildren(errorBox("The signed form must be a photo or a PDF.")); window.scrollTo(0, 0); return; }
      }
      const btn = f.querySelector("button[type=submit]");
      await busy(btn, "Sending...", async () => {
        try {
          await B.createSubmission({
            experiment: f.experiment.value, kid_id: f.kid.value, worked: f.worked.value, rating,
            results: f.results.value.trim() || null, hard_part: f.hard.value.trim() || null, improve: f.improve.value.trim() || null,
            media_ok: true, release, release_form: release ? (formInput.files[0] || null) : null
          }, files, (m) => { btn.textContent = m; });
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
    const all = await B.listAllSubmissions();
    const listBox = h("div");
    const fExp = h("select", {}, h("option", { value: "" }, "All experiments"), ...EXPS.map(e => h("option", { value: e.id }, e.lead + ": " + e.title)));
    const fStatus = h("select", {}, h("option", { value: "" }, "Any status"), ...["new", "reviewed", "used"].map(s => h("option", { value: s }, s)));
    const fRel = h("select", {}, h("option", { value: "" }, "Any photo release"), h("option", { value: "signed" }, "Release checked"), h("option", { value: "pending" }, "Waiting for form check"), h("option", { value: "none" }, "No release"));
    let inGallery = new Set();
    try { inGallery = new Set((await B.listGallery()).map(g => g.id)); } catch (e) { /* gallery empty or unavailable */ }
    const stats = h("div", { class: "stats" }, ...EXPS.map(e => {
      const rows = all.filter(s => s.experiment === e.id);
      const avg = rows.length ? (rows.reduce((a, s) => a + s.rating, 0) / rows.length).toFixed(1) : "–";
      const worked = rows.filter(s => s.worked === "yes").length;
      return h("div", { class: "stat", style: { "--c": e.color } }, h("span", { class: "small muted" }, e.lead), h("b", {}, String(rows.length)), h("span", { class: "small" }, rows.length ? avg + "★ avg · " + worked + " worked" : "No feedback yet"));
    }));
    async function draw() {
      const relState = (s) => !s.release || s.release_withdrawn_at ? "none" : s.release_verified_at ? "signed" : "pending";
      const okRel = (s) => relState(s) === "signed";
      const rows = all.filter(s => (!fExp.value || s.experiment === fExp.value) && (!fStatus.value || s.status === fStatus.value)
        && (!fRel.value || relState(s) === fRel.value));
      if (!rows.length) { listBox.replaceChildren(h("p", { class: "muted" }, "No feedback matches.")); return; }
      const items = [];
      for (const s of rows) {
        const note = h("textarea", { placeholder: "Private note (only admins see this)", style: { minHeight: "60px", marginTop: "8px" } }); note.value = s.admin_note || "";
        const btns = h("div", { class: "toolbar", style: { marginTop: "8px", marginBottom: 0 } }, ...["new", "reviewed", "used"].map(st =>
          h("button", { class: "btn small" + (s.status === st ? "" : " ghost"), onclick: async () => { await B.setStatus(s.id, st, note.value.trim() || null); s.status = st; s.admin_note = note.value.trim() || null; draw(); } }, "Mark " + st)));
        const who = s.profiles ? (s.profiles.role === "teacher" ? "Teacher" + (s.profiles.org_name ? " · " + s.profiles.org_name : "") : "Parent") + " · " + s.profiles.full_name : "";
        items.push(h("div", { class: "sub-item" }, ...subSummary(s),
          h("p", { class: "small muted", style: { margin: "6px 0 0" } }, (s.kids ? "Age " + s.kids.age_range + " · " : "") + who),
          await mediaThumbs(s.submission_media, async (m, kind) => {
            try {
              await B.removeMedia(m.path, s.id); inGallery.delete(B.galleryId(s.id, m.path));
              const stamp = "Removed 1 " + kind + " (privacy).";
              const newNote = (note.value.trim() ? note.value.trim() + " " : "") + stamp;
              await B.setStatus(s.id, s.status, newNote);
              s.admin_note = newNote;
              draw();
            } catch (e) { alert("Couldn't remove it. " + e.message); }
          }), await releaseTools(s, relState(s)), galleryButtons(s, okRel(s)), note, btns));
      }
      listBox.replaceChildren(...items);
    }
    async function releaseTools(s, state) {
      if (state !== "pending") return null;
      const box = h("div", { class: "callout small", style: { marginTop: "10px", marginBottom: 0 } },
        h("b", {}, "Check the signed release form before sharing anything."),
        h("p", { style: { margin: "4px 0 8px" } }, "Make sure it's hand-signed, the parent name matches " + s.release.signer + ", and the child, age range, and experiment match this feedback. If it came by email instead, check that one."));
      if (s.release_form_path) {
        const url = await B.mediaUrl(s.release_form_path).catch(() => null);
        if (url) box.append(h("p", { style: { margin: "0 0 8px" } }, h("a", { href: url, target: "_blank", rel: "noopener" }, "Open the uploaded signed form")));
      } else box.append(h("p", { style: { margin: "0 0 8px" } }, "No form was uploaded. Look for it in the " + CFG.CONTACT_EMAIL + " inbox."));
      const ok = h("button", { class: "btn small", type: "button" }, "I checked the signed form");
      ok.addEventListener("click", () => {
        if (!confirm("Confirm the signed form is complete and matches this feedback? This allows these photos and videos to be shared.")) return;
        busy(ok, "Saving...", async () => { try { await B.verifyRelease(s.id); s.release_verified_at = new Date().toISOString(); draw(); } catch (e) { alert(e.message); } });
      });
      box.append(ok);
      return box;
    }
    function galleryButtons(s, ok) {
      if (!ok || !(s.submission_media || []).length) return h("p", { class: "small muted", style: { margin: "6px 0 0" } },
        !s.release ? "No photo release. Don't share these, and remove any that show faces."
          : s.release_withdrawn_at ? "Release withdrawn. Don't share these."
          : !(s.submission_media || []).length ? "" : "Waiting for the signed form check. Don't share these yet.");
      return h("div", { class: "toolbar", style: { marginTop: "8px", marginBottom: 0 } }, ...s.submission_media.map((m, i) => {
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
    fExp.addEventListener("change", draw); fStatus.addEventListener("change", draw); fRel.addEventListener("change", draw);
    const csv = h("button", { class: "btn ghost small" }, "Download all as spreadsheet (CSV)");
    csv.addEventListener("click", () => {
      const cols = ["created_at", "experiment", "kid", "age_range", "role", "org", "worked", "rating", "results", "hard_part", "improve", "files", "status", "admin_note", "release_signed_by", "release_date", "release_checked", "release_withdrawn"];
      const esc = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const lines = [cols.join(",")].concat(all.map(s => [s.created_at, s.experiment, s.kids && s.kids.nickname, s.kids && s.kids.age_range, s.profiles && s.profiles.role, s.profiles && s.profiles.org_name, s.worked, s.rating, s.results, s.hard_part, s.improve, (s.submission_media || []).length, s.status, s.admin_note, s.release && s.release.signer, s.release && s.release.signed_at, s.release_verified_at, s.release_withdrawn_at].map(esc).join(",")));
      const a = h("a", { href: URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })), download: "experiment-feedback.csv" });
      document.body.append(a); a.click(); a.remove();
    });
    const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - RETENTION_YEARS);
    const old = all.filter(s => new Date(s.created_at) < cutoff);
    const retention = h("div", { class: "callout small" }, old.length
      ? [h("b", {}, old.length + " feedback item" + (old.length > 1 ? "s are" : " is") + " older than " + RETENTION_YEARS + " years. "),
         "The privacy page promises to delete feedback after " + RETENTION_YEARS + " years. ",
         (() => { const b = h("button", { class: "btn danger small", type: "button" }, "Delete them now");
           b.addEventListener("click", () => { if (!confirm("Delete " + old.length + " old feedback items and their photos, videos, and forms for good?")) return;
             busy(b, "Deleting...", async () => { for (const s of old) await B.deleteSubmissionAsAdmin(s); pageAdmin(); }); }); return b; })()]
      : "Nothing is older than " + RETENTION_YEARS + " years, so there's nothing to clean up yet.");
    render(h("h1", {}, "Feedback inbox"), stats, retention, h("div", { class: "toolbar" }, fExp, fStatus, fRel, csv), listBox);
    draw();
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
      h("h2", {}, "Only grown-ups have accounts"),
      h("p", {}, "To send feedback, a parent, guardian, or teacher makes the account, confirms their email, gives permission, and does all the uploading. Kids never get their own login and never give us their email or full name."),
      h("h2", {}, "What we collect and why"),
      h("ul", {},
        h("li", {}, h("b", {}, "From the grown-up. "), "Your name, email, and password, so you can log in and we can reach you if something goes wrong. Whether you're a parent or a teacher, plus your school or club name if you're a teacher, so we know what setting the feedback came from. The date you gave permission."),
        h("li", {}, h("b", {}, "About each kid. "), "A first name or nickname and an age range, so we can tell which experiments work for which ages. Nothing else."),
        h("li", {}, h("b", {}, "Feedback you choose to send. "), "Ratings, written answers, and any photos or videos you upload, so we can see what worked and fix what didn't. Photos are shrunk before they upload. We ask that nothing shows names, school logos, or anything that shows where you live, and no faces unless you sign the photo release."),
        h("li", {}, h("b", {}, "A signed release, only if you choose to share photos. "), "Your typed name, the date, and a photo or scan of the hand-signed release form, so we have proof of your permission.")),
      h("p", {}, "We use your feedback only to improve the experiments and the books. We may describe what testers found in general terms, without names. We never sell your information, we don't show ads, and we don't use it to market to you or your kids."),
      h("h2", {}, "The optional photo and video release"),
      h("p", {}, "Photos and videos that show a child's face are shared only after you sign a release online and send us a hand-signed release form, and we check that form. Shared photos appear only on " + RELEASE_PLACES[0] + " (the Kids in the Lab gallery), on " + RELEASE_PLACES[1] + ", and in " + RELEASE_PLACES[2] + ", with the experiment and age range only, never a child's name."),
      h("p", {}, "You can take back permission anytime with \u201cTake back photo permission\u201d on My account or by emailing us. That removes the photos and videos from the gallery and deletes them from our files right away. We'll also take down any social media posts that used them within 30 days. We can't pull back copies other people may have already saved, and we can't undo a talk that already happened."),
      h("p", {}, "Without a checked release, we never share your photos or videos anywhere. If one shows a face, we delete it."),
      h("h2", {}, "Who sees it"),
      h("p", {}, "Only The Galler Girls, the authors of the books, unless you signed a release that we've checked. You can see your own account and feedback. No other family, teacher, or visitor can see anything you send."),
      h("h2", {}, "Services that hold the information for us"),
      h("p", {}, "We don't sell or give your information to anyone. These companies store or deliver it for us, only to run this site."),
      h("ul", {},
        h("li", {}, h("b", {}, "Google Firebase "), "stores accounts, feedback, photos, and videos in the United States."),
        h("li", {}, h("b", {}, "Resend "), "sends the sign-up and password emails, so it receives your email address."),
        h("li", {}, h("b", {}, "GitHub Pages "), "shows the website's pages. It doesn't receive anything you type into forms.")),
      h("h2", {}, "How long we keep it"),
      h("p", {}, "We keep feedback, photos, videos, and signed forms for up to " + RETENTION_YEARS + " years after you send them, then delete them. Photos you've given permission to share stay in the gallery until you take back permission or the " + RETENTION_YEARS + " years are up. Your account and your kids' nicknames stay until you delete them."),
      h("h2", {}, "Your choices as a parent"),
      h("ul", {},
        h("li", {}, "Review everything we have about your kid anytime on My account. It shows their nickname, age range, every piece of feedback, and every photo and video."),
        h("li", {}, "Delete any piece of feedback, with its photos and videos, from My account."),
        h("li", {}, "Remove a kid's nickname from My account."),
        h("li", {}, "Stop sending feedback anytime. Nothing more is collected unless you send it."),
        h("li", {}, "Press \u201cDelete my account and everything in it\u201d at the bottom of My account. That instantly erases your account, your kids' nicknames, all your feedback, and every photo, video, and form."),
        h("li", {}, "Or email ", h("a", { href: "mailto:" + mail }, mail), " and we'll delete everything within 30 days.")),
      h("p", {}, "Photos and videos are always optional. You can send written feedback only."),
      h("h2", {}, "How we protect it"),
      h("p", {}, "The site uses a secure (HTTPS) connection. Each family's information is locked so only that family and The Galler Girls can open it. Only a small number of admins on The Galler Girls team can see feedback."),
      h("h2", {}, "Teachers and clubs"),
      h("p", {}, "If you sign up as a teacher or club leader, please make sure you have each family's permission, following your school or organization's photo and media rules, before adding students or uploading anything. For any photo that shows a child, send one hand-signed release form per child."),
      h("h2", {}, "Questions"),
      h("p", {}, "Email ", h("a", { href: "mailto:" + mail }, mail), ". A grown-up will answer."),
      h("p", { class: "small muted" }, "Version " + CFG.CONSENT_VERSION)
    ));
  }

  function pageNotFound() { render(h("h1", {}, "Page not found"), h("p", {}, h("a", { href: "#/" }, "Back home"))); }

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
      if (p === "admin") return pageAdmin();
      pageNotFound();
    } catch (e) {
      render(h("h1", {}, "Something went wrong"), errorBox(e.message), h("a", { class: "btn", href: "#/" }, "Back home"));
    }
  }
  B.onAuthChange(() => renderNav());
  if (B.demo) document.getElementById("demo-banner").hidden = false;
  window.addEventListener("hashchange", route);
  route();
})();
