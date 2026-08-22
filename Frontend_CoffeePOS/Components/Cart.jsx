import React from 'react'
import { MdDelete } from "react-icons/md";
import { AiFillPlusCircle } from "react-icons/ai";
import { TiDelete } from "react-icons/ti";



function Cart(props) {

  const LiveCart = props.cart.map((items) => (
    <div key={items.id} className='content-start p-4 border-b border-gray-200'>
      <ol>
        {items.name} Qty:{items.quantity} Price:{items.price}$
        <br></br>
        <button className='text-2xl' onClick={() =>props.onAdd(items.id)}><AiFillPlusCircle/></button>
        <button className='text-4xl' onClick={ () => props.onRemove(items.id)}><TiDelete/></button>
      </ol>
    </div>
  ))

  return (
    <div className='border border-gray-200 p-2 w-100 bg-[#FCF9F8] h-screen overflow-hidden'>

      <div className='border-b py-7 flex justify-between pr-5'>
        <h1 className="pl-4 text-2xl">Order #0000</h1>
        <button className="text-red-500 text-xl" onClick={props.handleClear}><MdDelete /></button>
      </div>

      <div className='border-b h-100 overflow-y-auto'>
        {LiveCart}
      </div>

      <div>
        <p className='pl-4'>Subtotal:{props.sum}$</p>

        {props.orderSuccess ? "" :
        <div className="space-x-2">
          <button className="" onClick={props.handleConfirm}>Confirm</button>
        </div>
        }
      </div>

      {props.orderSuccess ? <div>Order Successful!</div> : ""}
    </div>

    
  )
}

export default Cart