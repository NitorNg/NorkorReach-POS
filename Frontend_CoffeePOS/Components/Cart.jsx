import React from 'react'
import { MdDelete } from "react-icons/md";
import { AiOutlineMinus } from "react-icons/ai";
import { AiOutlinePlus } from "react-icons/ai";
import { RxCross2 } from "react-icons/rx";

function Cart(props) {


  const LiveCart = props.cart.map((items) => (
    <div key={items.id} className='p-4 border-b border-gray-200'>
      <div className='flex justify-between'>
        <div className='pb-5 flex flex-col'>
          <div>{items.name}</div>
          {items.sugar > -1 && <div className='border-l text-gray-500 flex justify-center w-35 ml-2'>Sugar {items.sugar}%</div>}
        </div>
        <div>
          {items.price}៛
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
    <div className='border border-gray-200 p-2 w-100 bg-[#FCF9F8] h-screen overflow-hidden'>

      <div className='border-b py-7 flex justify-between pr-5'>
        <h1 className="pl-4 text-2xl">Order #000</h1>
        <button className="text-red-500 text-xl" onClick={props.handleClear}><MdDelete /></button>
      </div>

      <div className='border-b h-3/4 overflow-y-auto'>
        {LiveCart}
      </div>

      <div className='flex justify-between items-center w-80 h-20 mr-auto'>
        <div className='pl-4 text-2xl text-gray-800'>Total {props.sum}៛</div>

        {props.orderSuccess ? "" :
        <div className="space-x-2 flex items-center">
          <button className="border border-gray-500 rounded-lg w-20 h-10" onClick={props.handleConfirm}>Confirm</button>
          {props.isLoading && <div className='w-5 h-5 border-2 border-gray-200 rounded-full border-t-black animate-spin ease-in-out'> </div> } 
        </div>}

      </div>

      {props.orderSuccess ? <div>Order Successful!</div> : ""}
    </div>

    
  )
}

export default Cart