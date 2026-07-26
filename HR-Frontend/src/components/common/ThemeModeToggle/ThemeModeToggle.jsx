import { IconButton, Tooltip, Zoom } from "@mui/material";
import { MdLightMode, MdDarkMode } from "react-icons/md";
import { useColorMode } from "@/context/ColorModeContext";
import { toggleStyles } from "@/components/common/ThemeModeToggle/ThemeModeToggle.styles";

const ThemeModeToggle = () => {
  const { mode, toggleColorMode } = useColorMode();
  const isDark = mode === "dark";

  return (
    <Tooltip
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      TransitionComponent={Zoom}
      arrow
    >
      <IconButton
        onClick={toggleColorMode}
        sx={toggleStyles.button}
        aria-label="toggle color mode"
      >
        {isDark ? <MdLightMode /> : <MdDarkMode />}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeModeToggle;
