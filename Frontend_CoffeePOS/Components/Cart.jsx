import React from 'react'

function Cart(props) {
  const cart= []
  return (
    <div className='border border-black p-4 w-100 rounded-md'>
      Current Cart
      {props.content}
    </div>
  )
}

export default Cart