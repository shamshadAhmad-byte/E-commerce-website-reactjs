const normalizeEnvUrl = (value, fallback) => {
  const raw = (value || fallback || "").trim();
  if (!raw) return fallback;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
};

const DEFAULT_IMAGE_BASE_URL = normalizeEnvUrl(
  import.meta.env.VITE_PRODUCT_URL || import.meta.env.VITE_API_URL,
  "http://localhost:8002"
);

export const getImageUrl = (image, defaultUrl = DEFAULT_IMAGE_BASE_URL) => {
  if (!image) return "";
  
  // If array, take first item
  const img = Array.isArray(image) ? image[0] : image;
  if (!img) return "";

  // If object with url/secure_url (e.g. from Cloudinary)
  if (typeof img === "object") {
    if (img.secure_url) return img.secure_url;
    if (img.url) return img.url;
    return "";
  }

  if (typeof img !== "string") return "";

  // If it's already an absolute URL, blob, or data URI
  if (
    img.startsWith("http://") ||
    img.startsWith("https://") ||
    img.startsWith("data:") ||
    img.startsWith("blob:") ||
    img.startsWith("/")
  ) {
    return img;
  }

  // Otherwise local image filename
  return `${defaultUrl}/images/${img}`;
};

