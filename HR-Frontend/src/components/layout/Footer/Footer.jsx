import { Box, Container, Typography, Stack, Link } from "@mui/material";
import { footerStyles } from "@/components/layout/Footer/Footer.styles";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <Box component="footer" sx={footerStyles.footer}>
      <Container maxWidth="lg">
        <Box sx={footerStyles.inner}>
          <Box sx={footerStyles.brandBlock}>
            <Typography variant="h6" sx={footerStyles.brand}>
              Hotelify
            </Typography>
            <Typography variant="body2" sx={footerStyles.tagline}>
              AI-powered hotel reservations across North Africa and the Middle
              East.
            </Typography>
          </Box>

          <Stack direction="row" spacing={4} sx={footerStyles.links}>
            <Stack spacing={1}>
              <Typography sx={footerStyles.colTitle}>Explore</Typography>
              <Link href="/" sx={footerStyles.link}>
                Home
              </Link>
              <Link href="/reservations" sx={footerStyles.link}>
                Reservations
              </Link>
            </Stack>
            <Stack spacing={1}>
              <Typography sx={footerStyles.colTitle}>Company</Typography>
              <Link href="#" sx={footerStyles.link}>
                About
              </Link>
              <Link href="#" sx={footerStyles.link}>
                Contact
              </Link>
            </Stack>
          </Stack>
        </Box>

        <Box sx={footerStyles.bottom}>
          <Typography variant="body2" sx={footerStyles.copy}>
            © {year} Hotelify. All rights reserved by{" "}
            <Typography variant="span" sx={footerStyles.link}>
              Chorfi Dhia Eddine
            </Typography>
            .
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
