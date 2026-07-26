import { useState } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Chip,
  TextField,
  Button,
} from "@mui/material";
import { MdClose, MdAdd } from "react-icons/md";
import { IoMdCheckmark } from "react-icons/io";
import { getFacilityIcon } from "@/utils/facilityIcons";
import { facilitiesEditorStyles } from "@/components/features/owner/FacilitiesEditor/FacilitiesEditor.styles";

const FacilitiesEditor = ({
  allFacilities,
  facilityType,
  selectedSlugs,
  onChange,
  onCreateFacility,
  isCreating,
}) => {
  const [newName, setNewName] = useState("");

  const typedFacilities = allFacilities.filter((f) => f.type === facilityType);

  const selectedFacilities = typedFacilities.filter((f) =>
    selectedSlugs.includes(f.slug),
  );

  const handleSelectChange = (event) => {
    const value = event.target.value;
    onChange(typeof value === "string" ? value.split(",") : value);
  };

  const removeFacility = (slug) =>
    onChange(selectedSlugs.filter((s) => s !== slug));

  const handleAddNew = () => {
    const name = newName.trim();
    if (!name) return;
    const exists = typedFacilities.some(
      (f) => f.name.toLowerCase() === name.toLowerCase(),
    );
    if (exists) return;
    onCreateFacility(name, facilityType);
    setNewName("");
  };

  return (
    <Box sx={facilitiesEditorStyles.wrap}>
      <Typography sx={facilitiesEditorStyles.label}>Facilities</Typography>

      {selectedFacilities.length > 0 ? (
        <Box sx={facilitiesEditorStyles.chips}>
          {selectedFacilities.map((facility) => {
            const Icon = getFacilityIcon(facility);
            return (
              <Chip
                key={facility.slug}
                icon={<Icon size={15} />}
                label={facility.name}
                onDelete={() => removeFacility(facility.slug)}
                deleteIcon={<MdClose size={16} />}
                sx={facilitiesEditorStyles.chip}
              />
            );
          })}
        </Box>
      ) : (
        <Typography sx={facilitiesEditorStyles.emptyText}>
          No facilities selected yet.
        </Typography>
      )}

      <Select
        multiple
        displayEmpty
        value={selectedSlugs}
        onChange={handleSelectChange}
        input={<OutlinedInput />}
        renderValue={() => "Select facilities..."}
        sx={facilitiesEditorStyles.select}
        MenuProps={{ slotProps: { paper: { sx: { maxHeight: 320 } } } }}
      >
        {typedFacilities.map((facility) => (
          <MenuItem key={facility.slug} value={facility.slug}>
            <Checkbox checked={selectedSlugs.includes(facility.slug)} />
            <ListItemText primary={facility.name} />
          </MenuItem>
        ))}
      </Select>

      <Box sx={facilitiesEditorStyles.addRow}>
        <TextField
          size="small"
          placeholder="Add a new facility..."
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleAddNew();
            }
          }}
          sx={facilitiesEditorStyles.addInput}
        />
        <Button
          variant="outlined"
          color="secondary"
          startIcon={isCreating ? <IoMdCheckmark /> : <MdAdd />}
          onClick={handleAddNew}
          disabled={!newName.trim() || isCreating}
        >
          {isCreating ? null : "Add"}
        </Button>
      </Box>
    </Box>
  );
};

export default FacilitiesEditor;
