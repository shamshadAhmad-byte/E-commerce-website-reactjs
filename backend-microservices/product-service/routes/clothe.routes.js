const express = require("express");
const {
  addClothe,
  removeClothe,
  updateClothe,
  listClothe,
  listPortalClothes,
} = require("../controller/clothe.controller");
const adminAuthMiddleware = require("../middleware/adminAuth.middleware");
const upload = require("../middleware/multer.middleware");
const { PRODUCT_CONFIG } = require("../config/constants");

const clotheRouter = express.Router();
clotheRouter.post(
  "/addclothe",
  adminAuthMiddleware,
  upload.array(PRODUCT_CONFIG.IMAGE_FIELD_NAME, PRODUCT_CONFIG.MAX_IMAGE_UPLOAD_COUNT),
  addClothe
);
clotheRouter.put("/updateclothe", adminAuthMiddleware, updateClothe);
clotheRouter.delete("/removeclothe", adminAuthMiddleware, removeClothe);
clotheRouter.post("/removeclothe", adminAuthMiddleware, removeClothe);
clotheRouter.get("/myclothes", adminAuthMiddleware, listPortalClothes);
clotheRouter.get("/listclothe", listClothe);

module.exports = clotheRouter;
