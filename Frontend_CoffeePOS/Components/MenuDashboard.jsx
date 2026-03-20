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

  const [menuList, setMenuList] = React.useState([
    {id:1 ,name: "Coffee", price:1.5, quantity:1},
    {id:2 ,name: "Coffee", price:1.5, quantity:1},
    {id:3 ,name: "Coffee", price:1.5, quantity:1},
    {id:4 ,name: "Coffee", price:1.5, quantity:1},
    {id:5 ,name: "Coffee", price:1.5, quantity:1},
    {id:6 ,name: "Coffee", price:1.5, quantity:1},
    {id:7 ,name: "Coffee", price:1.5, quantity:1},
    {id:8 ,name: "Coffee", price:1.5, quantity:1},
    {id:9 ,name: "Coffee", price:1.5, quantity:1},
    {id:10 ,name: "Coffee", price:1.5, quantity:1},
    {id:11 ,name: "Coffee", price:1.5, quantity:1},
    {id:12 ,name: "Coffee", price:1.5, quantity:1},
    {id:13 ,name: "Coffee", price:1.5, quantity:1},
    
  ])

  const [isShown, setIsShown] = React.useState(false)

  function toggleIsShown () {
    setIsShown(isShown => !isShown)
  }
  function addItem () {
    setIsShown(isShown => !isShown)
  }

  const [e, sete] = React.useState("")
  function handleChange (a) {
    console.log(a)
  }
  return (
    <div>
      <Navbar/>
   
    <div className='flex justify-center items-center fixed inset-0 bg-black/30'>
      <div className='py-70 px-30 bg-white'>
        <div>{e}</div>
        <label>Item Name:

        <input
          className='border border-black'
          name="name"
          onChange={handleChange}

        ></input>

        </label>
        
      <button onClick={addItem}>Save</button>
      </div>
    </div>
    

      <div className='flex h-[calc(100vh-25px)]'>
      
        <div className="flex-1 p-4 overflow-y-auto grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(230px,1fr))] content-start">
          {menuList.map(items => (
            <MenuItem
              key={items.id}
              name={items.name}
              price={items.price}
              quantity={items.quantity}
              handleClick={addToCart}/>
          ))}
        </div>

        <div className='flex'>
          <Cart content={LiveCart}/>
        </div>
      
        <div>
          <button onClick={toggleIsShown}>Add</button>
        </div>
      </div>
    </div>

  )
}


export default MenuDashboard