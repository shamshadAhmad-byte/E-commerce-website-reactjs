import { useState, useContext, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { ShopContext } from "../contextStore/ShopContext";

function ClotheWarping() {
  const { url, token, selectClothe } = useContext(ShopContext);
  const [personBase64, setPersonBase64] = useState(null);
  const [clotheBase64, setClotheBase64] = useState(null);
  const [personPreview, setPersonPreview] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reusable function to convert blob to base64
  const blobToBase64 = useCallback((blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }, []);

  // Convert clothing URL to base64 whenever the selected clothe changes
  useEffect(() => {
    let isMounted = true;
    
    const convertClotheToBase64 = async () => {
      if (!selectClothe) {
        setClotheBase64(null);
        return;
      }
      
      try {
        const res = await fetch(selectClothe);
        if (!res.ok) throw new Error("Failed to fetch clothing image");
        
        const blob = await res.blob();
        const base64 = await blobToBase64(blob);
        const [, data] = base64.split(",");
        
        if (isMounted) {
          setClotheBase64(data || null);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Clothe conversion error:", err);
          setError("Failed to load clothing image");
        }
      }
    };

    convertClotheToBase64();
    
    return () => {
      isMounted = false;
    };
  }, [selectClothe, blobToBase64]);

  const handlePersonImageChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10MB");
      return;
    }

    try {
      const base64 = await blobToBase64(file);
      const [, data] = base64.split(",");
      
      setPersonBase64(data || null);
      setPersonPreview(base64);
      setError(null);
    } catch (err) {
      console.error("Person image conversion error:", err);
      setError("Failed to process person image");
    }
  }, [blobToBase64]);

  const handleUpload = useCallback(async () => {
    if (!personBase64) {
      setError("Please select a person image");
      return;
    }
    if (!clotheBase64) {
      setError("Please select a clothing item first from product page or catalog");
      return;
    }

    setLoading(true);
    setError(null);
    setResultImage(null);

    try {
      const response = await axios.post(
        `${url}/web/try-on/ai-model`,
        { personBase64, clotheBase64 },
        { headers: { token } }
      );

      const { data } = response;
      
      if (data.success && data.dataUri) {
        setResultImage(data.dataUri);
      } else if (data.image && data.mimeType) {
        setResultImage(`data:${data.mimeType};base64,${data.image}`);
      } else {
        setError(data.message || data.error || "AI model returned unexpected response");
      }
    } catch (err) {
      console.error("Upload error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || "Failed to process image";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [personBase64, clotheBase64, url, token]);

  const isButtonDisabled = useMemo(() => 
    loading || !personBase64 || !clotheBase64,
    [loading, personBase64, clotheBase64]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Virtual Try-On (AI Fitting)
        </h1>
        <p className="text-sm text-gray-500 mt-2 max-w-lg mx-auto">
          Upload your photo and select any garment from our catalog to preview how it fits on you!
        </p>
      </div>
      
      {error && (
        <div className="max-w-xl mx-auto bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center items-start">
        {/* Person Image Upload */}
        <div className="w-full max-w-[280px] flex flex-col items-center">
          <h3 className="text-base font-semibold text-gray-800 mb-2">1. Your Photo</h3>
          <div className="w-full aspect-[3/4] border-2 border-dashed border-gray-300 rounded-2xl overflow-hidden mb-3 bg-gray-50 flex items-center justify-center shadow-inner">
            {personPreview ? (
              <img
                src={personPreview}
                alt="Person preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-4 text-gray-400 text-xs">
                Click Browse below to upload a front-facing photo
              </div>
            )}
          </div>
          <input
            type="file"
            onChange={handlePersonImageChange}
            className="w-full text-xs text-gray-500 file:mr-2 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            accept="image/*"
          />
        </div>

        {/* Clothe Preview */}
        <div className="w-full max-w-[280px] flex flex-col items-center">
          <h3 className="text-base font-semibold text-gray-800 mb-2">2. Selected Garment</h3>
          <div className="w-full aspect-[3/4] border border-gray-200 rounded-2xl overflow-hidden mb-3 bg-gray-50 flex items-center justify-center shadow-inner">
            {selectClothe ? (
              <img
                src={selectClothe}
                alt="Selected clothing"
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <div className="text-center p-4 text-gray-400 text-xs">
                Go to any product page and click &quot;Use for Try-On&quot; to pick clothing!
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleUpload}
            disabled={isButtonDisabled}
            className={`w-full py-2.5 px-4 rounded-xl font-medium text-sm transition shadow ${
              isButtonDisabled
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white"
            }`}
          >
            {loading ? "Generating with AI..." : "Generate Virtual Try-On"}
          </button>
        </div>

        {/* Result Image */}
        <div className="w-full max-w-[280px] flex flex-col items-center">
          <h3 className="text-base font-semibold text-gray-800 mb-2">3. Try-On Result</h3>
          <div className="w-full aspect-[3/4] border-2 border-gray-200 rounded-2xl overflow-hidden mb-3 bg-gray-50 flex items-center justify-center shadow-inner">
            {resultImage ? (
              <img
                src={resultImage}
                alt="AI result"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-4 text-gray-400 text-xs">
                {loading ? "Processing your fitting..." : "AI generated result will appear here"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClotheWarping;
