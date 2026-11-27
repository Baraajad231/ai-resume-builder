import "./App.css";
import { createBrowserRouter, RouterProvider } from "react-router";

import { Layout } from "./components/layout";
import { HomePage, DashboardPage, LoginPage, SignupPage } from "./pages";
import { AuthProvider } from "./context/AuthContext";
import { ResumeProvider } from "./context/ResumeContext";
import { ProfilePage } from "./pages/ProfilePage";
import { ResumeDetailsPage } from "./pages/ResumeDetailsPage";
import { PublicResumePage } from "./pages/PublicResumePage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { GuestRoute } from "./components/GuestRoute";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          index: true,
          element: <HomePage />,
        },
        {
          path: "login",
          element: (
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          ),
        },
        {
          path: "signup",
          element: (
            <GuestRoute>
              <SignupPage />
            </GuestRoute>
          ),
        },
        {
          path: "my-resumes",
          element: (
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "my-resumes/:id",
          element: (
            <ProtectedRoute>
              <ResumeDetailsPage />
            </ProtectedRoute>
          ),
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
          path: "shared/:token",
          element: <PublicResumePage />,
        },
      ],
    },
  ]);

  return (
    <AuthProvider>
      <ResumeProvider>
        <RouterProvider router={router} />
      </ResumeProvider>
    </AuthProvider>
  );
}

export default App;
