export const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export async function api(
  path,
  options = {}
) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,

      headers: {
        "Content-Type": "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`
            }
          : {}),

        ...(options.headers || {})
      }
    }
  );

  const contentType =
    response.headers.get("content-type") || "";

  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data ||
      "Request failed"
    );
  }

  return data;
}