import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import "./index.css";
import OrderDashboard from "./OrderDashboard";
import AuthProvider from "./components/AuthProvider";
import Inventory from "./components/Inventory";
import Layout from "./components/Layout";
import Login from "./components/Login";
import OrderHistory from "./components/OrderHistory";
import OwnerDashboard from "./components/OwnerDashboard";
import OwnerRoute from "./components/OwnerRoute";
import ProtectedRoute from "./components/ProtectedRoute";

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <Layout />,
        children: [
          { index: true, element: <OrderDashboard /> },
          { path: "/history", element: <OrderHistory /> },
          { path: "/inventory", element: <Inventory /> },
          {
            element: <OwnerRoute />,
            children: [{ path: "/dashboard", element: <OwnerDashboard /> }],
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
