import React from 'react'
import MenuItem from './MenuItem'
import Cart from './Cart'
import Navbar from './Navbar'

function MenuDashboard() {

  const [item, setItem] = React.useState({name:"", price:""})
  const [cart, setCart] = React.useState([])
  const [isShown, setIsShown] = React.useState(false)
  const [menuList, setMenuList] = React.useState([
    {id:1 ,name: "Coffee", price:1.5, quantity:1},
    {id:2 ,name: "Coffee", price:1.5, quantity:1},
    {id:3 ,name: "Coffee", price:1.5, quantity:1},
    {id:4 ,name: "Coffee", price:1.5, quantity:1},
    {id:5 ,name: "Coffee", price:1.5, quantity:1},
    {id:6 ,name: "Coffee", price:1.5, quantity:1},
    {id:7 ,name: "Coffee", price:1.5, quantity:1},
    {id:8 ,name: "Coffee", price:1.5, quantity:1},
    
    
  ])

  React.useEffect(() => {
    async function grabData() {
      const {data, error} = await supabase
    }
  })  

  console.log(cart)


  function addToCart (item){
    setCart(prevCart => [...prevCart, item])
  }

  const LiveCart = cart.map((items, index) => <li  key={index}>{items.name} Qty:{item.quantity}$ Price:{item.price}$</li>)
  console.log(LiveCart)

  function toggleIsShown () {
    setIsShown(isShown => !isShown)
  }
  
  function handleChange (a) {
    setItem(prev => ({...prev, [a.target.name]: a.target.value}))
    console.log(item)
  }

  function handleSave () {
      setIsShown(isShown => !isShown)
      setMenuList(prev => ([...prev, {id:Date.now, name: item.name, price: item.price, quantity:1}]))
  }

  return (
    <div>
      <Navbar/>
    {isShown &&
    <div className='flex justify-center items-center fixed inset-0 bg-black/30'>
      <div className='py-70 px-30 bg-white'>
        
        <label>Item Name:
        <input
          className='border border-black'
          name="name"
          onChange={handleChange}
        ></input>
        </label>

        <label>Price:
        <input
          className='border border-black'
          name="price"
          onChange={handleChange}
        ></input>
        </label>
        
      <button onClick={handleSave}>Save</button>
      </div>
    </div>
    }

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