/* Keep anchor jumps just below the sticky header */
const setHdr = () => document.documentElement.style.setProperty("--hdr", document.querySelector(".site-header").offsetHeight + "px");
setHdr(); addEventListener("resize", setHdr);

/* Kinda New site settings. Paste the real form links here when they exist. */
const KN = {
  intakeFormUrl: "",      // Tally seller intake form, e.g. "https://tally.so/r/xxxxxx"
  launchListUrl: "https://script.google.com/macros/s/AKfycbxgaXuDOuoiV3FmgUqhNlJ11RGCD6qVLyqKTxrcTcrcKUe48saqSUAiFvZ1vAZPimEP/exec",      // Google Apps Script web app URL for the launch list sheet (ends in /exec)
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

/* Home page: "How we use your info" helper next to the launch list */
document.querySelectorAll(".help-btn").forEach(b => b.addEventListener("click", () => {
  const pop = document.getElementById(b.getAttribute("aria-controls")), open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(open)); pop.hidden = !open;
}));

/* Phone fields: keep digits only and format as 404-555-0123 while typing */
const fmtPhone = v => {
  let d = v.replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  d = d.slice(0, 10);
  return d.length > 6 ? d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6) : d.length > 3 ? d.slice(0, 3) + "-" + d.slice(3) : d;
};
document.querySelectorAll("input[type=tel]").forEach(t => {
  t.addEventListener("input", () => { t.value = fmtPhone(t.value); });
  t.addEventListener("blur", () => { t.value = fmtPhone(t.value); });
});

/* Home page: launch list. Sends name (optional), email (required), phone (optional)
   and text consent to the kinda new App Launch List sheet,
   or opens a pre-filled email if the sheet link isn't set yet. */
document.querySelectorAll("form.launch").forEach(lForm => lForm.addEventListener("submit", e => {
  e.preventDefault();
  const val = n => { const el = lForm.querySelector("[name=" + n + "]"); return el ? el.value.trim() : ""; };
  const input = lForm.querySelector("input[type=email]"), btn = lForm.querySelector("button[type=submit]"), out = lForm.querySelector(".form-msg");
  const em = input.value.trim(), phone = val("phone"), textBox = lForm.querySelector("[name=ok_to_text]");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { out.textContent = "Add a valid email first."; input.focus(); return; }
  if (phone && phone.replace(/\D/g, "").length !== 10) { out.textContent = "Phone numbers need all 10 digits, like 404-555-0123. Or leave it blank."; lForm.querySelector("[name=phone]").focus(); return; }
  if (textBox && textBox.checked && !phone) { out.textContent = "Add a phone number so we can text you, or uncheck the box."; return; }
  const data = {
    first_name: val("first_name"), last_name: val("last_name"), email: em, phone,
    ok_to_text: textBox && textBox.checked && phone ? "yes" : "no",
    source: lForm.id === "launch" ? "website-top" : "website-bottom",
    website: val("website")
  };
  if (!KN.launchListUrl) {
    const name = [data.first_name, data.last_name].filter(Boolean).join(" ");
    location.href = "mailto:" + KN.email + "?subject=" + encodeURIComponent("Add me to the kinda new launch list") +
      "&body=" + encodeURIComponent("Please add me to the launch list and my $5 store credit.\n\n" + (name ? "Name: " + name + "\n" : "") + "Email: " + em + (phone ? "\nPhone: " + phone + "\nOK to text: " + (data.ok_to_text === "yes" ? "Yes" : "No") : ""));
    out.textContent = "Your email app should open with the note ready. Hit send and you're on the list.";
    return;
  }
  btn.disabled = true; out.textContent = "Adding you…";
  fetch(KN.launchListUrl, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) })
    .then(() => { lForm.reset(); out.textContent = "You're on the list! We'll email your download link and $5 credit at launch."; })
    .catch(() => { out.textContent = "That didn't go through. Try again, or email " + KN.email + "."; })
    .finally(() => { btn.disabled = false; });
}));
