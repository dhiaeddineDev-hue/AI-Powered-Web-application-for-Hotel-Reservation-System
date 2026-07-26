import { configureStore } from "@reduxjs/toolkit";
import AuthReducer from "@/features/AuthSlice";
import HotelReducer from "@/features/HotelSlice";
import RoomTypeReducer from "@/features/RoomTypeSlice";
import ReservationReducer from "@/features/ReservationSlice";
import PaymentReducer from "@/features/PaymentSlice";
import ReviewReducer from "@/features/ReviewSlice";
import PricePredictionReducer from "@/features/PricePredictionSlice";
import FacilityReducer from "@/features/FacilitySlice";
import GuestReducer from "@/features/GuestSlice";
import OwnerReducer from "@/features/OwnerSlice";
import AdminReducer from "@/features/AdminSlice";
import FavoriteReducer from "@/features/FavoriteSlice";
import AnalyticsReducer from "@/features/AnalyticsSlice";
export const store = configureStore({
  reducer: {
    auth: AuthReducer,
    hotels: HotelReducer,
    roomTypes: RoomTypeReducer,
    reservations: ReservationReducer,
    payments: PaymentReducer,
    reviews: ReviewReducer,
    pricePredictions: PricePredictionReducer,
    facilities: FacilityReducer,
    guests: GuestReducer,
    owners: OwnerReducer,
    admin: AdminReducer,
    favorites: FavoriteReducer,
    analytics: AnalyticsReducer,
  },
});
