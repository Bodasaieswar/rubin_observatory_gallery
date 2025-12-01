// Client-side config (browser)
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const UNOPTIMIZED_IMAGES = process.env.NEXT_PUBLIC_UNOPTIMIZED_IMAGES === "true";

export const getPhotoUrl = (filename: string) => `${API_URL}/uploads/${filename}`;
export const getDownloadUrl = (id: string) => `${API_URL}/api/photos/${id}/download`;
