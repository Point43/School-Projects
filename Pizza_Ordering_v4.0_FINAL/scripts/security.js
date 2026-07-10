const Security = (() => {
  const CSRF_KEY = "csrfToken";

  function log(event, data = {}) {
    console.log("[SECURITY]", event, data);
  }

  function metric(name) {
    const m = JSON.parse(localStorage.getItem("lp_metrics") || "{}");
    m[name] = (m[name] || 0) + 1;
    localStorage.setItem("lp_metrics", JSON.stringify(m));
  }

  function getCSRF() {
    let token = sessionStorage.getItem(CSRF_KEY);
    if (!token) {
      token = crypto.randomUUID();
      sessionStorage.setItem(CSRF_KEY, token);
    }
    return token;
  }

  function validateCSRF(token) {
    return token === sessionStorage.getItem(CSRF_KEY);
  }

  function validateEmail(v) {
  const s = String(v || "").trim();
  // Basic, practical email format check
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function validateName(v) {
  const s = String(v || "").trim();

  // Length guardrails
  if (s.length < 2 || s.length > 60) return false;

  // Only letters, spaces, apostrophes, hyphens
  // Must start/end with a letter
  if (!/^[A-Za-z](?:[A-Za-z' -]*[A-Za-z])?$/.test(s)) return false;

  // No double spaces
  if (/\s{2,}/.test(s)) return false;

  // Optional: require at least two "parts" (first + last)
  // If you want to allow single names, comment this out.
  if (!s.includes(" ")) return false;

  return true;
}

function validateCard(v) {
  // Allow user to type spaces, but validate digits only
  const digits = String(v || "").replace(/\D/g, "");

  // Must be exactly 16 digits (matches your UI placeholder)
  if (digits.length !== 16) return false;

  // Reject obviously fake values like all same digit
  if (/^(\d)\1+$/.test(digits)) return false;

  // Luhn check (standard credit card checksum)
  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (shouldDouble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

  return {
    log,
    metric,
    getCSRF,
    validateCSRF,
    validateEmail,
    validateName,
    validateCard
  };
})();

window.Security = Security;

document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("cookie-banner");
  const btn = document.getElementById("cookie-accept");

  if (!banner || !btn) return;

  const consent = localStorage.getItem("cookieConsent");

  if (consent === "true") {
    banner.style.display = "none";
  } else {
    banner.style.display = "flex";
  }

  btn.addEventListener("click", () => {
    localStorage.setItem("cookieConsent", "true");
    banner.style.display = "none";
  });
});