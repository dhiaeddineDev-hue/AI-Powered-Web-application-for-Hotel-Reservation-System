import { useState, useEffect, useCallback } from "react";
import { Dialog, Box, IconButton, Typography } from "@mui/material";
import {
  MdClose,
  MdChevronLeft,
  MdChevronRight,
  MdArrowBack,
} from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { imageLightboxStyles } from "@/components/features/hotels/HotelGallery/ImageLightbox.styles";

const ImageLightbox = ({
  open,
  images,
  startIndex = 0,
  hotelName,
  onClose,
}) => {
  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    if (open) setIndex(startIndex);
  }, [open, startIndex]);

  const prev = useCallback(
    () => setIndex((i) => (i === 0 ? images.length - 1 : i - 1)),
    [images.length],
  );
  const next = useCallback(
    () => setIndex((i) => (i === images.length - 1 ? 0 : i + 1)),
    [images.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, prev, next, onClose]);

  if (!images || images.length === 0) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      slotProps={{ paper: { sx: imageLightboxStyles.paper } }}
    >
      <Box sx={imageLightboxStyles.topBar}>
        <IconButton onClick={onClose} sx={imageLightboxStyles.topAction}>
          <MdArrowBack />
          <Typography component="span" sx={imageLightboxStyles.galleryLabel}>
            Gallery
          </Typography>
        </IconButton>
        <Typography sx={imageLightboxStyles.hotelName}>{hotelName}</Typography>
        <IconButton onClick={onClose} sx={imageLightboxStyles.closeIcon}>
          <MdClose />
        </IconButton>
      </Box>

      <Box sx={imageLightboxStyles.stage}>
        <IconButton
          onClick={prev}
          sx={{ ...imageLightboxStyles.nav, ...imageLightboxStyles.navLeft }}
        >
          <MdChevronLeft size={28} />
        </IconButton>

        <Box sx={imageLightboxStyles.mainImageWrap}>
          <Box
            component="img"
            src={buildImageUrl(images[index])}
            alt={`${hotelName} ${index + 1}`}
            sx={imageLightboxStyles.mainImage}
          />
        </Box>

        <IconButton
          onClick={next}
          sx={{ ...imageLightboxStyles.nav, ...imageLightboxStyles.navRight }}
        >
          <MdChevronRight size={28} />
        </IconButton>
      </Box>

      <Typography sx={imageLightboxStyles.counter}>
        {index + 1} / {images.length}
      </Typography>

      <Box sx={imageLightboxStyles.thumbStrip}>
        {images.map((img, i) => (
          <Box
            key={i}
            component="img"
            src={buildImageUrl(img)}
            alt=""
            onClick={() => setIndex(i)}
            sx={{
              ...imageLightboxStyles.thumb,
              ...(i === index ? imageLightboxStyles.thumbActive : {}),
            }}
          />
        ))}
      </Box>
    </Dialog>
  );
};

export default ImageLightbox;
