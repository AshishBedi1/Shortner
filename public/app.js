const form = document.getElementById("shorten-form");
const urlInput = document.getElementById("url-input");
const submitBtn = document.getElementById("submit-btn");
const btnText = submitBtn.querySelector(".btn-text");
const btnSpinner = submitBtn.querySelector(".btn-spinner");
const errorMsg = document.getElementById("error-msg");
const result = document.getElementById("result");
const shortLink = document.getElementById("short-link");
const originalUrl = document.getElementById("original-url");
const copyBtn = document.getElementById("copy-btn");
const copyLabel = document.getElementById("copy-label");

function setLoading(loading) {
  submitBtn.disabled = loading;
  btnText.hidden = loading;
  btnSpinner.hidden = !loading;
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = !message;
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError("");
  result.hidden = true;

  const url = normalizeUrl(urlInput.value);
  if (!isValidUrl(url)) {
    showError("Please enter a valid http or https URL.");
    urlInput.focus();
    return;
  }

  setLoading(true);

  try {
    const res = await fetch("/url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || "Something went wrong. Try again.");
      return;
    }

    const shortUrl = `${window.location.origin}/${data.id}`;
    shortLink.href = shortUrl;
    shortLink.textContent = shortUrl;
    originalUrl.textContent = url;
    originalUrl.title = url;
    result.hidden = false;
    copyBtn.classList.remove("copied");
    copyLabel.textContent = "Copy";
  } catch {
    showError("Could not reach the server. Is it running?");
  } finally {
    setLoading(false);
  }
});

copyBtn.addEventListener("click", async () => {
  const text = shortLink.href;
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.classList.add("copied");
    copyLabel.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyLabel.textContent = "Copy";
    }, 2000);
  } catch {
    copyLabel.textContent = "Failed";
  }
});
