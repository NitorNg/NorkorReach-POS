import React from 'react'
import { IoCartSharp } from "react-icons/io5";

function Cart(props) {
  return (
    <div className='border border-black p-4 w-100 rounded-md'>
      <IoCartSharp />
      Current Cart
      {props.content}

      Total: {props.sum}$

      {props.orderSuccess ? "" :
    <div>
      <button classname="border-solid border-2" onClick={props.handleConfirm}>Confirm</button>
      <button classname="border-solid border-2" onClick={props.handleClear}>Clear</button>
    </div>
      }

      {props.orderSuccess ? <div>Order Successful!</div> : ""}
    </div>
  )
}

export default Cart