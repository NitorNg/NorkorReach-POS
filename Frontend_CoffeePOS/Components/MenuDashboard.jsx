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
  console.log(LiveCart)
  return (
    <>
      <Navbar/>
      <div className='flex h-[calc(100vh-25px)]'>

        <div className="flex-1 p-4 overflow-y-auto grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))] content-start">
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
          <Cart content={LiveCart}/>
        </div>
        
      </div>
    </>

  )
}


export default MenuDashboard