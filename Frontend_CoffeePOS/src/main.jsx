import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrderDashboard from './orderDashboard'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import OrderHistory from '../Components/OrderHistory'
import Inventory from '../Components/Inventory'

const router = createBrowserRouter([
  {path: "/order", element: <OrderDashboard/>},
  {path: "/history", element: <OrderHistory/>},
  {path: "/inventory", element: <Inventory/>}
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
)
