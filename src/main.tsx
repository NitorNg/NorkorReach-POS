import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrderDashboard from './OrderDashboard'
import Layout from '../Components/Layout'
import OrderHistory from '../Components/OrderHistory'
import Inventory from '../Components/Inventory'
import AuthProvider from '../Components/AuthProvider'
import ProtectedRoute from '../Components/ProtectedRoute'
import Login from '../Components/Login'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'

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
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
