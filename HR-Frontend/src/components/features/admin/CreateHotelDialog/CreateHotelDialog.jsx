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
  MenuItem,
  Avatar,
  Divider,
} from "@mui/material";
import {
  MdApartment,
  MdClose,
  MdLocationOn,
  MdOutlineLocationCity,
} from "react-icons/md";
import FormField from "@/components/common/FormField/FormField";
import ImagesEditor from "@/components/features/owner/ImagesEditor/ImagesEditor";
import FacilitiesEditor from "@/components/features/owner/FacilitiesEditor/FacilitiesEditor";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";
import { buildImageUrl } from "@/utils/imageUrl";
import { createHotelDialogStyles } from "@/components/features/admin/CreateHotelDialog/CreateHotelDialog.styles";

const emptyForm = {
  name: "",
  description: "",
  address: "",
  city: "",
  country: "",
  owner: "",
};

const CreateHotelDialog = ({
  open,
  owners,
  allFacilities,
  fieldErrors,
  isSubmitting,
  isCreatingFacility,
  onCreateFacility,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState(emptyForm);
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    if (open) {
      setForm(emptyForm);
      setSelectedSlugs([]);
      setNewImages([]);
    }
  }, [open]);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = () => {
    const facilityIds = allFacilities
      .filter((f) => selectedSlugs.includes(f.slug))
      .map((f) => f._id);
    onSubmit({ ...form, facilities: facilityIds, newImages });
  };

  const canSubmit = newImages.length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: { sx: createHotelDialogStyles.paper } }}
    >
      <DialogTitle sx={createHotelDialogStyles.title}>
        <Typography sx={createHotelDialogStyles.titleText}>
          Create hotel
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={createHotelDialogStyles.content}>
        <TextField
          select
          label="Owner"
          value={form.owner}
          onChange={update("owner")}
          error={Boolean(fieldErrors.owner)}
          helperText={fieldErrors.owner || "Assign this hotel to an owner"}
          fullWidth
        >
          {owners.length === 0 ? (
            <MenuItem disabled value="">
              No owners available
            </MenuItem>
          ) : null}
          {owners.map((owner) => {
            const u = owner.user || {};
            const name =
              `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Owner";
            return (
              <MenuItem key={owner._id} value={owner._id}>
                <Box sx={createHotelDialogStyles.ownerOption}>
                  <Avatar
                    src={buildImageUrl(u.profileImage)}
                    sx={createHotelDialogStyles.ownerAvatar}
                  >
                    {name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography sx={createHotelDialogStyles.ownerName}>
                      {name}
                    </Typography>
                    <Typography sx={createHotelDialogStyles.ownerEmail}>
                      {u.email}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            );
          })}
        </TextField>

        <Divider />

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

        <Box sx={createHotelDialogStyles.row}>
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
          existingImages={[]}
          removedImages={[]}
          newImages={newImages}
          onRemoveExisting={() => {}}
          onRestoreExisting={() => {}}
          onAddNew={(files) => setNewImages((prev) => [...prev, ...files])}
          onRemoveNew={(index) =>
            setNewImages((prev) => prev.filter((_, i) => i !== index))
          }
        />
        {!canSubmit ? (
          <Typography sx={createHotelDialogStyles.warning}>
            At least one image is required.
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

      <DialogActions sx={createHotelDialogStyles.actions}>
        <Button onClick={onClose} color="inherit" disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isSubmitting || !canSubmit}
          sx={createHotelDialogStyles.submitBtn}
        >
          {isSubmitting ? "Creating..." : "Create hotel"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateHotelDialog;
