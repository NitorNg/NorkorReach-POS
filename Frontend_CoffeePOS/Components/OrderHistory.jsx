import React from 'react'
import Sidebar from './Sidebar'
import { GiHamburgerMenu } from 'react-icons/gi'
import MenuItem from './MenuItem'
import supabase from '../src/supabaseClient'

export default function OrderHistory() {
  const [orderList, setOrderList ] = React.useState([])
  const [sidebarIsShown, setSidebarIsShown] = React.useState(false)

  async function fetchOrderList() {
  const {data: orderItem, error} = await supabase 
  .from("orders")
  .select("*")
  console.log('error: ',error)
  setOrderList(orderItem)}

  React.useEffect(() =>
  {fetchOrderList(), []})
  console.log('orderList:', orderList)
  
 const orders = orderList.map((item) => {
  return (
  <div className="`flex flex-col justify-between w-44 h-76 border border-gray-200 rounded-lg p-3`">
    <div>
      Name: {item.items}
    </div>
  </div>
 )})

  return (
    <div className='flex flex-col'>
      {sidebarIsShown && <Sidebar onClose={ () => setSidebarIsShown(prev => !prev)}/>}
      <div className='flex justify-between content-start items-center w-1/2 h-20 text-2xl'>
        <GiHamburgerMenu onClick={() => setSidebarIsShown(prev => !prev)}/>
        Order History
        {orders}
      </div>
      
    </div>
  )
}



  

