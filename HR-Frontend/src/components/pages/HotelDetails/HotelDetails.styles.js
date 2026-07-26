export const hotelDetailsStyles = {
  page: {
    pt: 3,
    pb: 8,
  },
  searchWrap: {
    mb: 3,
  },
  headerSection: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 2,
    mt: 3,
  },
  headerMain: {
    minWidth: 0,
  },
  favoriteBtn: {
    flexShrink: 0,
    border: "1px solid",
    borderColor: "divider",
    width: 48,
    height: 48,
    "&:hover": { bgcolor: "action.hover", transform: "scale(1.06)" },
    transition: "transform 0.15s ease",
  },
  name: {
    fontWeight: 700,
  },
  location: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
    mt: 0.75,
  },
  divider: {
    my: 3,
  },
  infoSection: {
    mt: 1,
  },
  sectionTitle: {
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 0.75,
    mb: 1.5,
    "& svg": { color: "secondary.main" },
  },
  description: {
    color: "text.primary",
    lineHeight: 1.7,
    whiteSpace: "pre-line",
  },
  facilitiesSection: {
    mt: 3,
  },
  facilitiesGrid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr 1fr",
      sm: "1fr 1fr 1fr",
      md: "repeat(4, 1fr)",
    },
    gap: 1.5,
  },
  facilityItem: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    px: 1.5,
    py: 1.25,
    borderRadius: 2,
    bgcolor: "action.hover",
    color: "text.primary",
    "& svg": { color: "secondary.main", flexShrink: 0 },
  },
  facilityText: {
    fontSize: "0.88rem",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  roomsSection: {
    mt: 1,
  },
  roomsTitle: {
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 0.75,
    mb: 2.5,
    "& svg": { color: "secondary.main" },
  },
  bookingPrompt: {
    borderRadius: 2,
  },
  promptContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
    flexWrap: "wrap",
  },
  promptText: {
    fontSize: "0.92rem",
  },
  roomsList: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  reviewsSection: {
    mt: 1,
  },
};
