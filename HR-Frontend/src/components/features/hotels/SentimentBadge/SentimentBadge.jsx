import { useState } from "react";
import { Box, Typography, Popover, LinearProgress } from "@mui/material";
import { sentimentBadgeStyles } from "@/components/features/hotels/SentimentBadge/SentimentBadge.styles";
import { FaRegSmile } from "react-icons/fa";
import { ImNeutral, ImSad } from "react-icons/im";
const EMOJI_ICONS = {
  positive: <FaRegSmile />,
  neutral: <ImNeutral />,
  negative: <ImSad />,
};
const EMOJI = {
  positive: "😊",
  neutral: "🤔",
  negative: "😟",
};
const COLOR = {
  positive: "#1A8754",
  neutral: "#C9A24B",
  negative: "#D9534F",
};

const resolveDominant = (sentiment) => {
  const classes = [
    { key: "positive", data: sentiment.positiveClass },
    { key: "neutral", data: sentiment.neutralClass },
    { key: "negative", data: sentiment.negativeClass },
  ].filter((c) => c.data);

  if (classes.length === 0) return null;

  return classes.reduce((max, current) =>
    (current.data.score || 0) > (max.data.score || 0) ? current : max,
  );
};

const SentimentBadge = ({ sentiment }) => {
  const [anchor, setAnchor] = useState(null);

  if (!sentiment) return null;

  const dominant = resolveDominant(sentiment);
  if (!dominant) return null;

  const rows = [
    { key: "positive", label: "Positive", data: sentiment.positiveClass },
    { key: "neutral", label: "Neutral", data: sentiment.neutralClass },
    { key: "negative", label: "Negative", data: sentiment.negativeClass },
  ].filter((r) => r.data);

  const open = Boolean(anchor);

  return (
    <>
      <Box
        sx={sentimentBadgeStyles.badge(COLOR[dominant.key])}
        onMouseEnter={(event) => setAnchor(event.currentTarget)}
        onMouseLeave={() => setAnchor(null)}
      >
        <Typography component="span" sx={sentimentBadgeStyles.emoji}>
          {EMOJI_ICONS[dominant.key]}
        </Typography>
        <Typography component="span" sx={sentimentBadgeStyles.label}>
          {dominant.data.label || dominant.key}
        </Typography>
        <Typography component="span" sx={sentimentBadgeStyles.score}>
          {((dominant.data.score || 0) * 100).toFixed(2)}%
        </Typography>
      </Box>

      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        slotProps={{ paper: { sx: sentimentBadgeStyles.popover } }}
        sx={{ pointerEvents: "none" }}
        disableRestoreFocus
      >
        <Typography sx={sentimentBadgeStyles.popoverTitle}>
          Sentiment analysis
        </Typography>
        {rows.map((row) => (
          <Box key={row.key} sx={sentimentBadgeStyles.popoverRow}>
            <Box sx={sentimentBadgeStyles.popoverRowHeader}>
              <Typography
                component="span"
                sx={sentimentBadgeStyles.popoverLabel}
              >
                {EMOJI[row.key]} {row.label}
              </Typography>
              <Typography
                component="span"
                sx={sentimentBadgeStyles.popoverScore}
              >
                {((row.data.score || 0) * 100).toFixed(2)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.round((row.data.score || 0) * 100)}
              sx={sentimentBadgeStyles.popoverBar(COLOR[row.key])}
            />
          </Box>
        ))}
      </Popover>
    </>
  );
};

export default SentimentBadge;
