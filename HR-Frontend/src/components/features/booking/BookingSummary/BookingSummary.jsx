import { Box, Typography, Divider } from "@mui/material";
import {
  MdMeetingRoom,
  MdCalendarMonth,
  MdPerson,
  MdNightsStay,
} from "react-icons/md";
import { BiChild } from "react-icons/bi";
import { formatDate } from "@/utils/bookingCalc";
import { bookingSummaryStyles } from "@/components/features/booking/BookingSummary/BookingSummary.styles";

const Row = ({ icon, label, value }) => (
  <Box sx={bookingSummaryStyles.row}>
    <Box sx={bookingSummaryStyles.rowLabel}>
      {icon}
      <Typography sx={bookingSummaryStyles.labelText}>{label}</Typography>
    </Box>
    <Typography sx={bookingSummaryStyles.valueText}>{value}</Typography>
  </Box>
);

const BookingSummary = ({
  hotelName,
  roomTypeName,
  criteria,
  nights,
  pricePerNight,
  total,
}) => {
  return (
    <Box sx={bookingSummaryStyles.card}>
      <Typography sx={bookingSummaryStyles.title}>Booking summary</Typography>
      {hotelName ? (
        <Typography sx={bookingSummaryStyles.hotelName}>{hotelName}</Typography>
      ) : null}
      {roomTypeName ? (
        <Typography sx={bookingSummaryStyles.roomName}>
          {roomTypeName}
        </Typography>
      ) : null}

      <Divider sx={bookingSummaryStyles.divider} />

      <Row
        icon={<MdCalendarMonth size={18} />}
        label="Check-in"
        value={formatDate(criteria?.checkIn)}
      />
      <Row
        icon={<MdCalendarMonth size={18} />}
        label="Check-out"
        value={formatDate(criteria?.checkOut)}
      />
      <Row icon={<MdNightsStay size={18} />} label="Nights" value={nights} />
      <Row
        icon={<MdMeetingRoom size={18} />}
        label="Rooms"
        value={criteria?.numberOfRooms || 1}
      />
      <Row
        icon={<MdPerson size={18} />}
        label="Adults"
        value={criteria?.adults || 0}
      />
      {criteria?.children ? (
        <Row
          icon={<BiChild size={18} />}
          label="Children"
          value={criteria.children}
        />
      ) : null}

      <Divider sx={bookingSummaryStyles.divider} />

      <Box sx={bookingSummaryStyles.priceRow}>
        <Typography sx={bookingSummaryStyles.priceLabel}>
          ${pricePerNight} × {nights} night{nights !== 1 ? "s" : ""}
          {criteria?.numberOfRooms > 1
            ? ` × ${criteria.numberOfRooms} rooms`
            : ""}
        </Typography>
      </Box>

      <Box sx={bookingSummaryStyles.totalRow}>
        <Typography sx={bookingSummaryStyles.totalLabel}>Total</Typography>
        <Typography sx={bookingSummaryStyles.totalValue}>${total}</Typography>
      </Box>
    </Box>
  );
};

export default BookingSummary;
