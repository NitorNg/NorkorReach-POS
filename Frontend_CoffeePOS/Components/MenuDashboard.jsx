import React from 'react'
import MenuItem from './MenuItem'

function MenuDashboard() {

  const [cart, setCart] = React.useState([])
  console.log(cart)

  function addToCart (item){
    setCart(prevCart => [...prevCart, item])
  }
  const LiveCart = cart.map((items, index) => <li  key={index}>{items.name} Qty:{items.quantity}$ Price:{items.price}$</li>)
  return (
    <>
      <div>
        <div className="mt-20">
          <MenuItem 
            name="Coffee" 
            quantity="1" price ="1.5" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Matcha" 
            quantity="1" price ="1.5" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Tea" 
            quantity="1" price ="1.5" 
            handleClick={addToCart}/>
          
        </div>
        
        <div>
          <ul>
            {LiveCart}
          </ul>
        </div>
      </div>
    </>
  )
}


export default MenuDashboard