export const calcNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const ms = end.getTime() - start.getTime();
  const nights = Math.round(ms / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
};

export const calcTotal = (pricePerNight, nights, numberOfRooms) => {
  const price = Number(pricePerNight) || 0;
  const n = Number(nights) || 0;
  const rooms = Number(numberOfRooms) || 1;
  return price * n * rooms;
};

export const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
