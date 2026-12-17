import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import useCart from "../src/hooks/useCart";
import AddItemModal from "./AddItemModal";
import useMenuItems from "../src/hooks/useMenuItems";
import SugarModal from "./SugarModal"
import { useOutletContext } from "react-router-dom";
function MenuDashboard() {

// USESTATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee");
  const [modalIsShown, setModalIsShown] = React.useState(false);
  const [selectedItem , setSelectedItem] = React.useState()
  const [isOpen, setIsOpen] = React.useState(false)

// CUSTOM HOOKS
  const { menuState, cartState } = useOutletContext();
  const {cart, addToCart, orderSuccess, sum, handleClear, sendCart, addQuantity, removeQuantity, isLoading, orderError} = cartState;
  const {menuList, refetch, isRefetch} = menuState;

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
  handleAddSugar={addToCart}
  onSelect={() => {
    setSelectedItem(item),
    setIsOpen(true)}}
  imageUrl={item.url}
  />
})
console.log(`isOpen ${isOpen}`)
function toggleModalIsShown() {
  setModalIsShown((ModalisShown) => !ModalisShown);
}

// MAIN JSX
  return (
    <div className="h-screen overflow-hidden flex flex-row-reverse justify-between bg-[#F8F5F1]">
    { /* Cart DIV */}

        <div className="flex w-auto"> 
        <Cart cart={cart} sum={sum} handleConfirm={sendCart} orderSuccess={orderSuccess} handleClear={handleClear} onAdd={addQuantity} onRemove={removeQuantity} isLoading={isLoading} orderError={orderError}/>  
        </div>

    { /* Contains Both Nav and Menu Items */}
        <div className="flex flex-col pt-[3rem] w-[72%]">

          { /*Nav */}
          <div className="flex w-auto h-14">
            <Navbar 
            onCategoryChange={setActiveCategory}
            onRefetch={() => refetch()}
            activeCategory={ActiveCategory}
            isRefetch={isRefetch}/>
          </div>

          { /*Menu Items */}
          <div className="flex flex-1 overflow-hidden ">
             
            <SugarModal handleAddSugar={addToCart}
              selected={selectedItem}
              onClose={() => setIsOpen(false)}
              isOpen={isOpen}/>

            <div className="p-4 overflow-y-auto grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(12.5rem,1fr))] content-start w-full ">
                {menuItems}
            </div>
          </div>
        </div>

    {modalIsShown && <AddItemModal onClose={toggleModalIsShown} onSave={handleItemSaved}/>}

      


    </div>
  );
}

export default MenuDashboard;
