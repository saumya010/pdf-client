const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function createPdf(data, signal) {
  const response = await fetch(`${API_URL}/create-pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${response.status}`);
  }

  return response.blob();
}
