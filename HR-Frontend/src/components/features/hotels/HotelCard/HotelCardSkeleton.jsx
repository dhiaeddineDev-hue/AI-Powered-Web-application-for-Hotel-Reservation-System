import { Card, CardContent, Box, Skeleton } from "@mui/material";
import { hotelCardStyles } from "@/components/features/hotels/HotelCard/HotelCard.styles";

const HotelCardSkeleton = () => {
  return (
    <Card sx={{ ...hotelCardStyles.card, cursor: "default" }}>
      <Skeleton variant="rectangular" height={190} />
      <CardContent sx={hotelCardStyles.content}>
        <Skeleton variant="text" width="80%" height={28} />
        <Skeleton variant="text" width="60%" height={20} />
        <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
          <Skeleton variant="rounded" width={38} height={32} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="50%" />
            <Skeleton variant="text" width="35%" />
          </Box>
        </Box>
        <Skeleton variant="text" width="40%" height={28} sx={{ mt: 1.5 }} />
      </CardContent>
    </Card>
  );
};

export default HotelCardSkeleton;
