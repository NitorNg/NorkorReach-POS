import React from "react";
import Sidebar from "./Sidebar";
import { GiHamburgerMenu } from "react-icons/gi";
import useOrderHistory from "../src/hooks/useOrderHistory"
import Datepicker from "react-tailwindcss-datepicker";
import { HiOutlineRefresh } from "react-icons/hi";


export default function OrderHistory() {
  const [isOpen, setIsOpen] = React.useState(false)
  const {range, setRange, orderList, formatDate, filterDate, setFilterDate, isRefetch, refetch} = useOrderHistory()
  /*
  OrderDisplay Cards
  */
  const orderDisplay = orderList.map((order, index) => {
    return (
      <div
        key={order.order_id}
        className="border-[1px] border-[#E8E0D7] rounded-xl max-w-6xl h-auto p-4 bg-white text-[#2B2119] px-6">
          
        {/* First Part */}
        <div className="border-b border-[#E8E0D7] ">
          <div className="font-semibold text-lg ">Order #{index}</div>
          <div className="text-[#8B7B6E] font-[1.5rem]">{formatDate(order.created_at)}</div>
        </div>
        
        {/* Second Part */}
        <div className='flex flex-col border-b border-gray-500 h-35 overflow-y-auto pt-2'>
        {order.order_items.map((item, index) => {
          return (
            <div key={index}>
                <div className="flex justify-between"> 
                  <div className="flex justify-between gap-3">
                    <div className="font-light text-[#8B7B6E]">{item.quantity}x</div>
                    <div className="font-[500]  ">{item.name}</div> 
                  </div>
                  
                    <div>{item.price.toLocaleString()}៛</div> 
                </div>
                {item.sugar != null && 
                <div className='border-l text-[#8B7B6E] flex justify-center w-35 ml-2'>Sugar {item.sugar}%</div>}
            </div>
          );
        })}
        </div>

        {/* Total / Bottom */}
        <div className="flex justify-between mt-4">
          Total <span className="font-semibold text-xl text-[#2B2119] ">{order.total.toLocaleString()}៛</span>
        </div>
      </div>
    );
  });

  console.log(range)
  return (

    <div className="flex flex-col items-around w-full h-screen py-[2rem] gap-2 px-[2rem] bg-[#F8F5F1] text-[#2B2119]">
        
        <Sidebar onClose={() => setIsOpen(prev => !prev)} isOpen={isOpen}/>
        <div className="flex justify-between items-center justify-between w-full h-10 text-xl text-gray-800 py-[2.5rem]">

          <div className="flex items-center gap-4 ">

            <div><GiHamburgerMenu onClick={() => setIsOpen((prev) => !prev)} size={20} /></div>
            <span className="font-bold text-[1.75rem] ">History</span>
            
          </div>
          
            {/* Div containing refresh and date picker and column*/}
            <div className="flex w-62 m-5 flex gap-3">
              <div className="flex items-center justify-between rounded-md bg-white shadow-sm p-2 gap-1">
                <HiOutlineRefresh className={`${isRefetch && "animate-spin"} font-light `}/>
                <button className="text-sm " onClick={refetch}>Refresh </button>
              </div>

              <Datepicker
              classNames="full "
                placeholder="Today"
                value={range}
                onChange={(newValue) => setRange(newValue)}
                displayFormat="DD/MM/YYYY"
                useRange={false}
                readOnly
              />
          </div>

        </div>

        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(380px,1fr))] gap-5 w-full bg-[#F8F5F1] text-[#2B2119]">
          {orderDisplay}
        </div>
      </div>

  )}
