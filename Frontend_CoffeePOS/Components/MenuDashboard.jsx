import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import supabase from "../src/supabaseClient";
import { RxExit } from "react-icons/rx";

function MenuDashboard() {

// USE STATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee")
  const [item, setItem] = React.useState({ name: "", price: ""});
  const [cart, setCart] = React.useState([]);
  const [modalIsShown, setModalIsShown] = React.useState(false);
  const [menuList, setMenuList] = React.useState([]);
  const [rerunGetData, setRerunGetData] = React.useState(false)
  const [orderSuccess, setOrderSuccess] = React.useState(false)

// GET "PRODUCTS"

    React.useEffect(() => {
      if (orderSuccess) {
        const timer = setTimeout(() => {setOrderSuccess(orderSuccess => !orderSuccess)}, 3000)

        return () => clearTimeout(timer)
      }
    }, [orderSuccess])
    React.useEffect(() => {
      async function getData () {
        const {data, error} = await supabase
        .from('products')
        .select('*')
        console.log(error)
        setMenuList(data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1, category_id:data.category_id})))

      }
      getData()
    }, [rerunGetData])
  console.log("cart:", cart);
  console.log("Menu List:", menuList)
//BUTTON FUNCTIONS
  function addToCart(item) {
    if (cart.find((cartItem) => cartItem.id == item.id)) {
    setCart((prevCart) => prevCart.map((cartItem) => cartItem.id == item.id ? {...cartItem, quantity: cartItem.quantity + 1} : cartItem  ))
  } else {
    setCart((prevCart) => [...prevCart, item])
  }
}

  function toggleModalIsShown() {
    setModalIsShown((ModalisShown) => !ModalisShown);
  }

  function handleChange(a) {
    setItem((prev) => ({ ...prev, [a.target.name]: a.target.value, quantity: 1}));
  }

  function handleClear () {
    setCart([])
  }
  console.log(item);
// ASYNC BUTTON FUNCTIONS

  async function handleSave() {
    const {data, error} = await supabase
  .from("products")
  .insert({name: item.name, price: item.price, category_id:item.category_id})
  
  if (error) {
    console.error(error)
    return;
  }

  setModalIsShown((ModalisShown) => !ModalisShown);
  setRerunGetData(prevValue => !prevValue);
};
// LIVE CART 

 const LiveCart = cart.map((items) => (
    <ol key={items.id}>
      {items.name} Qty:{items.quantity} Price:{items.price}$
    </ol>
    
  ))
  
 const sum = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  console.log(LiveCart);
  console.log("Total Sum:", sum)

async function sendCart () {
  if (cart.length > 0) {
  const {data : orderData, error : orderError} = await supabase
  .from('orders')
  .insert({total: sum})
  .select()
  .single()

  if(orderError) {
    console.log(error)
  }
  
  const orderId = orderData.order_id 
  console.log(orderId)

  const { error: itemsError} = await supabase
  .from('order_items')
  .insert(
    cart.map(items => ({
      order_id: orderId,
      product_id: items.id,
      name: items.name,
      price: items.price,
      quantity: items.quantity,

    }))
  );

  if (itemsError) {
    console.log(itemsError)
  }
  setCart([])
  setOrderSuccess((orderSuccess) => !orderSuccess)
  
} else {
  console.log("No Items")
}
}

let categoryShown = "menuItems"
if (ActiveCategory === "Coffee") {
  categoryShown = menuList.filter((item) => {
     return item.category_id === "5e44b1ea-db10-45e8-93af-ed6a14b34996"
     
  })
  }
  else if (ActiveCategory === "Matcha") {
    categoryShown = menuList.filter((item) => {
      return item.category_id === "1404b491-2b11-4c7c-b494-cb99806b2180"
    })
  }
  else if (ActiveCategory === "Soda") {
    categoryShown = menuList.filter((item) => {
      return item.category_id === "8a82cafe-6b26-4da7-98e4-67566aa49e25"
    })
  }
  else if (ActiveCategory === "Smoothie") {
    categoryShown = menuList.filter((item) => {
      return item.category_id === "3823ac5e-7927-4b07-b334-6ec61c48352c"
    })
  }
  else if (ActiveCategory === "Tea") {
    categoryShown = menuList.filter((item) => {
      return item.category_id === "b2541087-f59c-4c8b-9678-5218102407a8"
    })
  }
console.log("categoryshown:", categoryShown)

const menuItems = categoryShown.map((item) => {
  return <MenuItem key={item.id}
  name={item.name}
  price={item.price}
  id={item.id}
  quantity={item.quantity}
  handleClick={addToCart}/>
})

// MAIN JSX
  return (
    <div className="h-screen overflow-hidden flex flex-col">
      <Navbar />
        <div className="flex items-center gap-2">
          <button className="border border-black" onClick={() => setRerunGetData(prev => !prev)}>Refresh Menu List</button>
          <button className="border border-black"onClick={toggleModalIsShown}>Add</button>

          <button className="border-b border-black" onClick={() => setActiveCategory("Coffee")}>Coffee</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Matcha")}>Matcha</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Smoothie")}>Smoothie</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Tea")}>Tea</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Soda")}>Soda</button>

        </div>

{/* MODAL FOR ADDING ITEMS */}

      {modalIsShown && (

        <div className="flex justify-center items-center fixed inset-0 bg-black/30">
          <div className="py-70 px-30 bg-white">
          <button className="" onClick={toggleIsShown}> <RxExit/> </button>

            <label>
              Item Name:
              <input
                className="border border-black"
                name="name"
                onChange={handleChange}
              ></input>
            </label>

            <label>
              Price:
              <input
                className="border border-black"
                name="price"
                onChange={handleChange}
              ></input>
            </label>

            <label>
              Category:
              <select
                className="border border-black"
                name="category_id"
                onChange={handleChange}
                required>
                  <option value="5e44b1ea-db10-45e8-93af-ed6a14b34996">Coffee</option>
                  <option value="1404b491-2b11-4c7c-b494-cb99806b2180">Matcha</option>
                  <option value="3823ac5e-7927-4b07-b334-6ec61c48352c">Smoothies</option>
                  <option value="b2541087-f59c-4c8b-9678-5218102407a8">Tea</option>
                  <option value="8a82cafe-6b26-4da7-98e4-67566aa49e25">Soda</option>
              </select>
            </label>

            <button onClick={handleSave}>Save</button>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 p-4 overflow-y-auto grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(230px,1fr))] content-start">
          {menuItems}
        </div>

        <div className="flex">
          <Cart content={LiveCart} sum={sum} handleConfirm={sendCart} orderSuccess={orderSuccess} handleClear={handleClear}/>
        </div>
      
      </div>
    </div>
  );
}

export default MenuDashboard;
