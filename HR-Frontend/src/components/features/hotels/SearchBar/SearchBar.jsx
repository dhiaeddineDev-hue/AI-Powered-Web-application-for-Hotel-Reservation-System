import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  TextField,
  Button,
  Popover,
  Typography,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { TbDirectionsFilled } from "react-icons/tb";
import {
  MdSearch,
  MdPerson,
  MdAdd,
  MdRemove,
  MdMeetingRoom,
} from "react-icons/md";
import { BsFillCalendarRangeFill } from "react-icons/bs";
import { HiMiniUserGroup } from "react-icons/hi2";
import { BiChild } from "react-icons/bi";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import {
  searchHotels,
  setSearchCriteria,
  selectSearchCriteria,
  selectHotelLoading,
} from "@/features/HotelSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { searchBarStyles } from "@/components/features/hotels/SearchBar/SearchBar.styles";

const formatDate = (date) =>
  date
    ? date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";

const toISODate = (date) => {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 10);
};

const SearchBar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const isSearching = useSelector(selectHotelLoading("hotels/searchHotels"));
  const savedCriteria = useSelector(selectSearchCriteria);

  const [text, setText] = useState(savedCriteria?.text || "");
  const [dateAnchor, setDateAnchor] = useState(null);
  const [guestAnchor, setGuestAnchor] = useState(null);
  const [range, setRange] = useState([
    {
      startDate: savedCriteria?.checkIn
        ? new Date(savedCriteria.checkIn)
        : new Date(),
      endDate: savedCriteria?.checkOut
        ? new Date(savedCriteria.checkOut)
        : new Date(),
      key: "selection",
    },
  ]);
  const [stayDates, setStayDates] = useState({
    checkIn: savedCriteria?.checkIn ? new Date(savedCriteria.checkIn) : null,
    checkOut: savedCriteria?.checkOut ? new Date(savedCriteria.checkOut) : null,
  });
  const [adults, setAdults] = useState(savedCriteria?.adults ?? 2);
  const [children, setChildren] = useState(savedCriteria?.children ?? 0);
  const [rooms, setRooms] = useState(savedCriteria?.numberOfRooms ?? 1);

  const handleSelectDates = (item) => {
    const { startDate, endDate } = item.selection;
    setRange([item.selection]);
    if (startDate && endDate && startDate.getTime() !== endDate.getTime()) {
      setStayDates({ checkIn: startDate, checkOut: endDate });
      setDateAnchor(null);
    }
  };

  const counter = (value, setValue, min) => ({
    dec: () => setValue(Math.max(min, value - 1)),
    inc: () => setValue(value + 1),
  });

  const handleSearch = () => {
    if (!text.trim()) {
      snackbar.warning("Please enter a destination, city, or hotel name");
      return;
    }
    if (!stayDates.checkIn || !stayDates.checkOut) {
      snackbar.warning("Please select your check-in and check-out dates");
      return;
    }
    const criteria = {
      text: text.trim(),
      checkIn: stayDates.checkIn.toISOString(),
      checkOut: stayDates.checkOut.toISOString(),
      adults,
      children,
      numberOfRooms: rooms,
    };
    dispatch(setSearchCriteria(criteria));

    const params = {
      text: text.trim(),
      checkInDate: toISODate(stayDates.checkIn),
      checkOutDate: toISODate(stayDates.checkOut),
      adults,
      children,
      numberOfRooms: rooms,
    };
    dispatch(searchHotels(params));
    navigate("/search");
  };

  const guestsSummary = `${adults + children} guest${
    adults + children > 1 ? "s" : ""
  }, ${rooms} room${rooms > 1 ? "s" : ""}`;

  const datesSummary =
    stayDates.checkIn && stayDates.checkOut
      ? `${formatDate(stayDates.checkIn)} — ${formatDate(stayDates.checkOut)}`
      : "Add date";

  return (
    <Paper elevation={0} sx={searchBarStyles.bar}>
      <Box sx={searchBarStyles.field}>
        <TextField
          fullWidth
          placeholder="Where are you going?"
          value={text}
          onChange={(event) => setText(event.target.value)}
          variant="standard"
          slotProps={{
            input: {
              disableUnderline: true,
              startAdornment: (
                <InputAdornment position="start">
                  <TbDirectionsFilled size={24} color="#C9A24B" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      <Box
        sx={searchBarStyles.fieldButton}
        onClick={(event) => setDateAnchor(event.currentTarget)}
      >
        <Box sx={searchBarStyles.fieldIcon}>
          <BsFillCalendarRangeFill size={20} color="#C9A24B" />
        </Box>
        <Box sx={searchBarStyles.fieldText}>
          <Typography sx={searchBarStyles.fieldLabel}>
            Check-in — Check-out
          </Typography>
          <Typography sx={searchBarStyles.fieldValue}>
            {datesSummary}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={searchBarStyles.fieldButton}
        onClick={(event) => setGuestAnchor(event.currentTarget)}
      >
        <Box sx={searchBarStyles.fieldIcon}>
          <HiMiniUserGroup size={22} color="#C9A24B" />
        </Box>
        <Box sx={searchBarStyles.fieldText}>
          <Typography sx={searchBarStyles.fieldLabel}>
            Guests & rooms
          </Typography>
          <Typography sx={searchBarStyles.fieldValue}>
            {guestsSummary}
          </Typography>
        </Box>
      </Box>

      <Button
        variant="contained"
        color="primary"
        onClick={handleSearch}
        disabled={isSearching}
        sx={searchBarStyles.searchBtn}
        startIcon={<MdSearch />}
      >
        {isSearching ? "Searching..." : "Search"}
      </Button>

      <Popover
        open={Boolean(dateAnchor)}
        anchorEl={dateAnchor}
        onClose={() => setDateAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{ paper: { sx: searchBarStyles.popover } }}
        sx={{ "& .rdrDefinedRangesWrapper": { display: "none" } }}
      >
        <DateRangePicker
          onChange={handleSelectDates}
          showSelectionPreview
          moveRangeOnFirstSelection={false}
          months={2}
          ranges={range}
          direction="horizontal"
          minDate={new Date()}
        />
      </Popover>

      <Popover
        open={Boolean(guestAnchor)}
        anchorEl={guestAnchor}
        onClose={() => setGuestAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{ paper: { sx: searchBarStyles.guestPopover } }}
      >
        <CounterRow
          icon={<MdPerson />}
          label={adults !== 1 ? "Adults" : "Adult"}
          value={adults}
          onDec={counter(adults, setAdults, 1).dec}
          onInc={counter(adults, setAdults, 1).inc}
          isDisabled={{ sub: adults === 1, add: adults >= 30 }}
        />
        <CounterRow
          icon={<BiChild />}
          label={children !== 1 ? "Children" : "Child"}
          value={children}
          onDec={counter(children, setChildren, 0).dec}
          onInc={counter(children, setChildren, 0).inc}
          isDisabled={{ sub: children === 0, add: children >= 10 }}
        />
        <CounterRow
          icon={<MdMeetingRoom />}
          label={rooms !== 1 ? "Rooms" : "Room"}
          value={rooms}
          onDec={counter(rooms, setRooms, 1).dec}
          onInc={counter(rooms, setRooms, 1).inc}
          isDisabled={{ sub: rooms === 1, add: rooms >= 30 }}
        />
      </Popover>
    </Paper>
  );
};

const CounterRow = ({ icon, label, value, onDec, onInc, isDisabled }) => (
  <Box sx={searchBarStyles.counterRow}>
    <Box sx={searchBarStyles.counterLabel}>
      {icon}
      <Typography>{label}</Typography>
    </Box>
    <Box sx={searchBarStyles.counterControls}>
      <IconButton
        size="small"
        onClick={onDec}
        sx={searchBarStyles.counterBtn}
        disabled={isDisabled.sub}
      >
        <MdRemove />
      </IconButton>
      <Typography sx={searchBarStyles.counterValue}>{value}</Typography>
      <IconButton
        size="small"
        onClick={onInc}
        sx={searchBarStyles.counterBtn}
        disabled={isDisabled.add}
      >
        <MdAdd />
      </IconButton>
    </Box>
  </Box>
);

export default SearchBar;
