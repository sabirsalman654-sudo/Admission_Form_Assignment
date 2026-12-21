const API_URL = "https://jsonplaceholder.typicode.com/posts";

const form = document.getElementById("admissionForm");
const submitBtn = document.getElementById("submitBtn");
const resultBox = document.getElementById("result");
const resultMessage = document.getElementById("resultMessage");
const resultJson = document.getElementById("resultJson");

/* ---------- helpers ---------- */

function setError(name, message) {
  const field = document.getElementById("field-" + name);
  const errorEl = document.getElementById("error-" + name);
  errorEl.textContent = message;
  field.classList.toggle("invalid", message !== "");
  field.classList.toggle("valid", message === "");
}

function getAge(dobString) {
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

/* ---------- validators: each returns an error string ("" = valid) ---------- */

const validators = {
  fullName() {
    const v = form.fullName.value.trim();
    if (v === "") return "Full name is required.";
    if (!/^[A-Za-z ]+$/.test(v)) return "Use letters and spaces only.";
    return "";
  },
  rollNumber() {
    const v = form.rollNumber.value.trim();
    if (v === "") return "Roll number is required.";
    if (!/^\d+$/.test(v)) return "Roll number must contain digits only.";
    return "";
  },
  email() {
    const v = form.email.value.trim();
    if (v === "") return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email, e.g. name@example.com.";
    return "";
  },
  mobile() {
    const v = form.mobile.value.trim();
    if (v === "") return "Mobile number is required.";
    if (!/^\d+$/.test(v)) return "Mobile number must contain digits only.";
    if (v.length !== 11) return "Mobile number must be exactly 11 digits.";
    return "";
  },
  dob() {
    const v = form.dob.value;
    if (v === "") return "Select your date of birth.";
    if (getAge(v) < 16) return "You must be at least 16 years old.";
    return "";
  },
  course() {
    if (form.course.value === "") return "Select a course.";
    return "";
  },
  gender() {
    if (!form.querySelector('input[name="gender"]:checked')) return "Select a gender.";
    return "";
  },
  interests() {
    if (form.querySelectorAll('input[name="interests"]:checked').length === 0) {
      return "Select at least one interest.";
    }
    return "";
  },
  address() {
    const v = form.address.value.trim();
    if (v === "") return "Address or statement is required.";
    if (v.length < 20) return "Write at least 20 characters (" + v.length + " so far).";
    return "";
  },
  password() {
    if (form.password.value.length < 8) return "Password must be at least 8 characters.";
    return "";
  },
  confirmPassword() {
    if (form.confirmPassword.value === "") return "Confirm your password.";
    if (form.confirmPassword.value !== form.password.value) return "Passwords do not match.";
    return "";
  },
  terms() {
    if (!form.terms.checked) return "You must agree to the terms and conditions.";
    return "";
  }
};

function validateField(name) {
  const message = validators[name]();
  setError(name, message);
  return message === "";
}

function validateAll() {
  let allValid = true;
  let firstInvalid = null;
  for (const name of Object.keys(validators)) {
    if (!validateField(name)) {
      allValid = false;
      if (!firstInvalid) firstInvalid = name;
    }
  }
  return { allValid, firstInvalid };
}

/* ---------- live feedback once a field has been touched ---------- */

Object.keys(validators).forEach((name) => {
  const field = document.getElementById("field-" + name);
  const handler = () => {
    if (field.classList.contains("invalid") || field.classList.contains("valid")) {
      validateField(name);
    }
    if (name === "password" && form.confirmPassword.value !== "") validateField("confirmPassword");
  };
  field.addEventListener("input", handler);
  field.addEventListener("change", handler);
  field.addEventListener("focusout", () => validateField(name));
});

/* ---------- build the data object (no confirm password) ---------- */

function collectFormData() {
  return {
    fullName: form.fullName.value.trim(),
    rollNumber: form.rollNumber.value.trim(),
    email: form.email.value.trim(),
    mobile: form.mobile.value.trim(),
    dateOfBirth: form.dob.value,
    course: form.course.value,
    gender: form.querySelector('input[name="gender"]:checked').value,
    interests: Array.from(form.querySelectorAll('input[name="interests"]:checked')).map((c) => c.value),
    address: form.address.value.trim(),
    password: form.password.value,
    agreedToTerms: form.terms.checked
  };
}

/* ---------- submit with fetch + async/await ---------- */

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the browser's normal submit

  const { allValid, firstInvalid } = validateAll();
  if (!allValid) {
    resultBox.hidden = true;
    const el = document.getElementById("field-" + firstInvalid);
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const data = collectFormData();

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";
  resultBox.hidden = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error("Server responded with status " + response.status);
    }

    const json = await response.json();

    resultMessage.textContent = "Success! Your form was submitted (HTTP " + response.status + ").";
    resultMessage.className = "result-message success";
    resultJson.textContent = JSON.stringify(json, null, 2);
  } catch (error) {
    resultMessage.textContent = "Submission failed: " + error.message + ". Please try again.";
    resultMessage.className = "result-message failure";
    resultJson.textContent = "";
  } finally {
    resultBox.hidden = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
    resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

/* ---------- reset clears errors and the response too ---------- */

form.addEventListener("reset", () => {
  Object.keys(validators).forEach((name) => setError(name, ""));
  document.querySelectorAll(".field").forEach((f) => f.classList.remove("valid", "invalid"));
  resultBox.hidden = true;
  resultJson.textContent = "";
  resultMessage.textContent = "";
});
