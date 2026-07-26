export const signUpStyles = {
  card: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    p: { xs: 3, sm: 5 },
    borderRadius: 4,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    boxShadow: "0 18px 50px rgba(0,0,0,0.12)",
  },
  logoWrap: {
    display: "flex",
    justifyContent: "center",
    mb: 2,
  },
  stepFade: {
    width: "100%",
    animation: "authFadeIn 0.4s ease",
    "@keyframes authFadeIn": {
      from: { opacity: 0, transform: "translateY(8px)" },
      to: { opacity: 1, transform: "translateY(0)" },
    },
  },
  title: {
    fontWeight: 700,
    textAlign: "center",
  },
  subtitle: {
    color: "text.secondary",
    textAlign: "center",
    mt: 0.5,
    mb: 3,
  },
  form: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  sectionLabel: {
    fontWeight: 600,
    fontSize: "0.85rem",
    color: "secondary.main",
    mt: 1.5,
    mb: 1,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldRow: {
    display: "flex",
    flexDirection: { xs: "column", sm: "row" },
    gap: { xs: 0, sm: 1.5 },
    alignItems: "flex-start",
  },
  fieldHalf: {
    flex: 1,
    width: "100%",
    minWidth: 0,
  },
  fieldFull: {
    width: "100%",
    minWidth: 0,
  },
  submit: {
    mt: 2,
    py: 1.2,
  },
  footer: {
    color: "text.secondary",
    mt: 3,
    textAlign: "center",
  },
  footerLink: {
    fontWeight: 600,
    color: "secondary.main",
  },
};
