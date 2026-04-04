import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import supabase from "../src/supabaseClient";

function MenuDashboard() {

// USE STATE HOOKS 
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
        console.log(data)
        console.log(error)
        setMenuList(data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1})))

      }
      getData()
    }, [rerunGetData])
  console.log(cart);

//BUTTON FUNCTIONS
  function addToCart(item) {
    setCart((prevCart) => [...prevCart, item]);
  }

  function toggleIsShown() {
    setIsShown((isShown) => !isShown);
  }

  function handleChange(a) {
    setItem((prev) => ({ ...prev, [a.target.name]: a.target.value, quantity: 1}));
    console.log(item);
  }

  async function handleSave() {
    setIsShown((isShown) => !isShown);
    await supabase
  .from("products")
  .insert({name: item.name, price: item.price,})
  setRerunGetData(prevValue => !prevValue)
};

 const LiveCart = cart.map((items, index) => (
    <li key={index}>
      {items.name} Qty:{items.quantity} Price:{items.price}$
    </li>
  ));
  console.log(LiveCart);
  
  return (
    <div>
      <Navbar />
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

            <button onClick={handleSave}>Save</button>
          </div>
        </div>
      )}

      <div className="flex h-[calc(100vh-25px)]">
        <div className="flex-1 p-4 overflow-y-auto grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(230px,1fr))] content-start">
          {menuList.map((items) => (
            <MenuItem
              key={items.id}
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
        
        <div>
          <button onClick={() => setRerunGetData(prev => !prev)}>Refresh</button>
          <button onClick={toggleIsShown}>Add</button>
        </div>
      </div>
    </div>
  );
}

export default MenuDashboard;
