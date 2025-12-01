import { API_URL } from "./config";

//Fetch photos
// Need to add caching here later
export async function fetchPhotos() {
  const res = await fetch(`${API_URL}/api/photos`);
  return res.json();
}

//Upload photo
export async function uploadPhoto(formData: FormData) {
  const res = await fetch(`${API_URL}/api/photos`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.detail || "Upload failed");
  }
  return res.json();
}

//Login
export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  return res.json();
}

//Get whitelist
export async function getWhitelist(token: string) {
  const res = await fetch(`${API_URL}/api/whitelist`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Unauthorized");
  return res.json();
}

//Add to whitelist
export async function addToWhitelist(email: string, token: string) {
  const res = await fetch(`${API_URL}/api/whitelist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Failed");
  }
  return res.json();
}

//Remove Email from whitelist
export async function removeFromWhitelist(id: string, token: string) {
  await fetch(`${API_URL}/api/whitelist/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

//Update Email in whitelist
export async function updateWhitelistEmail(id: string, email: string, token: string) {
  const res = await fetch(`${API_URL}/api/whitelist/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Update failed");
  }
}

//Delete photo
export async function deletePhoto(id: string, token: string) {
  await fetch(`${API_URL}/api/photos/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

//Update photo
export async function updatePhoto(id: string, title: string, desc: string, token: string) {
  await fetch(`${API_URL}/api/photos/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, description: desc }),
  });
}

// re-export from config
export { getPhotoUrl, getDownloadUrl } from "./config";
