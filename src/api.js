

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("pp_token");
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorText = await response.text();
    let message = "Request failed";

    try {
      const error = JSON.parse(errorText);
      message = error.message || message;
    } catch {
      message = errorText || message;
    }

    throw new Error(message);
  }

  if (response.headers.get("content-type")?.includes("application/pdf")) {
    return response.blob();
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Preview PDF and detect whether it is chapter-only or full.
export async function previewPaper(id) {
  const token = getToken();

  const response = await fetch(`${API}/papers/${id}/preview`, {
    method: "GET",
    headers: {
      Accept: "application/pdf",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    let message = "Unable to load PDF preview.";

    try {
      const error = JSON.parse(errorText);
      message = error.message || message;
    } catch {
      message = errorText || message;
    }

    throw new Error(message);
  }

  const result = await response.json();
  if (!result?.url || !["full", "chapter-only"].includes(result.previewMode)) {
    throw new Error("Invalid secure preview response.");
  }
  const pdfResponse = await fetch(result.url);
  if (!pdfResponse.ok) throw new Error("Unable to retrieve the PDF preview.");
  const blob = await pdfResponse.blob();
  return { blob, previewMode: result.previewMode };
}
// Download exact purchased PDF version
export async function downloadPaper(id, title, versionId) {
  const token = getToken();

  const params = new URLSearchParams();

  if (versionId) {
    params.set("versionId", versionId);
  }

  const query = params.toString()
    ? `?${params.toString()}`
    : "";

  const response = await fetch(
    `${API}/papers/${id}/download${query}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    let message = "Unable to download PDF.";

    try {
      const error = JSON.parse(errorText);
      message = error.message || message;
    } catch {
      message = errorText || message;
    }

    throw new Error(message);
  }

  const blob = await response.blob();

  if (blob.type !== "application/pdf" && blob.size === 0) {
    throw new Error("Downloaded PDF is empty or invalid.");
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = `${title || "paper"}.pdf`;

  document.body.appendChild(a);
  a.click();
  a.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}