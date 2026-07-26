import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchMe } from "@/features/AuthSlice";

import PageWrapper from "@/components/common/PageWrapper/PageWrapper";
import Layout from "@/components/layout/Layout/Layout";
import OwnerLayout from "@/components/layout/owner/OwnerLayout/OwnerLayout";
import RoleRedirect from "@/components/layout/RoleRedirect/RoleRedirect";

import OwnerHotel from "@/components/pages/owner/OwnerHotel/OwnerHotel";
import OwnerReservations from "@/components/pages/owner/OwnerReservations/OwnerReservations";
import OwnerAccount from "@/components/pages/owner/OwnerAccount/OwnerAccount";
import OwnerHome from "@/components/pages/owner/OwnerHome/OwnerHome";

import AdminLayout from "@/components/layout/admin/AdminLayout/AdminLayout";
import AdminUsers from "@/components/pages/admin/AdminUsers/AdminUsers";
import AdminHotels from "@/components/pages/admin/AdminHotels/AdminHotels";
import AdminHotelDetails from "@/components/pages/admin/AdminHotelDetails/AdminHotelDetails";
import AdminReservations from "@/components/pages/admin/AdminReservations/AdminReservations";
import AdminAiModel from "@/components/pages/admin/AdminAiModel/AdminAiModel";
import AdminAccount from "@/components/pages/admin/AdminAccount/AdminAccount";
import AdminHome from "@/components/pages/admin/AdminHome/AdminHome";

import ProtectedRoute from "@/components/layout/ProtectedRoute/ProtectedRoute";
import Login from "@/components/pages/Login/Login";
import SignUp from "@/components/pages/SignUp/SignUp";

import Home from "@/components/pages/Home/Home";
import SearchResults from "@/components/pages/SearchResults/SearchResults";
import HotelDetails from "@/components/pages/HotelDetails/HotelDetails";
import Booking from "@/components/pages/Booking/Booking";
import Reservations from "@/components/pages/Reservations/Reservations";
import MyAccount from "@/components/pages/MyAccount/MyAccount";
import Reviews from "@/components/pages/Reviews/Reviews";
import Favorites from "@/components/pages/Favorites/Favorites";

import ForgotPassword from "@/components/pages/ForgotPassword/ForgotPassword";
import ResetPassword from "@/components/pages/ResetPassword/ResetPassword";
import NotFound from "@/components/pages/NotFound/NotFound";

const APP_NAME = "Hotelify";
const t = (title) => `${title} · ${APP_NAME}`;

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PageWrapper title={t("Login")}>
            <Login />
          </PageWrapper>
        }
      />
      <Route
        path="/signup"
        element={
          <PageWrapper title={t("Sign Up")}>
            <SignUp />
          </PageWrapper>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PageWrapper title={t("Forgot Password")}>
            <ForgotPassword />
          </PageWrapper>
        }
      />
      <Route
        path="/resetPassword/:resetToken"
        element={
          <PageWrapper title={t("Reset Password")}>
            <ResetPassword />
          </PageWrapper>
        }
      />

      <Route
        element={
          <RoleRedirect blockRoles={["owner", "admin"]}>
            <Layout />
          </RoleRedirect>
        }
      >
        <Route
          path="/"
          element={
            <PageWrapper title={t("Home")}>
              <Home />
            </PageWrapper>
          }
        />
        <Route
          path="/hotels/:hotelId"
          element={
            <PageWrapper title={t("Hotel Details")}>
              <HotelDetails />
            </PageWrapper>
          }
        />
        <Route
          path="/search"
          element={
            <PageWrapper title={t("Search Results")}>
              <SearchResults />
            </PageWrapper>
          }
        />
        <Route
          path="/booking/:hotelId/:roomTypeId"
          element={
            <ProtectedRoute allowedRoles={["guest"]}>
              <PageWrapper title={t("Booking")}>
                <Booking />
              </PageWrapper>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reservations"
          element={
            <ProtectedRoute allowedRoles={["guest"]}>
              <PageWrapper title={t("My Reservations")}>
                <Reservations />
              </PageWrapper>
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute allowedRoles={["guest"]}>
              <PageWrapper title={t("Favorites")}>
                <Favorites />
              </PageWrapper>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reviews"
          element={
            <ProtectedRoute allowedRoles={["guest"]}>
              <PageWrapper title={t("My Reviews")}>
                <Reviews />
              </PageWrapper>
            </ProtectedRoute>
          }
        />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <PageWrapper title={t("My Account")}>
                <MyAccount />
              </PageWrapper>
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="/owner"
        element={
          <ProtectedRoute allowedRoles={["owner"]}>
            <OwnerLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <PageWrapper title={t("Owner Dashboard")}>
              <OwnerHome />
            </PageWrapper>
          }
        />
        <Route
          path="hotel"
          element={
            <PageWrapper title={t("My Hotel")}>
              <OwnerHotel />
            </PageWrapper>
          }
        />
        <Route
          path="reservations"
          element={
            <PageWrapper title={t("Reservations")}>
              <OwnerReservations />
            </PageWrapper>
          }
        />
        <Route
          path="account"
          element={
            <PageWrapper title={t("My Account")}>
              <OwnerAccount />
            </PageWrapper>
          }
        />
        <Route
          path="*"
          element={
            <PageWrapper title={t("Page Not Found")}>
              <NotFound />
            </PageWrapper>
          }
        />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <PageWrapper title={t("Admin Dashboard")}>
              <AdminHome />
            </PageWrapper>
          }
        />
        <Route
          path="users"
          element={
            <PageWrapper title={t("Users")}>
              <AdminUsers />
            </PageWrapper>
          }
        />
        <Route
          path="hotels"
          element={
            <PageWrapper title={t("Hotels")}>
              <AdminHotels />
            </PageWrapper>
          }
        />
        <Route
          path="hotels/:hotelId"
          element={
            <PageWrapper title={t("Hotel Details")}>
              <AdminHotelDetails />
            </PageWrapper>
          }
        />
        <Route
          path="reservations"
          element={
            <PageWrapper title={t("Reservations")}>
              <AdminReservations />
            </PageWrapper>
          }
        />
        <Route
          path="ai-models"
          element={
            <PageWrapper title={t("AI Models")}>
              <AdminAiModel />
            </PageWrapper>
          }
        />
        <Route
          path="account"
          element={
            <PageWrapper title={t("My Account")}>
              <AdminAccount />
            </PageWrapper>
          }
        />
        <Route
          path="*"
          element={
            <PageWrapper title={t("Page Not Found")}>
              <NotFound />
            </PageWrapper>
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <PageWrapper title={t("Page Not Found")}>
            <NotFound />
          </PageWrapper>
        }
      />
    </Routes>
  );
};

export default App;
