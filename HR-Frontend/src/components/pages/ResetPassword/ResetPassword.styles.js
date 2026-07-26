export const resetPasswordStyles = {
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
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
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
    maxWidth: 360,
  },
  form: {
    width: "100%",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 0.5,
  },
  submit: {
    mt: 1,
    py: 1.2,
    width: "100%",
  },
  successIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 96,
    height: 96,
    borderRadius: "50%",
    color: "success.main",
    bgcolor: (theme) =>
      theme.palette.mode === "dark"
        ? "rgba(76,175,80,0.12)"
        : "rgba(76,175,80,0.10)",
    mb: 2,
  },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: 0.5,
    fontWeight: 600,
    color: "text.secondary",
    mt: 3,
    "&:hover": { color: "secondary.main" },
  },
};