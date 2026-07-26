import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Container,
  Typography,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import { MdRateReview, MdWarningAmber } from "react-icons/md";
import {
  getMyReviews,
  updateReview,
  deleteReview,
  selectMyReviews,
  selectReviewError,
  selectReviewMessage,
  selectReviewLoading,
  clearReviewMessage,
} from "@/features/ReviewSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import MyReviewCard from "@/components/features/reviews/MyReviewCard/MyReviewCard";
import ReviewDialog from "@/components/features/reservations/ReviewDialog/ReviewDialog";
import { reviewsPageStyles } from "@/components/pages/Reviews/Reviews.styles";

const Reviews = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const reviews = useSelector(selectMyReviews);
  const error = useSelector(selectReviewError);
  const message = useSelector(selectReviewMessage);
  const isLoading = useSelector(selectReviewLoading("reviews/getMyReviews"));
  const isUpdating = useSelector(selectReviewLoading("reviews/updateReview"));
  const isDeleting = useSelector(selectReviewLoading("reviews/deleteReview"));

  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(getMyReviews());
  }, [dispatch]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) {
      snackbar.success(message);
      setEditTarget(null);
      setDeleteTarget(null);
      dispatch(clearReviewMessage());
      dispatch(getMyReviews());
    }
  }, [message, dispatch, snackbar]);

  const confirmDelete = () => {
    if (deleteTarget) dispatch(deleteReview(deleteTarget._id));
  };

  const handleSubmitEdit = (reviewData) => {
    dispatch(updateReview({ reviewId: editTarget._id, reviewData }));
  };

  return (
    <Container maxWidth="md" sx={reviewsPageStyles.page}>
      <Typography variant="h4" sx={reviewsPageStyles.title}>
        My reviews
      </Typography>

      {isLoading && reviews.length === 0 ? (
        <Box sx={reviewsPageStyles.list}>
          <Skeleton variant="rounded" height={240} sx={{ borderRadius: 3 }} />
          <Skeleton variant="rounded" height={240} sx={{ borderRadius: 3 }} />
        </Box>
      ) : reviews.length === 0 ? (
        <Box sx={reviewsPageStyles.empty}>
          <MdRateReview size={52} />
          <Typography variant="h6" sx={reviewsPageStyles.emptyTitle}>
            No reviews yet
          </Typography>
          <Typography color="text.secondary">
            After a completed stay you can share your experience here.
          </Typography>
        </Box>
      ) : (
        <Box sx={reviewsPageStyles.list}>
          {reviews.map((review) => (
            <MyReviewCard
              key={review._id}
              review={review}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </Box>
      )}

      <ReviewDialog
        open={Boolean(editTarget)}
        mode="edit"
        hotelName={editTarget?.hotel?.name}
        initialReview={editTarget}
        isSubmitting={isUpdating}
        onClose={() => setEditTarget(null)}
        onSubmit={handleSubmitEdit}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={reviewsPageStyles.deleteTitle}>
          <MdWarningAmber size={24} />
          Delete review?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete your review for{" "}
            <strong>{deleteTarget?.hotel?.name}</strong>? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={reviewsPageStyles.deleteActions}>
          <Button color="inherit" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Reviews;
