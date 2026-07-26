const TONES = {
  primary: {
    main: "#1565C0",
    soft: "rgba(21,101,192,0.10)",
    border: "rgba(21,101,192,0.25)",
  },
  active: {
    main: "#1A8754",
    soft: "rgba(26,135,84,0.10)",
    border: "rgba(26,135,84,0.25)",
  },
};

export const countdownTimerStyles = {
  wrap: (tone) => ({
    p: 2,
    borderRadius: 2.5,
    border: "1px solid",
    borderColor: TONES[tone]?.border || TONES.primary.border,
    backgroundColor: TONES[tone]?.soft || TONES.primary.soft,
  }),
  label: {
    fontSize: "0.78rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "text.secondary",
    mb: 1.25,
    textAlign: "center",
  },
  units: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: { xs: 0.75, sm: 1.25 },
  },
  unitGroup: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 0.5,
  },
  unitBox: (tone) => ({
    minWidth: { xs: 44, sm: 52 },
    py: 1,
    px: 0.5,
    borderRadius: 1.5,
    backgroundColor: "background.paper",
    border: "1px solid",
    borderColor: TONES[tone]?.border || TONES.primary.border,
    boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
  }),
  unitValue: {
    fontSize: { xs: "1.3rem", sm: "1.6rem" },
    fontWeight: 700,
    textAlign: "center",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    color: "text.primary",
  },
  unitLabel: {
    fontSize: "0.68rem",
    fontWeight: 600,
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  doneText: {
    textAlign: "center",
    fontWeight: 600,
    color: "text.secondary",
    py: 1,
  },
};
