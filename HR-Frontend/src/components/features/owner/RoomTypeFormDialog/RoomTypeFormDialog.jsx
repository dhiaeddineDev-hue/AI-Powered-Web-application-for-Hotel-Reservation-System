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
  Divider,
  InputAdornment,
} from "@mui/material";
import {
  MdClose,
  MdAdd,
  MdDelete,
  MdCategory,
  MdOutlinePriceChange,
  MdGroups,
  MdInventory,
  MdOutlineBedroomParent,
} from "react-icons/md";
import FormField from "@/components/common/FormField/FormField";
import FacilitiesEditor from "@/components/features/owner/FacilitiesEditor/FacilitiesEditor";
import { BED_TYPES, ROOM_CATEGORIES } from "@/utils/roomTypeOptions";
import { roomTypeFormDialogStyles } from "@/components/features/owner/RoomTypeFormDialog/RoomTypeFormDialog.styles";
import { IoMdBed } from "react-icons/io";

const emptyForm = {
  name: "",
  category: "standard",
  basePrice: "",
  maxGuests: "",
  totalInventory: "",
};

const RoomTypeFormDialog = ({
  open,
  mode = "edit",
  roomType,
  allFacilities,
  fieldErrors,
  isSubmitting,
  isCreatingFacility,
  onCreateFacility,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState(emptyForm);
  const [beds, setBeds] = useState([]);
  const [selectedSlugs, setSelectedSlugs] = useState([]);

  useEffect(() => {
    if (!open) return;
    if (roomType) {
      setForm({
        name: roomType.name || "",
        category: roomType.category || "standard",
        basePrice: roomType.basePrice ?? "",
        maxGuests: roomType.maxGuests ?? "",
        totalInventory: roomType.totalInventory ?? "",
      });
      setBeds(
        (roomType.beds || []).map((b) => ({
          bedType: b.bedType,
          count: b.count,
        })),
      );
      setSelectedSlugs((roomType.facilities || []).map((f) => f.slug || f));
    } else {
      setForm(emptyForm);
      setBeds([{ bedType: "single bed", count: 1 }]);
      setSelectedSlugs([]);
    }
  }, [open, roomType]);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const updateBed = (index, key, value) =>
    setBeds((prev) =>
      prev.map((bed, i) => (i === index ? { ...bed, [key]: value } : bed)),
    );

  const addBed = () =>
    setBeds((prev) => [...prev, { bedType: "single bed", count: 1 }]);

  const removeBed = (index) =>
    setBeds((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = () => {
    const facilityIds = allFacilities
      .filter((f) => selectedSlugs.includes(f.slug))
      .map((f) => f._id);
    onSubmit({
      name: form.name,
      category: form.category,
      basePrice: Number(form.basePrice),
      maxGuests: Number(form.maxGuests),
      totalInventory: Number(form.totalInventory),
      beds: beds.map((b) => ({ bedType: b.bedType, count: Number(b.count) })),
      facilities: facilityIds,
    });
  };

  const isCreate = mode === "create";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: { sx: roomTypeFormDialogStyles.paper } }}
    >
      <DialogTitle sx={roomTypeFormDialogStyles.title}>
        <Typography sx={roomTypeFormDialogStyles.titleText}>
          {isCreate ? "Add a new room type" : "Edit room type"}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={roomTypeFormDialogStyles.content}>
        <Box sx={roomTypeFormDialogStyles.row}>
          <FormField
            name="name"
            label="Room name"
            value={form.name}
            onChange={update("name")}
            error={fieldErrors.name}
            startIcon={<MdOutlineBedroomParent />}
          />
          <FormField
            select
            label="Category"
            value={form.category}
            onChange={update("category")}
            error={Boolean(fieldErrors.category)}
            helperText={fieldErrors.category || " "}
            sx={roomTypeFormDialogStyles.category}
            startIcon={<MdCategory />}
          >
            {ROOM_CATEGORIES.map((cat) => (
              <MenuItem
                key={cat}
                value={cat}
                sx={{ textTransform: "capitalize" }}
              >
                {cat}
              </MenuItem>
            ))}
          </FormField>
        </Box>

        <Box sx={roomTypeFormDialogStyles.row}>
          <FormField
            name="basePrice"
            label="Base price"
            type="number"
            value={form.basePrice}
            onChange={update("basePrice")}
            error={fieldErrors.basePrice}
            slotProps={{ htmlInput: { min: 10 } }}
            startIcon={<MdOutlinePriceChange />}
          />
          <FormField
            name="maxGuests"
            label="Max guests"
            type="number"
            value={form.maxGuests}
            onChange={update("maxGuests")}
            error={fieldErrors.maxGuests}
            slotProps={{ htmlInput: { min: 1, max: 10 } }}
            startIcon={<MdGroups />}
          />
          <FormField
            name="totalInventory"
            label="Total rooms"
            type="number"
            value={form.totalInventory}
            onChange={update("totalInventory")}
            error={fieldErrors.totalInventory}
            slotProps={{ htmlInput: { min: 3 } }}
            startIcon={<MdInventory />}
          />
        </Box>

        <Divider />

        <Box>
          <Box sx={roomTypeFormDialogStyles.bedsHeader}>
            <Typography sx={roomTypeFormDialogStyles.sectionTitle}>
              Beds
            </Typography>
            <Button
              size="small"
              startIcon={<MdAdd />}
              onClick={addBed}
              color="secondary"
            >
              Add bed
            </Button>
          </Box>
          <Box sx={roomTypeFormDialogStyles.bedsList}>
            {beds.map((bed, index) => (
              <Box key={index} sx={roomTypeFormDialogStyles.bedRow}>
                <TextField
                  select
                  label="Bed type"
                  value={bed.bedType}
                  onChange={(e) => updateBed(index, "bedType", e.target.value)}
                  sx={roomTypeFormDialogStyles.bedType}
                  slotProps={{
                    htmlInput: { min: 3 },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <IoMdBed size={25} />
                        </InputAdornment>
                      ),
                    },
                  }}
                >
                  {BED_TYPES.map((type) => (
                    <MenuItem
                      key={type}
                      value={type}
                      sx={{ textTransform: "capitalize" }}
                    >
                      {type}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Count"
                  type="number"
                  value={bed.count}
                  onChange={(e) => updateBed(index, "count", e.target.value)}
                  slotProps={{ htmlInput: { min: 1, max: 5 } }}
                  sx={roomTypeFormDialogStyles.bedCount}
                />
                <IconButton
                  onClick={() => removeBed(index)}
                  color="error"
                  size="small"
                >
                  <MdDelete />
                </IconButton>
              </Box>
            ))}
            {beds.length === 0 ? (
              <Typography sx={roomTypeFormDialogStyles.emptyBeds}>
                No beds added yet.
              </Typography>
            ) : null}
          </Box>
        </Box>

        <Divider />

        <FacilitiesEditor
          allFacilities={allFacilities}
          facilityType="roomType"
          selectedSlugs={selectedSlugs}
          onChange={setSelectedSlugs}
          onCreateFacility={onCreateFacility}
          isCreating={isCreatingFacility}
        />
      </DialogContent>

      <DialogActions sx={roomTypeFormDialogStyles.actions}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isSubmitting}
          sx={roomTypeFormDialogStyles.submitBtn}
        >
          {isSubmitting
            ? "Saving..."
            : isCreate
              ? "Create room type"
              : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoomTypeFormDialog;
