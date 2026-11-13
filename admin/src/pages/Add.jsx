import { useState } from "react";
import { assets, url } from "../admin_assets/assets";
import { toast } from "react-toastify";
import axios from "axios";

function Add() {
  const [imageData, setImageData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Men",
    subCategory: "Topwear",
    sizes: "S, M, L, XL",
    bestSeller: "false",
  });

  const onChangeHandle = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      toast.warn("You can upload at most 5 images");
      setImageData(files.slice(0, 5));
    } else {
      setImageData(files);
    }
  };

  const onSubmitHandle = async (e) => {
    e.preventDefault();
    if (imageData.length === 0) {
      toast.error("Please upload at least one product image");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", Number(data.price));
      formData.append("category", data.category);
      formData.append("subCategory", data.subCategory);
      formData.append("sizes", data.sizes);
      formData.append("bestSeller", data.bestSeller === "true");

      imageData.forEach((image) => {
        formData.append("image", image);
      });

      const token = localStorage.getItem("token");
      const response = await axios.post(`${url}/api/product/clothes/addclothe`, formData, {
        headers: { token },
      });

      if (response.data && response.data.success) {
        toast.success(response.data.message || "Product added successfully!");
        setData({
          name: "",
          description: "",
          price: "",
          category: "Men",
          subCategory: "Topwear",
          sizes: "S, M, L, XL",
          bestSeller: "false",
        });
        setImageData([]);
      } else {
        toast.error(response.data.message || "Failed to add product");
      }
    } catch (error) {
      console.error("Add product error:", error);
      toast.error(error.response?.data?.message || "Error adding product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Add New Product</h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Upload product images, enter pricing, select categories, and manage inventory.
        </p>
      </div>

      <form onSubmit={onSubmitHandle} className="space-y-6">
        {/* Upload Images */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
            Product Images (Max 5)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              id="imageUpload"
              accept="image/*"
              onChange={handleImageChange}
              multiple
              hidden
            />
            <label
              htmlFor="imageUpload"
              className="w-24 h-24 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl flex flex-col items-center justify-center cursor-pointer transition bg-gray-50 hover:bg-blue-50/50"
            >
              <img src={assets.upload_area} alt="Upload area" className="w-8 h-8 object-contain opacity-60" />
              <span className="text-[11px] font-semibold text-gray-500 mt-1">Upload</span>
            </label>

            {imageData.map((image, index) => (
              <div key={index} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageData((prev) => prev.filter((_, i) => i !== index))}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shadow hover:bg-red-700"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Product Details Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Product Title</label>
            <input
              type="text"
              name="name"
              value={data.name}
              onChange={onChangeHandle}
              placeholder="e.g. Men Slim Fit Cotton Casual Shirt"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={data.description}
              onChange={onChangeHandle}
              rows={4}
              placeholder="Detailed product fabric, features, fit, and care instructions..."
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Price (₹)</label>
            <input
              type="number"
              name="price"
              value={data.price}
              onChange={onChangeHandle}
              placeholder="499"
              min="1"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Sizes (Comma separated)</label>
            <input
              type="text"
              name="sizes"
              value={data.sizes}
              onChange={onChangeHandle}
              placeholder="S, M, L, XL"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
            <select
              name="category"
              value={data.category}
              onChange={onChangeHandle}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              required
            >
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Subcategory</label>
            <select
              name="subCategory"
              value={data.subCategory}
              onChange={onChangeHandle}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              required
            >
              <option value="Topwear">Topwear</option>
              <option value="Bottomwear">Bottomwear</option>
              <option value="Winterwear">Winterwear</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Bestseller</label>
            <select
              name="bestSeller"
              value={data.bestSeller}
              onChange={onChangeHandle}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              required
            >
              <option value="false">No (Standard Product)</option>
              <option value="true">Yes (Feature on Bestsellers)</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-xl transition shadow disabled:bg-gray-400 text-sm"
          >
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Add;
