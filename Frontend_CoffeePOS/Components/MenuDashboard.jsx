import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import useCart from "../src/hooks/useCart";
import AddItemModal from "./AddItemModal";
import useMenuItems from "../src/hooks/useMenuItems";

function MenuDashboard() {

// USESTATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee")
  const [modalIsShown, setModalIsShown] = React.useState(false);

// CUSTOM HOOKS
  const {cart, orderSuccess, sum, handleClear, addToCart, sendCart, addQuantity, removeQuantity} = useCart()
  const {menuList, refetch} = useMenuItems()

//
const CATEGORY_ID = {
  Coffee: "5e44b1ea-db10-45e8-93af-ed6a14b34996",
  Matcha: "1404b491-2b11-4c7c-b494-cb99806b2180",
  Soda: "8a82cafe-6b26-4da7-98e4-67566aa49e25",
  Smoothie: "3823ac5e-7927-4b07-b334-6ec61c48352c",
  Tea: "b2541087-f59c-4c8b-9678-5218102407a8",
}

const categoryShown = menuList.filter(items => 
  items.category_id === CATEGORY_ID[ActiveCategory])
// 
console.log(cart)
const menuItems = categoryShown.map((item) => {
  return <MenuItem key={item.id}
  name={item.name}
  price={item.price}
  id={item.id}
  quantity={item.quantity}
  handleQuickAdd={addToCart}
  handleAddSugar={addToCart}/>
})

function toggleModalIsShown() {
  setModalIsShown((ModalisShown) => !ModalisShown);
}

function handleItemSaved () {
  toggleModalIsShown()
  refetch()
}
// MAIN JSX
  return (
    <div className="h-screen overflow-hidden flex flex-row-reverse justify-between">
    { /* Cart DIV */}
        <div className="flex w-auto"> 
            <Cart cart={cart} sum={sum} handleConfirm={sendCart} orderSuccess={orderSuccess} handleClear={handleClear} onAdd={addQuantity} onRemove={removeQuantity}/> 
        </div>

      <div className="flex flex-1 flex-col border border-gray-200">
          <div className="flex border border border-gray-200 w-auto h-14 bg-[#FCF9F8]">
            <Navbar 
            onCategoryChange={setActiveCategory}
            onRefetch={() => refetch()}
            activeCategory={ActiveCategory}/>
          </div>

          <div className="flex flex-1 overflow-hidden border border-gray-200">
            <div className="p-4 overflow-y-auto grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))] content-start bg-[#FCF9F8] w-full">
                {menuItems}
            </div>
          </div>


      </div>

    {modalIsShown && <AddItemModal onClose={toggleModalIsShown} onSave={handleItemSaved}/>}

      


    </div>
  );
}

export default MenuDashboard;
