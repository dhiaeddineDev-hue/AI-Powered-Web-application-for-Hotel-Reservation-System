const multer = require("multer");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, uuidv4() + "_" + file.originalname);
  },
});
const fileFilter = (req, file, cb) => {
  const allowedType = /jpeg|jpg|png|webp/;
  const extname = allowedType.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedType.test(file.mimetype);
  if (!extname && !mimetype) {
    return cb(
      new Error(
        "Only images of the following file types are allowed: 'jpg, jpeg, png, gif, webp' ",
      ),
    );
  }
  return cb(null, true);
};
const upload = multer({ storage, fileFilter });

module.exports = upload;
