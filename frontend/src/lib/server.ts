// server-side API calls (runs inside docker)
const API = process.env.SERVER_API_URL || "http://backend:8000";

export interface Photo {
  id: string;
  title: string;
  description: string;
  filename: string;
  uploadedBy: string;
  createdAt: string;
}

export async function getPhotos(): Promise<Photo[]> {
  try {
    const res = await fetch(`${API}/api/photos`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}
