import React from "react";
import Sidebar from "./Sidebar";
import { GiHamburgerMenu } from "react-icons/gi";
import useOrderHistory from "../src/hooks/useOrderHistory";

export default function OrderHistory() {
  
  const {orderList, formatDate,} = useOrderHistory()
  const [sidebarIsShown, setSidebarIsShown] = React.useState(false);
  
  /*
  OrderDisplay Cards
  */
  const orderDisplay = orderList.map((order, index) => {
    return (
      <div
        key={order.order_id}
        className="border border-gray-400 rounded-md w-100 h-auto p-4"
      >
        <div className="border-b">
          Order #{index} <br></br>
          {formatDate(order.created_at)}
        </div>
        
        <div className='flex flex-col border-b border-gray-500 h-35 overflow-y-auto pt-2'>
        {order.order_items.map((item, index) => {
          return (
            <div key={index}>
                <div className="flex justify-between"> 
                  <div>{item.quantity}x {item.name}</div> 
                  <div>${item.price}</div> 
                </div>
                {item.sugar != null && <div className='border-l text-gray-500 flex justify-center w-35 ml-2'>Sugar {item.sugar}%</div>}
            </div>
          );
        })}
        </div>

        <div>
          Total<br></br> ${order.total}
        </div>
      </div>
    );
  });

  return (
    <div className="flex flex-col items-around w-auto h-screen ">
      {sidebarIsShown && (
        <Sidebar onClose={() => setSidebarIsShown((prev) => !prev)} />
      )}
      <div className="flex items-center content-start justify-between w-1/2 h-20 text-2xl">
        <GiHamburgerMenu onClick={() => setSidebarIsShown((prev) => !prev)} />
        Order History
      </div>
      <div className="grid grid-cols-3 gap-5 w-auto">{orderDisplay}</div>
    </div>
  );
}
