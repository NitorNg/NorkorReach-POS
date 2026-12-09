import React from 'react'
import { AiOutlineMinus } from "react-icons/ai";
import { AiOutlinePlus } from "react-icons/ai";
import { GoTrash } from "react-icons/go";

function Cart(props) {

  const LiveCart = props.cart.map((items) => (
    <div key={items.id} className='p-4 border-b  border-gray-200'>
      <div className='flex justify-between'>
        <div className='pb-5 flex flex-col'>
          <div>{items.name}</div>
          {items.sugar > -1 && <div className='border-l text-gray-500 flex justify-center w-35 ml-2'>Sugar {items.sugar}%</div>}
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
  ))

  return (
    <div className='border border-gray-200 p-2 w-[360px] bg-white h-screen overflow-hidden'>

      {/* Top */}
      <div className='py-7 flex justify-between pr-5'>
        <h1 className="pl-4 font-[500] text-[1.375rem] text-[#2B2119]">Order #000</h1>
        <button className="text-red-700 text-xl" onClick={props.handleClear}><GoTrash /></button>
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
          <button className=" rounded-lg w-[18.94rem] h-[3.38rem] bg-[#6B4A35] text-white " onClick={props.handleConfirm}>Confirm</button>
          {props.isLoading && <div className='w-5 h-5 border-2 border-gray-200 rounded-full border-t-black animate-spin ease-in-out'> </div> } 
          {props.orderError && <span className='text-red'> No Items</span> } 
          
        </div>}

        {props.orderSuccess && <span className='self-center pr-8'>Order Successful!</span>}
      </div>

      
    </div>

    
  )
}

export default Cart