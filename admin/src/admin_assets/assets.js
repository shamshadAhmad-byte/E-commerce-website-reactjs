import logo from "./logo.png";
import add_icon from "./add_icon.png";
import order_icon from "./order_icon.png";
import upload_area from "./upload_area.png";
import parcel_icon from "./parcel_icon.svg";

export const assets = {
  logo,
  add_icon,
  order_icon,
  upload_area,
  parcel_icon,
};
const normalizeEnvUrl = (value, fallback) => {
  const raw = (value || fallback || "").trim();
  if (!raw) return fallback;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
};

export const url = normalizeEnvUrl(import.meta.env.VITE_API_URL, "http://localhost:8000");
export const url1 = normalizeEnvUrl(
  import.meta.env.VITE_PRODUCT_URL || import.meta.env.VITE_API_URL,
  "http://localhost:8002"
);
