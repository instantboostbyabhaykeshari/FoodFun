export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
export const API_V1 = `${API_BASE}/api/v1`;
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "admin@example.com";

export const isAdminUser = (email) => {
  if (!email) return false;
  const admins = ADMIN_EMAIL.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return admins.includes(email.toLowerCase());
};
