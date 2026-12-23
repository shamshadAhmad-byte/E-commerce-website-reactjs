const multer=require("multer");
const { PRODUCT_CONFIG } = require("../config/constants");

const storage = multer.memoryStorage();

const checkFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith(PRODUCT_CONFIG.ALLOWED_IMAGE_MIME_PREFIX)) {
    cb(null, true);
  } else {
    cb(new Error("Not an image! Please upload only images"));
  }
};
const upload = multer({
  storage: storage,
  fileFilter: checkFileFilter,
  limits: {
    fileSize: PRODUCT_CONFIG.MAX_FILE_SIZE_BYTES,
  },
});
module.exports = upload;