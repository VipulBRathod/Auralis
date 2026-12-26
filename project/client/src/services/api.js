export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error?.message || "Request failed",
      response.status,
      data.error?.code,
    );
  }
  return data;
}

export async function apiUpload(path, fieldName, file) {
  const form = new FormData();
  form.append(fieldName, file);

  const response = await fetch(`/api${path}`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error?.message || "Upload failed",
      response.status,
      data.error?.code,
    );
  }
  return data;
}
