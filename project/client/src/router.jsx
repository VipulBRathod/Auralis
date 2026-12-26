import { createBrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import MusicProfilePage from "./pages/MusicProfilePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "login",
        element: <AuthPage mode="login" />,
      },
      {
        path: "register",
        element: <AuthPage mode="register" />,
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "music-profile",
        element: (
          <ProtectedRoute>
            <MusicProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <main className="p-8">Page not found.</main>,
      },
    ],
  },
]);
