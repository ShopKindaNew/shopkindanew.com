/* Keep anchor jumps just below the sticky header */
const setHdr = () => document.documentElement.style.setProperty("--hdr", document.querySelector(".site-header").offsetHeight + "px");
setHdr(); addEventListener("resize", setHdr);

/* Kinda New site settings. Paste the real form links here when they exist. */
const KN = {
  intakeFormUrl: "",      // Tally seller intake form, e.g. "https://tally.so/r/xxxxxx"
  launchListUrl: "",      // Google Apps Script web app URL for the launch list sheet (ends in /exec)
  email: "hello@shopkindanew.com"
};

/* Sell page: the intake button opens the form in a new tab, or an email until the form exists */
document.querySelectorAll("[data-intake]").forEach(a => {
  if (KN.intakeFormUrl) {
    a.href = KN.intakeFormUrl; a.target = "_blank"; a.rel = "noopener";
  } else {
    a.href = "mailto:" + KN.email + "?subject=" + encodeURIComponent("I'd like to sell something on Kinda New") +
      "&body=" + encodeURIComponent("What it is:\nCondition and any flaws:\nAsking price (optional):\nMy phone number:\n\n(Please attach 2 to 5 photos: front, back and any damage.)");
    a.querySelector("[data-intake-label]") && (a.querySelector("[data-intake-label]").textContent = "Email us your item");
    const note = document.querySelector("[data-intake-note]");
    if (note) note.textContent = "Our intake form is almost ready. Until then, this opens an email to our team. Attach a few photos and we'll take it from there.";
  }
});

/* Home page: suggestion box. Opens a pre-filled email to the team (no data is stored on this site). */
const sForm = document.getElementById("suggest");
if (sForm) {
  let topic = "";
  sForm.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") !== "true";
    sForm.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", "false"));
    c.setAttribute("aria-pressed", String(on)); topic = on ? c.textContent : "";
  }));
  sForm.addEventListener("submit", e => {
    e.preventDefault();
    const msg = sForm.querySelector("#s-msg").value.trim(), who = sForm.querySelector("#s-email").value.trim(), out = sForm.querySelector(".form-msg");
    if (!msg) { out.textContent = "Add a suggestion first."; return; }
    const body = msg + (who ? "\n\nReply to: " + who : "");
    location.href = "mailto:" + KN.email + "?subject=" + encodeURIComponent("Site suggestion" + (topic ? ": " + topic : "")) + "&body=" + encodeURIComponent(body);
    out.textContent = "Your email app should open with your note ready to send. Thank you, every suggestion gets read.";
  });
}

/* Home page: launch list. Saves the email to the Kinda New launch list sheet,
   or opens a pre-filled email if the sheet link isn't set. */
document.querySelectorAll("form.launch").forEach(lForm => lForm.addEventListener("submit", e => {
  e.preventDefault();
  const input = lForm.querySelector("input[type=email]"), btn = lForm.querySelector("button[type=submit]"), out = lForm.querySelector(".form-msg");
  const em = input.value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { out.textContent = "Add a valid email first."; return; }
  if (!KN.launchListUrl) {
    location.href = "mailto:" + KN.email + "?subject=" + encodeURIComponent("Add me to the Kinda New launch list") + "&body=" + encodeURIComponent("Please add " + em + " to the launch list and my $5 store credit.");
    out.textContent = "Your email app should open with the note ready. Hit send and you're on the list.";
    return;
  }
  btn.disabled = true; out.textContent = "Adding you…";
  const source = lForm.id === "launch" ? "website-top" : "website-bottom";
  fetch(KN.launchListUrl, { method: "POST", mode: "no-cors", body: new URLSearchParams({ email: em, source }) })
    .then(() => { input.value = ""; out.textContent = "You're on the list! We'll email your download link and $5 credit at launch."; })
    .catch(() => { out.textContent = "That didn't go through. Try again, or email " + KN.email + "."; })
    .finally(() => { btn.disabled = false; });
}));
