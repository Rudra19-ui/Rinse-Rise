import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchProfile } from "../store/slices/authSlice";
import { LoadingBubble } from "./components/LoadingBubble";

function AppContent() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (localStorage.getItem("access_token")) {
      dispatch(fetchProfile());
    }
  }, [dispatch]);

  if (loading && localStorage.getItem("access_token")) {
    return <LoadingBubble fullScreen message="Loading Rinse & Rise..." />;
  }

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
    </>
  );
}

export default function App() {
  return <AppContent />;
}
