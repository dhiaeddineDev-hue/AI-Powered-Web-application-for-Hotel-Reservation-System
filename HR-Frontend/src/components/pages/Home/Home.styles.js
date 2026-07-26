export const homeStyles = {
  hero: {
    position: "relative",
    pt: { xs: 6, md: 9 },
    pb: { xs: 10, md: 12 },
    background: (theme) =>
      theme.palette.mode === "dark"
        ? "linear-gradient(135deg, #0B1F3A 0%, #16335A 100%)"
        : "linear-gradient(135deg, #0B1F3A 0%, #1E456F 100%)",
    color: "#fff",
  },
  heroInner: {
    textAlign: "center",
    maxWidth: 760,
    mx: "auto",
  },
  heroTitle: {
    fontWeight: 700,
    fontSize: { xs: "2rem", md: "2.8rem" },
  },
  heroSubtitle: {
    fontWeight: 400,
    opacity: 0.85,
    mt: 1.5,
    fontSize: { xs: "1rem", md: "1.15rem" },
  },
  searchWrap: {
    mt: 5,
    mx: "auto",
    width: "100%",
    maxWidth: { xs: "100%", md: 1100 },
    position: "relative",
    zIndex: 2,
    transform: { md: "translateY(40px)" },
  },
  body: {
    mt: { xs: 5, md: 9 },
    pb: 8,
  },
  empty: {
    textAlign: "center",
    py: 10,
  },
};
