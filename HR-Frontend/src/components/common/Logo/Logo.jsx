import { useTheme } from "@mui/material/styles";

const Logo = ({
  variant = "horizontal",
  height,
  showTagline = true,
  onDark = false,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const navy = "#0B1F3A";
  const navyTile = onDark ? "#16335A" : isDark ? "#16335A" : navy;
  const gold = onDark ? "#E0C074" : isDark ? "#E0C074" : "#C9A24B";
  const textColor = onDark ? "#EAF0F8" : theme.palette.text.primary;
  const taglineColor = onDark ? "#9FB0C6" : theme.palette.text.secondary;
  const barWhite = "#FFFFFF";

  if (variant === "icon") {
    const h = height || 40;
    return (
      <svg
        width={h}
        height={h}
        viewBox="0 0 84 84"
        role="img"
        aria-label="Hotelify"
      >
        <rect x="0" y="0" width="84" height="84" rx="20" fill={navyTile} />
        <rect x="24" y="26" width="9" height="36" rx="3" fill={barWhite} />
        <rect x="51" y="26" width="9" height="36" rx="3" fill={barWhite} />
        <rect x="24" y="40" width="36" height="8" rx="3" fill={gold} />
        <circle cx="55.5" cy="22" r="6.5" fill={gold} />
      </svg>
    );
  }

  if (variant === "stacked") {
    const h = height || 176;
    return (
      <svg
        width={(h * 200) / 176}
        height={h}
        viewBox="0 0 200 176"
        role="img"
        aria-label="Hotelify - AI-powered stays"
      >
        <rect x="52" y="0" width="96" height="96" rx="22" fill={navyTile} />
        <rect x="80" y="30" width="10" height="40" rx="3" fill={barWhite} />
        <rect x="110" y="30" width="10" height="40" rx="3" fill={barWhite} />
        <rect x="80" y="45" width="40" height="9" rx="3" fill={gold} />
        <circle cx="115" cy="26" r="7" fill={gold} />
        <text
          x="100"
          y="138"
          textAnchor="middle"
          fontFamily="Poppins, Segoe UI, sans-serif"
          fontSize="30"
          fontWeight="700"
          fill={textColor}
        >
          Hotel
          <tspan fill={gold}>ify</tspan>
        </text>
        {showTagline ? (
          <text
            x="100"
            y="162"
            textAnchor="middle"
            fontFamily="Poppins, Segoe UI, sans-serif"
            fontSize="11"
            fontWeight="500"
            fill={taglineColor}
            letterSpacing="2"
          >
            AI-POWERED STAYS
          </text>
        ) : null}
      </svg>
    );
  }

  const h = height || 48;
  return (
    <svg
      width={(h * 248) / 64}
      height={h}
      viewBox="0 0 248 64"
      role="img"
      aria-label="Hotelify"
    >
      <rect x="0" y="0" width="64" height="64" rx="16" fill={navyTile} />
      <rect x="18" y="20" width="7" height="28" rx="2" fill={barWhite} />
      <rect x="39" y="20" width="7" height="28" rx="2" fill={barWhite} />
      <rect x="18" y="31" width="28" height="6" rx="2" fill={gold} />
      <circle cx="42.5" cy="17" r="5" fill={gold} />
      <text
        x="80"
        y="42"
        fontFamily="Poppins, Segoe UI, sans-serif"
        fontSize="30"
        fontWeight="700"
        fill={textColor}
      >
        Hotel
        <tspan fill={gold}>ify</tspan>
      </text>
    </svg>
  );
};

export default Logo;
