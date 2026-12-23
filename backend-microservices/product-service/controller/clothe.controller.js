const clotheModel = require("../models/clothe.model");
const uploadToCloudinary = require("../utils/cloudinaryUpload");
const cloudinary = require("../utils/cloudinary");

const addClothe = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.json({ success: false, message: "Add file" });
    }
    const temp = [];
    const result = await uploadToCloudinary(req.files);
    result.forEach((element) => {
      temp.push({ public_id: element.public_id, url: element.secure_url });
    });
    const newclothe = new clotheModel({
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      category: req.body.category,
      subCategory: req.body.subCategory,
      image: temp,
      size: req.body.sizes.split(","),
      date: Date.now(),
      bestSeller: req.body.bestSeller,
      sellerId: req.userId || null,
    });
    await newclothe.save();
    res.json({ success: true, message: "successful add clothe", clothe: newclothe });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Internal server error" });
  }
};

const removeClothe = async (req, res) => {
  try {
    const id = req.body.id || req.params.id;
    const deleteData = await clotheModel.findById(id);
    if (!deleteData) {
      return res.status(404).json({ success: false, message: "Clothe not found" });
    }

    if (req.userRole === "seller" && String(deleteData.sellerId) !== String(req.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only delete your own products.",
      });
    }

    if (Array.isArray(deleteData.image)) {
      for (const element of deleteData.image) {
        if (element.public_id) {
          await cloudinary.uploader.destroy(element.public_id);
        }
      }
    }

    await clotheModel.findByIdAndDelete(id);
    res.json({ success: true, message: "remove successful" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const updateClothe = async (req, res) => {
  try {
    const id = req.body.id || req.params.id;
    const existing = await clotheModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Clothe not found" });
    }

    if (req.userRole === "seller" && String(existing.sellerId) !== String(req.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only update your own products.",
      });
    }

    const allowedFields = ["name", "description", "price", "category", "subCategory", "bestSeller"];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = field === "price" ? Number(req.body[field]) : req.body[field];
      }
    }
    if (req.body.sizes !== undefined) {
      updates.size = Array.isArray(req.body.sizes)
        ? req.body.sizes
        : String(req.body.sizes).split(",");
    }

    const updated = await clotheModel.findByIdAndUpdate(id, updates, { new: true });
    res.json({ success: true, message: "Product updated successfully", clothe: updated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const listClothe = async (req, res) => {
  try {
    const clothe = await clotheModel.find({});
    res.json({ success: true, clothe: clothe });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Internal server error" });
  }
};

const listPortalClothes = async (req, res) => {
  try {
    const filter = req.userRole === "seller" ? { sellerId: String(req.userId) } : {};
    const clothe = await clotheModel.find(filter);
    res.json({ success: true, clothe });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const getClotheById = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.json({ success: false, message: "Clothe id is required" });
    }
    const clothe = await clotheModel.findById(id);
    if (!clothe) {
      return res.json({ success: false, message: "Clothe not found" });
    }
    res.json({ success: true, clothe: clothe });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  addClothe,
  removeClothe,
  updateClothe,
  listClothe,
  listPortalClothes,
  getClotheById,
};
