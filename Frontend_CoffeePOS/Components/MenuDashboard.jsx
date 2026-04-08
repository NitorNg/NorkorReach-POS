import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import supabase from "../src/supabaseClient";

function MenuDashboard() {

// USE STATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee")
  const [item, setItem] = React.useState({ name: "", price: ""});
  const [cart, setCart] = React.useState([]);
  const [isShown, setIsShown] = React.useState(false);
  const [menuList, setMenuList] = React.useState([]);
  const [rerunGetData, setRerunGetData] = React.useState(false)

// GET "PRODUCTS"
    React.useEffect(() => {
      async function getData () {
        const {data, error} = await supabase
        .from('products')
        .select('*')
        console.log(error)
        setMenuList(data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1, category:data.category_id})))

      }
      getData()
    }, [rerunGetData])
  console.log(cart);

  console.log(menuList)
//BUTTON FUNCTIONS
  function addToCart(item) {
    setCart((prevCart) => [...prevCart, item]);
  }

  function toggleIsShown() {
    setIsShown((isShown) => !isShown);
  }

  function handleChange(a) {
    setItem((prev) => ({ ...prev, [a.target.name]: a.target.value, quantity: 1}));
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

  setIsShown((isShown) => !isShown);
  setRerunGetData(prevValue => !prevValue);
};
// LIVE CART 

 const LiveCart = cart.map((items) => (
    <li key={items.id}>
      {items.name} Qty:{items.quantity} Price:{items.price}$
    </li>
  ));
  console.log(LiveCart);
  
// MAIN JSX
  return (
    <div className="h-screen overflow-hidden flex flex-col">
      <Navbar />
        <div className="flex items-center gap-2">
          <button className="border border-black" onClick={() => setRerunGetData(prev => !prev)}>Refresh Menu List</button>
          <button className="border border-black"onClick={toggleIsShown}>Add</button>

          <button className="border-b border-black" onClick={() => setActiveCategory("Coffee")}>Coffee</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Matcha")}>Matcha</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Smoothie")}>Smoothie</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Tea")}>Tea</button>
          <button className="border-b border-black" onClick={() => setActiveCategory("Soda")}>Soda</button>

        </div>
      {isShown && (
        <div className="flex justify-center items-center fixed inset-0 bg-black/30">
          <div className="py-70 px-30 bg-white">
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
          {menuList.map((items) => (
            <MenuItem
              key={items.id}
              id={items.id}
              name={items.name}
              price={items.price}
              quantity={items.quantity}
              handleClick={addToCart}
            />
          ))}
        </div>

        <div className="flex">
          <Cart content={LiveCart} />
        </div>
        
      
      </div>
    </div>
  );
}

export default MenuDashboard;
