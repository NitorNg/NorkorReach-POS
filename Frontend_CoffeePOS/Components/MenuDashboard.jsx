import React from 'react'
import MenuItem from './MenuItem'
import Cart from './Cart'
import Navbar from './Navbar'

function MenuDashboard() {

  const [cart, setCart] = React.useState([])
  console.log(cart)

  function addToCart (item){
    setCart(prevCart => [...prevCart, item])
  }
  const LiveCart = cart.map((items, index) => <li  key={index}>{items.name} Qty:{items.quantity}$ Price:{items.price}$</li>)
  return (
    <>
      <Navbar/>
      <div className='flex justify-start items-center'>
        <div className="flex justify-evenly content-evenly mt-20 w-330 h-180 flex-wrap">
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>
          <MenuItem 
            name="Single Espresso" 
            quantity="1" price ="1.50" 
            handleClick={addToCart}/>

        </div>
        <div className='flex'>
          dsfa
        </div>
        
      </div>
    </>

  )
}


export default MenuDashboard