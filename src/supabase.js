const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

export async function uploadSignedFile(bucket, path, token, file) {
  if (!supabaseUrl) throw new Error("VITE_SUPABASE_URL is not configured.");
  const encodedPath = String(path).split("/").map(encodeURIComponent).join("/");
  const endpoint = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${encodedPath}?token=${encodeURIComponent(token)}`;
  const response = await fetch(endpoint, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" },
    body: file
  });
  if (!response.ok) {
    let message = "Secure file upload failed.";
    try { const result = await response.json(); message = result.message || result.error || message; } catch {}
    throw new Error(message);
  }
  return true;
}
