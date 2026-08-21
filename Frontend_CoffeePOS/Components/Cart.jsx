import React from 'react'
import { IoCartSharp } from "react-icons/io5";

function Cart(props) {

  const LiveCart = props.cart.map((items) => (
    <ol key={items.id}>
      {items.name} Qty:{items.quantity} Price:{items.price}$
    </ol>
    
  ))

  return (
    <div className='border border-black p-2 w-100 bg-[#FCF9F8]'>
      <IoCartSharp />
      <p className="pl-4">Current Cart</p>
      {LiveCart}

      <p className='pl-4'>Total: {props.sum}$</p>

      {props.orderSuccess ? "" :
    <div className="space-x-2">
      <button className="border-solid border-2" onClick={props.handleConfirm}>Confirm</button>
      <button className="border-solid border-2" onClick={props.handleClear}>Clear</button>
    </div>
      }

      {props.orderSuccess ? <div>Order Successful!</div> : ""}
    </div>

    
  )
}

export default Cart