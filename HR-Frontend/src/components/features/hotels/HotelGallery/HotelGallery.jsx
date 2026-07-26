import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { MdPhotoLibrary } from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import ImageLightbox from "@/components/features/hotels/HotelGallery/ImageLightbox";
import { hotelGalleryStyles } from "@/components/features/hotels/HotelGallery/HotelGallery.styles";

const HotelGallery = ({ images = [], hotelName }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [startIndex, setStartIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <Box sx={hotelGalleryStyles.empty}>
        <MdPhotoLibrary size={40} />
        <Typography color="text.secondary">No images available</Typography>
      </Box>
    );
  }

  const openAt = (index) => {
    setStartIndex(index);
    setLightboxOpen(true);
  };

  const visibleSmall = images.slice(1, 5);
  const remaining = images.length - 5;

  return (
    <>
      <Box sx={hotelGalleryStyles.grid}>
        <Box sx={hotelGalleryStyles.mainCell} onClick={() => openAt(0)}>
          <Box
            component="img"
            src={buildImageUrl(images[0])}
            alt={hotelName}
            sx={hotelGalleryStyles.image}
          />
        </Box>

        {visibleSmall.map((img, i) => {
          const realIndex = i + 1;
          const isLast = i === visibleSmall.length - 1;
          const showOverlay = isLast && remaining > 0;
          return (
            <Box
              key={realIndex}
              sx={hotelGalleryStyles.smallCell}
              onClick={() => openAt(realIndex)}
            >
              <Box
                component="img"
                src={buildImageUrl(img)}
                alt={`${hotelName} ${realIndex + 1}`}
                sx={hotelGalleryStyles.image}
              />
              {showOverlay ? (
                <Box sx={hotelGalleryStyles.moreOverlay}>
                  <MdPhotoLibrary size={22} />
                  <Typography sx={hotelGalleryStyles.moreText}>
                    +{remaining} photos
                  </Typography>
                </Box>
              ) : null}
            </Box>
          );
        })}
      </Box>

      <ImageLightbox
        open={lightboxOpen}
        images={images}
        startIndex={startIndex}
        hotelName={hotelName}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
};

export default HotelGallery;
