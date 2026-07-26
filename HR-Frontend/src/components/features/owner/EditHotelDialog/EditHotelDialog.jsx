import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  Divider,
} from "@mui/material";
import { MdApartment, MdClose, MdLocationOn, MdOutlineLocationCity } from "react-icons/md";
import FormField from "@/components/common/FormField/FormField";
import ImagesEditor from "@/components/features/owner/ImagesEditor/ImagesEditor";
import FacilitiesEditor from "@/components/features/owner/FacilitiesEditor/FacilitiesEditor";
import { editHotelDialogStyles } from "@/components/features/owner/EditHotelDialog/EditHotelDialog.styles";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";

const EditHotelDialog = ({
  open,
  hotel,
  allFacilities,
  fieldErrors,
  isSubmitting,
  isCreatingFacility,
  onCreateFacility,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    country: "",
  });
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    if (open && hotel) {
      setForm({
        name: hotel.name || "",
        description: hotel.description || "",
        address: hotel.address || "",
        city: hotel.city || "",
        country: hotel.country || "",
      });
      setSelectedSlugs((hotel.facilities || []).map((f) => f.slug || f));
      setRemovedImages([]);
      setNewImages([]);
    }
  }, [open, hotel]);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = () => {
    const facilityIds = allFacilities
      .filter((f) => selectedSlugs.includes(f.slug))
      .map((f) => f._id);
    onSubmit({
      ...form,
      facilities: facilityIds,
      imagesToRemove: removedImages,
      newImages,
    });
  };

  const existingImages = hotel?.images || [];
  const remainingCount =
    existingImages.length - removedImages.length + newImages.length;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: { sx: editHotelDialogStyles.paper } }}
    >
      <DialogTitle sx={editHotelDialogStyles.title}>
        <Typography sx={editHotelDialogStyles.titleText}>
          Edit hotel information
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={editHotelDialogStyles.content}>
        <FormField
          name="name"
          label="Hotel name"
          value={form.name}
          onChange={update("name")}
          error={fieldErrors.name}
          startIcon={<MdApartment />}
        />
        <TextField
          label="Description"
          value={form.description}
          onChange={update("description")}
          error={Boolean(fieldErrors.description)}
          helperText={fieldErrors.description || " "}
          multiline
          minRows={3}
          fullWidth
        />
        <FormField
          name="address"
          label="Address"
          value={form.address}
          onChange={update("address")}
          error={fieldErrors.address}
          startIcon={<MdLocationOn />}
        />
        <Box sx={editHotelDialogStyles.row}>
          <CountrySelect
            name="country"
            value={form.country}
            onChange={update("country")}
            error={fieldErrors.country}
          />
          <FormField
            name="city"
            label="City"
            value={form.city}
            onChange={update("city")}
            error={fieldErrors.city}
            startIcon={<MdOutlineLocationCity />}
          />
        </Box>

        <Divider />

        <ImagesEditor
          existingImages={existingImages}
          removedImages={removedImages}
          newImages={newImages}
          onRemoveExisting={(img) => setRemovedImages((prev) => [...prev, img])}
          onRestoreExisting={(img) =>
            setRemovedImages((prev) => prev.filter((i) => i !== img))
          }
          onAddNew={(files) => setNewImages((prev) => [...prev, ...files])}
          onRemoveNew={(index) =>
            setNewImages((prev) => prev.filter((_, i) => i !== index))
          }
        />
        {remainingCount === 0 ? (
          <Typography sx={editHotelDialogStyles.warning}>
            A hotel must have at least one image.
          </Typography>
        ) : null}

        <Divider />

        <FacilitiesEditor
          allFacilities={allFacilities}
          facilityType="hotel"
          selectedSlugs={selectedSlugs}
          onChange={setSelectedSlugs}
          onCreateFacility={onCreateFacility}
          isCreating={isCreatingFacility}
        />
      </DialogContent>

      <DialogActions sx={editHotelDialogStyles.actions}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isSubmitting || remainingCount === 0}
          sx={editHotelDialogStyles.submitBtn}
        >
          {isSubmitting ? "Saving..." : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditHotelDialog;
