import { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { countdownTimerStyles } from "@/components/features/reservations/CountdownTimer/CountdownTimer.styles";

const computeRemaining = (target) => {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { done: false, days, hours, minutes, seconds };
};

const pad = (value) => String(value).padStart(2, "0");

const CountdownTimer = ({ target, label, tone = "primary" }) => {
  const [remaining, setRemaining] = useState(() => computeRemaining(target));

  useEffect(() => {
    setRemaining(computeRemaining(target));
    const interval = setInterval(() => {
      setRemaining(computeRemaining(target));
    }, 1000);
    return () => clearInterval(interval);
  }, [target]);

  const units = [
    { value: remaining.days, label: "Days" },
    { value: remaining.hours, label: "Hours" },
    { value: remaining.minutes, label: "Min" },
    { value: remaining.seconds, label: "Sec" },
  ];

  return (
    <Box sx={countdownTimerStyles.wrap(tone)}>
      <Typography sx={countdownTimerStyles.label}>{label}</Typography>
      {remaining.done ? (
        <Typography sx={countdownTimerStyles.doneText}>
          The time has arrived
        </Typography>
      ) : (
        <Box sx={countdownTimerStyles.units}>
          {units.map((unit, index) => (
            <Box key={unit.label} sx={countdownTimerStyles.unitGroup}>
              <Box sx={countdownTimerStyles.unitBox(tone)}>
                <Typography sx={countdownTimerStyles.unitValue}>
                  {pad(unit.value)}
                </Typography>
              </Box>
              <Typography sx={countdownTimerStyles.unitLabel}>
                {unit.label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default CountdownTimer;
