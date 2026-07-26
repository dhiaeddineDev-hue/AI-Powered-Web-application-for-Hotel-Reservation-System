export const ownerHotelStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  empty: {
    py: 12,
    textAlign: "center",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 2,
    flexWrap: "wrap",
  },
  headerMain: {
    minWidth: 0,
  },
  name: {
    fontWeight: 700,
  },
  location: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
    mt: 0.5,
    "& svg": { color: "secondary.main" },
  },
  description: {
    color: "text.secondary",
    lineHeight: 1.7,
  },
  facilitiesSection: {
    mt: 1,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "1.15rem",
    mb: 1.5,
  },
  facilitiesGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 1,
  },
  facilityChip: {
    "& .MuiChip-icon": { color: "secondary.main" },
  },
  divider: {
    my: 1.5,
  },
  roomsSection: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  roomsList: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
    gap: 2.5,
  },
};
