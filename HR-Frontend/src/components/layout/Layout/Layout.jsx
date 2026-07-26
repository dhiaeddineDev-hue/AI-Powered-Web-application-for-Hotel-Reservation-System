import { fetchMe } from "@/features/AuthSlice";
import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";
import { layoutStyles } from "@/components/layout/Layout/Layout.styles";

const Layout = () => {
  return (
    <Box sx={layoutStyles.root}>
      <Navbar />
      <Box component="main" sx={layoutStyles.main}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};

export default Layout;
