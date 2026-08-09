const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { hotels } = require("./data/generalData");

const IMAGES_ROOT = path.join(__dirname, "hotel-images");
const UPLOADS_DIR = path.join(__dirname, "uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const getImagesForHotel = (country, city, hotelName) => {
  const hotelDir = path.join(IMAGES_ROOT, country, city);
  if (!fs.existsSync(hotelDir)) {
    console.warn(`⚠️ Folder not found: ${country}/${city}`);
    return [];
  }

  const files = fs.readdirSync(hotelDir);
  const imageFiles = files.filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  const filesWithStats = imageFiles.map((fileName) => {
    const filePath = path.join(hotelDir, fileName);
    const state = fs.statSync(filePath);
    return {
      fileName,
      updatedAt: state.mtime,
    };
  });
  filesWithStats.sort((a, b) => a.updatedAt - b.updatedAt);
  return filesWithStats.map(({ fileName }) => {
    const uniqueName = `${uuidv4()}_${fileName}`;
    fs.copyFileSync(
      path.join(hotelDir, fileName),
      path.join(UPLOADS_DIR, uniqueName),
    );
    return `/uploads/${uniqueName}`;
  });
};

const hotelsWithImages = hotels.map((hotel) => ({
  ...hotel,
  images: getImagesForHotel(hotel.country, hotel.city, hotel.name),
}));

let content = fs.readFileSync("./data/generalData.js", "utf8");
const hotelsStr = JSON.stringify(hotelsWithImages, null, 2);
content = content.replace(
  /const hotels = \[[\s\S]*?\n\];/m,
  `const hotels = ${hotelsStr};`,
);

fs.writeFileSync("./data/generalData.js", content);

console.log("✅ All images were successfully copied to the uploads folder.");
console.log(`Number of Hotels: ${hotelsWithImages.length}`);
