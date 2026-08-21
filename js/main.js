const form = document.getElementById("interest-form");
const successPanel = document.getElementById("success-panel");
const statusBox = document.getElementById("form-status");
const otherWrap = document.getElementById("other-location-wrap");
const otherInput = document.getElementById("otherLocation");
const submitBtn = document.getElementById("submit-btn");

const FORM_ENDPOINT = "/api/submit";
const LANG_KEY = "ag-academy-lang";

const i18n = {
  ar: {
    skip: "روح للتسجيل",
    cta: "سجل دلوقتي",
    headline: "قول لنا الورشة اللي إنت عايزها",
    formTitle: "التسجيل",
    required: "مطلوب",
    requiredNote: "مطلوب",
    name: "الاسم",
    phone: "الموبايل",
    email: "البريد الإلكتروني",
    age: "السن",
    profession: "المهنة",
    workshop: "الورشة اللي إنت عايزها؟",
    instructor: "عايز تحضر ورشة مع مين؟",
    location: "المكان المناسب ليك؟",
    locZayed: "الشيخ زايد",
    locCairo: "القاهرة الجديدة",
    locOther: "منطقة تانية",
    otherArea: "اكتب المنطقة",
    send: "ابعت",
    successTitle: "تمام، البيانات وصلت",
    successBody: "شكراً، هنتواصل معاك قريب.",
    errRequired: "الخانة دي مطلوبة",
    errEmail: "البريد الإلكتروني مش مظبوط",
    errPhone: "رقم الموبايل مش مظبوط",
    errAge: "السن لازم يكون بين 10 و 99",
    errSend: "فيه مشكلة في الإرسال. جرب تاني.",
  },
  en: {
    skip: "Skip to form",
    cta: "Register",
    headline: "Tell us the workshop you want",
    formTitle: "Register",
    required: "Required",
    requiredNote: "Required",
    name: "Name",
    phone: "Phone",
    email: "Email",
    age: "Age",
    profession: "Profession",
    workshop: "Which workshop do you want?",
    instructor: "Who do you want to take the workshop with?",
    location: "Which location works for you?",
    locZayed: "Sheikh Zayed",
    locCairo: "New Cairo",
    locOther: "Another area",
    otherArea: "Which area?",
    send: "Send",
    successTitle: "Got it",
    successBody: "Thanks. We'll get back to you soon.",
    errRequired: "This is a required question",
    errEmail: "Enter a valid email",
    errPhone: "Enter a valid phone number",
    errAge: "Age must be between 10 and 99",
    errSend: "Couldn't send. Try again.",
  },
};

let currentLang = "ar";

function t(key) {
  return i18n[currentLang][key];
}

function setLanguage(lang) {
  currentLang = lang === "en" ? "en" : "ar";
  const root = document.documentElement;
  root.lang = currentLang;
  root.dir = currentLang === "ar" ? "rtl" : "ltr";
  localStorage.setItem(LANG_KEY, currentLang);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && i18n[currentLang][key]) el.textContent = i18n[currentLang][key];
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
});

setLanguage(localStorage.getItem(LANG_KEY) || "ar");

function setError(id, message) {
  const el = document.getElementById(`error-${id}`);
  if (el) el.textContent = message || "";
}

function clearErrors() {
  document.querySelectorAll(".error").forEach((el) => {
    el.textContent = "";
  });
  statusBox.className = "status hidden";
  statusBox.textContent = "";
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function selectedLocation() {
  const checked = form.querySelector('input[name="location"]:checked');
  return checked ? checked.value : "";
}

function toggleOtherLocation() {
  const isOther = selectedLocation() === "other";
  otherWrap.classList.toggle("hidden", !isOther);
  otherInput.required = isOther;
  if (!isOther) {
    otherInput.value = "";
    setError("otherLocation", "");
  }
}

form.querySelectorAll('input[name="location"]').forEach((input) => {
  input.addEventListener("change", toggleOtherLocation);
});

function validate() {
  clearErrors();
  const data = new FormData(form);
  let firstInvalid = null;

  const fields = [
    ["name", "text"],
    ["phone", "phone"],
    ["email", "email"],
    ["age", "age"],
    ["profession", "text"],
    ["course", "text"],
    ["instructor", "text"],
  ];

  fields.forEach(([id, type]) => {
    const value = String(data.get(id) || "").trim();
    let message = "";
    if (!value) message = t("errRequired");
    else if (type === "email" && !isValidEmail(value)) message = t("errEmail");
    else if (type === "phone" && !isValidPhone(value)) message = t("errPhone");
    else if (type === "age") {
      const age = Number(value);
      if (!Number.isInteger(age) || age < 10 || age > 99) message = t("errAge");
    }
    if (message) {
      setError(id, message);
      if (!firstInvalid) firstInvalid = document.getElementById(id);
    }
  });

  if (!selectedLocation()) {
    setError("location", t("errRequired"));
    if (!firstInvalid) firstInvalid = form.querySelector('input[name="location"]');
  } else if (selectedLocation() === "other" && !String(data.get("otherLocation") || "").trim()) {
    setError("otherLocation", t("errRequired"));
    if (!firstInvalid) firstInvalid = otherInput;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  const locationLabel = {
    "sheikh-zayed": "Sheikh Zayed / الشيخ زايد",
    "new-cairo": "New Cairo / القاهرة الجديدة",
    other: `Another area / منطقة تانية (${String(data.get("otherLocation") || "").trim()})`,
  };

  return {
    name: String(data.get("name")).trim(),
    phone: String(data.get("phone")).trim(),
    email: String(data.get("email")).trim(),
    age: String(data.get("age")).trim(),
    profession: String(data.get("profession")).trim(),
    course: String(data.get("course")).trim(),
    instructor: String(data.get("instructor")).trim(),
    location: locationLabel[selectedLocation()],
  };
}

function showStatus(message) {
  statusBox.className = "status err";
  statusBox.textContent = message;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = validate();
  if (!payload) return;

  submitBtn.disabled = true;

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("submit-failed");

    form.classList.add("hidden");
    document.getElementById("form-head").classList.add("hidden");
    successPanel.classList.remove("hidden");
    successPanel.focus();
  } catch (error) {
    showStatus(t("errSend"));
  } finally {
    submitBtn.disabled = false;
  }
});

toggleOtherLocation();
