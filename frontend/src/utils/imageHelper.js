export const getImageUrl = (image, defaultUrl = "http://localhost:8002") => {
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

