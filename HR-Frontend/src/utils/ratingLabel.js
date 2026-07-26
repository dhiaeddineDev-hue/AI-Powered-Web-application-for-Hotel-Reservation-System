export const getRatingLabel = (rating) => {
  const value = Number(rating) || 0;
  if (value >= 9) return "Excellent";
  if (value >= 8) return "Very Good";
  if (value >= 7) return "Good";
  if (value >= 5) return "Average";
  return "Bad";
};

export const getRatingColor = (rating) => {
  const value = Number(rating) || 0;
  if (value >= 9) return "#1A8754";
  if (value >= 8) return "#3BA776";
  if (value >= 7) return "#C9A24B";
  if (value >= 5) return "#E0883B";
  return "#D9534F";
};
