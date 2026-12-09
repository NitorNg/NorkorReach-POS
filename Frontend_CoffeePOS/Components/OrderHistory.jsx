import React from "react";
import Sidebar from "./Sidebar";
import { GiHamburgerMenu } from "react-icons/gi";
import useOrderHistory from "../src/hooks/useOrderHistory"
import Datepicker from "react-tailwindcss-datepicker";


export default function OrderHistory() {
  const [isOpen, setIsOpen] = React.useState(false)
  const {range, setRange, orderList, formatDate, filterDate, setFilterDate} = useOrderHistory()
  /*
  OrderDisplay Cards
  */
  const orderDisplay = orderList.map((order, index) => {
    return (
      <div
        key={order.order_id}
        className="border border-gray-400 rounded-md max-w-6xl h-auto p-4"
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
                  <div>{item.price.toLocaleString()}៛</div> 
                </div>
                {item.sugar != null && <div className='border-l text-gray-500 flex justify-center w-35 ml-2'>Sugar {item.sugar}%</div>}
            </div>
          );
        })}
        </div>

        <div>
          Total<br></br> {order.total.toLocaleString()}៛
        </div>
      </div>
    );
  });

  console.log(range)
  return (

    <div className="flex flex-col items-around w-auto h-screen m-5 gap-2">
        
        <Sidebar onClose={() => setIsOpen(prev => !prev)} isOpen={isOpen} />
        <div className="flex justify-between items-center justify-between w-full h-10 text-xl text-gray-800 py-[2.5rem]">

          <div className="flex items-center gap-4 ">
            <div><GiHamburgerMenu onClick={() => setIsOpen((prev) => !prev)} size={20} /></div>
            <span className="font-bold text-[1.75rem] ">History</span>
          </div>

          <div className=" w-50 h-12">
            <div className="w-72 m-5">
              <Datepicker
                placeholder="Today"
                value={range}
                onChange={(newValue) => setRange(newValue)}
                displayFormat="DD/MM/YYYY"
                useRange={false}
              />
            </div>
        </div>

        </div>

        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(400px,1fr))] gap-5 w-full ">{orderDisplay}</div>
      </div>

  )}
