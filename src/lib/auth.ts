import axios from "axios";

// src/lib/auth.ts
export async function logoutRequest() {
  try {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // ignore network error
  }

  // clear local cached user (cookie is cleared by backend)
  try {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  } catch {}
}
  