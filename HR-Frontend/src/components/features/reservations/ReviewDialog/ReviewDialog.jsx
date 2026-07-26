import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  Rating,
  Slider,
  Button,
  IconButton,
} from "@mui/material";
import { MdClose, MdStar } from "react-icons/md";
import { reviewDialogStyles } from "@/components/features/reservations/ReviewDialog/ReviewDialog.styles";

const SLIDER_FIELDS = [
  { key: "staffRating", label: "Staff" },
  { key: "facilitiesRating", label: "Facilities" },
  { key: "cleanlinessRating", label: "Cleanliness" },
  { key: "comfortRating", label: "Comfort" },
  { key: "valueForManyRating", label: "Value for money" },
  { key: "locationRating", label: "Location" },
];

const defaultRatings = {
  staffRating: 1,
  facilitiesRating: 1,
  cleanlinessRating: 1,
  comfortRating: 1,
  valueForManyRating: 1,
  locationRating: 1,
};

const ReviewDialog = ({
  open,
  hotelName,
  isSubmitting,
  initialReview,
  mode = "create",
  onClose,
  onSubmit,
}) => {
  const [comment, setComment] = useState("");
  const [starRating, setStarRating] = useState(0);
  const [ratings, setRatings] = useState(defaultRatings);

  useEffect(() => {
    if (open) {
      if (initialReview) {
        setComment(initialReview.comment || "");
        setStarRating(initialReview.starRating || 4);
        setRatings({
          staffRating: initialReview.staffRating ?? 7,
          facilitiesRating: initialReview.facilitiesRating ?? 7,
          cleanlinessRating: initialReview.cleanlinessRating ?? 7,
          comfortRating: initialReview.comfortRating ?? 7,
          valueForManyRating: initialReview.valueForManyRating ?? 7,
          locationRating: initialReview.locationRating ?? 7,
        });
      } else {
        setComment("");
        setStarRating(0);
        setRatings(defaultRatings);
      }
    }
  }, [open, initialReview]);

  const setRating = (key) => (_event, value) =>
    setRatings((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    onSubmit({ comment: comment.trim(), starRating, ...ratings });
  };

  const canSubmit = comment.trim().length > 0 && starRating > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: reviewDialogStyles.paper } }}
    >
      <DialogTitle sx={reviewDialogStyles.title}>
        <Box>
          <Typography sx={reviewDialogStyles.titleText}>
            {mode === "edit" ? "Edit your review" : "Write a review"}
          </Typography>
          {hotelName ? (
            <Typography sx={reviewDialogStyles.titleSub}>
              {hotelName}
            </Typography>
          ) : null}
        </Box>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={reviewDialogStyles.content}>
        <Box sx={reviewDialogStyles.starSection}>
          <Typography sx={reviewDialogStyles.starLabel}>
            Overall star rating
          </Typography>
          <Rating
            value={starRating}
            onChange={(_event, value) => setStarRating(value || 0)}
            precision={0.5}
            max={5}
            size="large"
            emptyIcon={<MdStar style={{ opacity: 0.3 }} />}
            sx={reviewDialogStyles.rating}
          />
        </Box>

        <TextField
          label="Your comment"
          placeholder="Share your experience at this hotel..."
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          multiline
          minRows={3}
          fullWidth
          sx={reviewDialogStyles.comment}
        />

        <Box sx={reviewDialogStyles.slidersSection}>
          <Typography sx={reviewDialogStyles.slidersTitle}>
            Rate by category (out of 10)
          </Typography>
          {SLIDER_FIELDS.map(({ key, label }) => (
            <Box key={key} sx={reviewDialogStyles.sliderRow}>
              <Box sx={reviewDialogStyles.sliderHeader}>
                <Typography sx={reviewDialogStyles.sliderLabel}>
                  {label}
                </Typography>
                <Typography sx={reviewDialogStyles.sliderValue}>
                  {ratings[key]}
                </Typography>
              </Box>
              <Slider
                value={ratings[key]}
                onChange={setRating(key)}
                min={1}
                max={10}
                step={0.5}
                marks
                valueLabelDisplay="auto"
                color="secondary"
              />
            </Box>
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={reviewDialogStyles.actions}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          sx={reviewDialogStyles.submitBtn}
        >
          {isSubmitting
            ? "Submitting..."
            : mode === "edit"
              ? "Update review"
              : "Submit review"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewDialog;
