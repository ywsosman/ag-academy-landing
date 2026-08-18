const form = document.getElementById("interest-form");
const successPanel = document.getElementById("success-panel");
const statusBox = document.getElementById("form-status");
const otherWrap = document.getElementById("other-location-wrap");
const otherInput = document.getElementById("otherLocation");
const submitBtn = document.getElementById("submit-btn");

const FORM_ENDPOINT = ""; // e.g. "https://formsubmit.co/ajax/youremail@domain.com"

const messages = {
  required: {
    ar: "هذا الحقل مطلوب",
    en: "This field is required",
  },
  email: {
    ar: "أدخل بريداً إلكترونياً صحيحاً",
    en: "Enter a valid email address",
  },
  phone: {
    ar: "أدخل رقم هاتف صحيح",
    en: "Enter a valid phone number",
  },
  age: {
    ar: "أدخل عمراً بين 10 و 99",
    en: "Enter an age between 10 and 99",
  },
};

function bilingual(key) {
  return `${messages[key].ar} — ${messages[key].en}`;
}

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
    if (!value) message = bilingual("required");
    else if (type === "email" && !isValidEmail(value)) message = bilingual("email");
    else if (type === "phone" && !isValidPhone(value)) message = bilingual("phone");
    else if (type === "age") {
      const age = Number(value);
      if (!Number.isInteger(age) || age < 10 || age > 99) message = bilingual("age");
    }
    if (message) {
      setError(id, message);
      if (!firstInvalid) firstInvalid = document.getElementById(id);
    }
  });

  if (!selectedLocation()) {
    setError("location", bilingual("required"));
    if (!firstInvalid) firstInvalid = form.querySelector('input[name="location"]');
  } else if (selectedLocation() === "other" && !String(data.get("otherLocation") || "").trim()) {
    setError("otherLocation", bilingual("required"));
    if (!firstInvalid) firstInvalid = otherInput;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  const locationLabel = {
    "sheikh-zayed": "Sheikh Zayed / الشيخ زايد",
    "new-cairo": "New Cairo / القاهرة الجديدة",
    other: `Another area / منطقة أخرى (${String(data.get("otherLocation") || "").trim()})`,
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

function showStatus(type, ar, en) {
  statusBox.className = `status ${type}`;
  statusBox.innerHTML = `<strong>${ar}</strong><br><span lang="en">${en}</span>`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = validate();
  if (!payload) return;

  submitBtn.disabled = true;

  try {
    if (FORM_ENDPOINT) {
      const body = new FormData();
      Object.entries(payload).forEach(([key, value]) => body.append(key, value));
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("submit-failed");
    }

    form.classList.add("hidden");
    document.getElementById("form-head").classList.add("hidden");
    successPanel.classList.remove("hidden");
    successPanel.focus();
  } catch (error) {
    showStatus(
      "err",
      "تعذر إرسال النموذج. حاول مرة أخرى.",
      "Could not send the form. Please try again."
    );
  } finally {
    submitBtn.disabled = false;
  }
});

toggleOtherLocation();
