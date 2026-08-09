const AVATAR_COLORS = [
  "1abc9c",
  "16a085",
  "2ecc71",
  "27ae60",
  "3498db",
  "2980b9",
  "9b59b6",
  "8e44ad",
  "34495e",
  "2c3e50",
  "f39c12",
  "e67e22",
  "d35400",
  "e74c3c",
  "c0392b",
  "f1c40f",
  "7f8c8d",
  "0984e3",
  "6c5ce7",
  "00b894",
  "e84393",
  "fd79a8",
  "fdcb6e",
  "00cec9",
];

const buildAvatarUrl = (fullName) => {
  const name = encodeURIComponent((fullName || "User").trim() || "User");
  const background =
    AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  return `https://ui-avatars.com/api/?name=${name}&background=${background}&color=ffffff&size=256`;
};

module.exports = { buildAvatarUrl };
