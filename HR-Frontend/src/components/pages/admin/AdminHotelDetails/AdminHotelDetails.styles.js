export const adminHotelDetailsStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  backBtn: {
    alignSelf: "flex-start",
    textTransform: "none",
    color: "text.secondary",
    px: 1,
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
  ownerCard: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    p: 1.5,
    borderRadius: 2.5,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    flexShrink: 0,
  },
  ownerAvatar: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    objectFit: "cover",
  },
  ownerAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  ownerLabel: {
    fontSize: "0.72rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  ownerName: {
    fontWeight: 700,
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
    gap: 2,
  },
  roomsList: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" },
    gap: 2.5,
  },
  reviewsSection: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  emptyText: {
    color: "text.secondary",
    fontStyle: "italic",
  },
};
