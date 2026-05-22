export async function readApiError(res: Response, fallback = "Request failed"): Promise<string> {
  const text = await res.text();
  if (!text.trim()) return fallback;

  try {
    const data = JSON.parse(text) as { error?: unknown; message?: string };
    if (typeof data.error === "string") return data.error;
    if (typeof data.message === "string") return data.message;
    if (data.error && typeof data.error === "object") return fallback;
    return fallback;
  } catch {
    return fallback;
  }
}

export async function readApiJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text.trim()) {
    throw new Error("Empty response from server");
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("Invalid response from server");
  }
}
