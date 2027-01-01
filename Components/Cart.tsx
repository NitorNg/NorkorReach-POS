import React from 'react'
import { AiOutlineMinus } from "react-icons/ai";
import { AiOutlinePlus } from "react-icons/ai";
import { GoTrash } from "react-icons/go";
import { HiOutlineClipboardList } from "react-icons/hi";
import type { SweetenerType } from "../src/types";
import { parseOrderItemDisplay } from "../src/utils/orderItemFormat";

interface CartItem {
  name: string;
  id: string;
  quantity: number;
  price: number;
  sugar: number;
  extraShots?: number;
  sweetener?: SweetenerType;
}

interface CartProps {
  cart: CartItem[];
  onAdd: (items: CartItem) => void;
  onRemove: (items: CartItem) => void;
  onOpenOrders: () => void;
  activeOrderCount: number;
  handleClear: () => void;
  sum: number;
  orderSuccess: boolean;
  isLoading: boolean;
  orderError: boolean;
  handleConfirm: () => void;}

function Cart(props: CartProps) {

  const LiveCart = props.cart.map((items) => {
    const { displayName, shotLabel, sweetnessLabel } = parseOrderItemDisplay(items)
    const detail = [shotLabel, sweetnessLabel].filter(Boolean).join(" · ")
    return (
    <div key={`${items.id}-${items.sugar}-${items.sweetener ?? "Regular"}-${items.extraShots ?? 0}`} className='p-4 border-b  border-gray-200'>
      <div className='flex justify-between'>
        <div className='pb-5 flex flex-col'>
          <div>{displayName}</div>
          {detail && <div className='border-l text-gray-500 pl-2.5 ml-2 text-xs'>{detail}</div>}
        </div>
        <div>
          {items.price.toLocaleString()}៛
        </div>
      </div>

        <div className='flex justify-around content-center text-gray-400 border w-20 rounded-2xl h-7'>
          <button className='text-sm'onClick={() =>props.onAdd(items)}><AiOutlinePlus /></button>
          <div className='text-gray-500'>{items.quantity}</div>
          <button className='text-md' onClick={ () => props.onRemove(items)}><AiOutlineMinus /></button>
        </div>
        

    </div>
  )})

  return (
    <div className='border border-gray-200 p-2 w-[360px] bg-white h-screen overflow-hidden'>

      {/* Top */}
      <div className='py-7 flex justify-between items-center pr-5'>
        <div className="flex items-center gap-2.5 pl-4">
          <h1 className="font-[500] text-[1.375rem] text-[#2B2119]">Current Order</h1>
          <button
            type="button"
            onClick={props.onOpenOrders}
            title="Active Orders"
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-[#FAF7F3] border border-[#E5DBD0] text-[#2B2119] hover:border-[#6B4A35] active:scale-95 transition cursor-pointer"
          >
            <HiOutlineClipboardList size={16} className="text-[#6B4A35]" />
            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#B4532A] text-white font-bold text-xs flex items-center justify-center tabular-nums">
              {props.activeOrderCount ?? 0}
            </span>
          </button>
        </div>
        <button className="text-red-700 text-xl cursor-pointer" onClick={props.handleClear}><GoTrash /></button>
      </div>

      {/* Middle */}
      <div className='h-3/4 overflow-y-auto'>
        {LiveCart}
      </div>

      {/* Bottom */}
      <div className='flex flex-col  items-start w-full h-20 mr-auto gap-1'>
        <div className='flex justify-between w-[80%]'>
          <span className='pl-4 text-xl text-gray-800 flex font-light'>Total </span>
          <span className='pl-4 font-[500] text-[1.75rem] text-[#2B2119] flex '>{props.sum.toLocaleString()}៛</span>
        </div>

        {props.orderSuccess ? "" :
        <div className="space-x-2 flex self-center">
          <button className={` rounded-lg w-[18.94rem] h-[3.38rem] bg-[#6B4A35] text-white ${props.cart.length <= 0 ? "opacity-[90%] disabled" : ""}`} onClick={props.handleConfirm}>Confirm</button>
          {props.isLoading && <div className='w-5 h-5 border-2 border-gray-200 rounded-full border-t-black animate-spin ease-in-out'> </div> } 
          {props.orderError && <span className='text-red'> No Items</span> } 
          
        </div>}

        {props.orderSuccess && <span className='self-center pr-8'>Order Successful!</span>}
      </div>

      
    </div>

    
  )
}

export default Cart