import { useRef } from "react";
import { Box, Typography, IconButton } from "@mui/material";
import { MdClose, MdAddPhotoAlternate } from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { imagesEditorStyles } from "@/components/features/owner/ImagesEditor/ImagesEditor.styles";

const ImagesEditor = ({
  existingImages,
  removedImages,
  newImages,
  onRemoveExisting,
  onRestoreExisting,
  onAddNew,
  onRemoveNew,
}) => {
  const fileInputRef = useRef(null);

  const handlePick = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length) onAddNew(files);
    event.target.value = "";
  };

  return (
    <Box sx={imagesEditorStyles.wrap}>
      <Typography sx={imagesEditorStyles.label}>Images</Typography>
      <Box sx={imagesEditorStyles.grid}>
        {existingImages.map((img) => {
          const removed = removedImages.includes(img);
          return (
            <Box
              key={img}
              sx={imagesEditorStyles.cell(removed)}
              onClick={() =>
                removed ? onRestoreExisting(img) : onRemoveExisting(img)
              }
            >
              <Box
                component="img"
                src={buildImageUrl(img)}
                alt="hotel"
                sx={imagesEditorStyles.image}
              />
              <Box
                className="img-overlay"
                sx={imagesEditorStyles.overlay(removed)}
              >
                {removed ? (
                  <Typography sx={imagesEditorStyles.restoreText}>
                    Click to restore
                  </Typography>
                ) : (
                  <IconButton sx={imagesEditorStyles.removeBtn} size="small">
                    <MdClose size={18} />
                  </IconButton>
                )}
              </Box>
            </Box>
          );
        })}

        {newImages.map((file, index) => (
          <Box key={index} sx={imagesEditorStyles.cell(false)}>
            <Box
              component="img"
              src={URL.createObjectURL(file)}
              alt="new"
              sx={imagesEditorStyles.image}
            />
            <Box sx={imagesEditorStyles.newBadge}>New</Box>
            <Box className="img-overlay" sx={imagesEditorStyles.overlay(false)}>
              <IconButton
                sx={imagesEditorStyles.removeBtn}
                size="small"
                onClick={() => onRemoveNew(index)}
              >
                <MdClose size={18} />
              </IconButton>
            </Box>
          </Box>
        ))}

        <Box
          sx={imagesEditorStyles.addCell}
          onClick={() => fileInputRef.current?.click()}
        >
          <MdAddPhotoAlternate size={28} />
          <Typography sx={imagesEditorStyles.addText}>Add image</Typography>
        </Box>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handlePick}
        />
      </Box>
    </Box>
  );
};

export default ImagesEditor;
