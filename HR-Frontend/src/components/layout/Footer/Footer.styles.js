export const footerStyles = {
  footer: {
    mt: "auto",
    borderTop: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    py: 5,
  },
  inner: {
    display: "flex",
    flexDirection: { xs: "column", md: "row" },
    justifyContent: "space-between",
    gap: 4,
  },
  brandBlock: {
    maxWidth: 320,
  },
  brand: {
    fontWeight: 700,
    color: "primary.main",
  },
  tagline: {
    color: "text.secondary",
    mt: 1,
  },
  links: {
    flexWrap: "wrap",
  },
  colTitle: {
    fontWeight: 600,
    fontSize: "0.9rem",
    mb: 0.5,
  },
  link: {
    color: "text.secondary",
    fontSize: "0.875rem",
    "&:hover": { color: "secondary.main" },
  },
  bottom: {
    mt: 4,
    pt: 3,
    borderTop: "1px solid",
    borderColor: "divider",
    textAlign: "center",
  },
  copy: {
    color: "text.secondary",
  },
};
