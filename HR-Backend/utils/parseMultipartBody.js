const fs = require("fs");
const path = require("path");

const safeParse = (value, fieldName) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`Invalid JSON in field '${fieldName}'`);
  }
};

const removeUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const fileToPublicPath = (file) =>
  file ? `/uploads/${path.basename(file.path)}` : null;

const filesToPublicPaths = (files) =>
  Array.isArray(files)
    ? files.map((f) => `/uploads/${path.basename(f.path)}`)
    : [];

const removeUploadedFiles = (files) => {
  if (Array.isArray(files)) files.forEach((f) => removeUploadedFile(f));
};

const removeLocalImage = (publicPath) => {
  if (!publicPath || typeof publicPath !== "string") return;
  if (!publicPath.startsWith("/uploads/")) return;
  const filename = path.basename(publicPath);
  const absolute = path.join(__dirname, "..", "uploads", filename);
  fs.unlink(absolute, () => {});
};

const removeLocalImages = (publicPaths) => {
  if (Array.isArray(publicPaths))
    publicPaths.forEach((p) => removeLocalImage(p));
};

module.exports = {
  safeParse,
  removeUploadedFile,
  removeUploadedFiles,
  fileToPublicPath,
  filesToPublicPaths,
  removeLocalImage,
  removeLocalImages,
};
