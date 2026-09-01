import { Children, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrderDashboard from './orderDashboard'
import Layout from '../Components/Layout'
import OrderHistory from '../Components/OrderHistory'
import Inventory from '../Components/Inventory'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

const router = createBrowserRouter([
  {path: "/", element: <Layout/>,
   children: [
    {index: true, element: <OrderDashboard/>},
    {path:"/history", element: <OrderHistory/> },
    {path:"/inventory", element: <Inventory/>}]
    }])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
)
