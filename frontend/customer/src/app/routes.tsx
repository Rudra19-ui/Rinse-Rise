import { createBrowserRouter } from "react-router";
import { SplashScreen } from "./components/SplashScreen";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { LoginScreen } from "./components/LoginScreen";
import { RegisterScreen } from "./components/RegisterScreen";
import { ForgotPasswordScreen } from "./components/ForgotPasswordScreen";
import { HomeScreen } from "./components/HomeScreen";
import { BookLaundryScreen } from "./components/BookLaundryScreen";
import { OrderTrackingScreen } from "./components/OrderTrackingScreen";
import { OrderDetailsScreen } from "./components/OrderDetailsScreen";
import { NotificationsScreen } from "./components/NotificationsScreen";
import { WalletScreen } from "./components/WalletScreen";
import { ReferralScreen } from "./components/ReferralScreen";
import { SupportScreen } from "./components/SupportScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { AddressesScreen } from "./components/AddressesScreen";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
export const router = createBrowserRouter([
  { path: "/", element: <SplashScreen /> },
  { path: "/onboarding", element: <OnboardingScreen /> },
  { path: "/login", element: <LoginScreen /> },
  { path: "/register", element: <RegisterScreen /> },
  { path: "/forgot-password", element: <ForgotPasswordScreen /> },
  {
    path: "/app",
    element: <ProtectedRoute><Layout /></ProtectedRoute>,
    children: [
      { index: true, element: <HomeScreen /> },
      { path: "book", element: <BookLaundryScreen /> },
      { path: "tracking/:orderId", element: <OrderTrackingScreen /> },
      { path: "order/:orderId", element: <OrderDetailsScreen /> },
      { path: "notifications", element: <NotificationsScreen /> },
      { path: "wallet", element: <WalletScreen /> },
      { path: "referral", element: <ReferralScreen /> },
      { path: "support", element: <SupportScreen /> },
      { path: "profile", element: <ProfileScreen /> },
      { path: "addresses", element: <AddressesScreen /> },
    ],
  },
]);
