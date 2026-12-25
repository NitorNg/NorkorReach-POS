import React, { useEffect } from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import useCart from "../src/hooks/useCart";
import AddItemModal from "./AddItemModal";
import useMenuItems from "../src/hooks/useMenuItems";
import SugarModal from "./SugarModal"
import ActiveOrdersDrawer from "./ActiveOrdersDrawer";
import OrderNumberModal from "./OrderNumberModal";
import { useOutletContext } from "react-router-dom";
import useCategory from "../src/hooks/useCategory";
function MenuDashboard() {

// USESTATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee");
  const [modalIsShown, setModalIsShown] = React.useState(false);
  const [selectedItem , setSelectedItem] = React.useState()
  const [isOpen, setIsOpen] = React.useState(false)
  const [ordersDrawerOpen, setOrdersDrawerOpen] = React.useState(false);
  const [numberPicker, setNumberPicker] = React.useState(null); // null | { mode: "confirm" } | { mode: "edit", order }

// CUSTOM HOOKS
  const { menuState, cartState, orderState } = useOutletContext();
  const {cart, addToCart, orderSuccess, sum, handleClear, sendCart, addQuantity, removeQuantity, isLoading, orderError} = cartState;
  const {menuList, refetch, isRefetch} = menuState;
  const {
    queueOrders,
    formatTime,
    prependOrder,
    toggleOrderComplete,
    updateOrderNumber,
    clearCompletedFromQueue,
  } = orderState;
  const {category} = useCategory()

  const activeOrders = queueOrders.filter((o) => !o.is_completed);
  const usedNumbers = activeOrders
    .filter((o) => o.order_number != null)
    .map((o) => o.order_number);

  function handleConfirmClick() {
    if (cart.length === 0) {
      sendCart();
      return;
    }
    setNumberPicker({ mode: "confirm" });
  }

  async function handleSelectOrderNumber(num) {
    if (!numberPicker) return;
    if (numberPicker.mode === "confirm") {
      setNumberPicker(null);
      await sendCart(num, prependOrder);
    } else if (numberPicker.mode === "edit" && numberPicker.order) {
      const id = numberPicker.order.order_id;
      setNumberPicker(null);
      await updateOrderNumber(id, num);
    }
  }

  console.log("category: ", category)

//
const CATEGORY_ID = category.reduce((categoryList, current) => {
  categoryList[current.name] = current.id;
  return categoryList;
}, {})

console.log(cart)
const menuItems = menuList.map((item) => {
  const isActive = item.category_id === CATEGORY_ID[ActiveCategory]
  return (
  <div key={item.id} className={`${isActive ? " " :  "hidden"}`}>
    <MenuItem
    name={item.name}
    price={item.price}
    id={item.id}
    quantity={item.quantity}
    handleAddSugar={addToCart}
    onSelect={() => {
      setSelectedItem(item),
      setIsOpen(true)}}
    imageUrl={item.url}/>
  </div>)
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
        <Cart
          cart={cart}
          sum={sum}
          handleConfirm={handleConfirmClick}
          orderSuccess={orderSuccess}
          handleClear={handleClear}
          onAdd={addQuantity}
          onRemove={removeQuantity}
          isLoading={isLoading}
          orderError={orderError}
          activeOrderCount={activeOrders.length}
          onOpenOrders={() => setOrdersDrawerOpen(true)}
        />  
        </div>

    { /* Contains Both Nav and Menu Items */}
        <div className="flex flex-col pt-[3rem] w-[72%]">

          { /*Nav */}
          <div className="flex w-auto h-14">
            <Navbar 
            categories={category}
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

    <ActiveOrdersDrawer
      isOpen={ordersDrawerOpen}
      onClose={() => setOrdersDrawerOpen(false)}
      orders={queueOrders}
      formatTime={formatTime}
      badgeTheme="terracotta"
      onToggleComplete={toggleOrderComplete}
      onEditNumber={(order) => setNumberPicker({ mode: "edit", order })}
      onClearCompleted={clearCompletedFromQueue}
    />

    <OrderNumberModal
      isOpen={Boolean(numberPicker)}
      mode={numberPicker?.mode || "confirm"}
      usedNumbers={usedNumbers}
      currentNumber={numberPicker?.order?.order_number ?? null}
      itemCount={cart.reduce((acc, i) => acc + i.quantity, 0)}
      total={sum}
      onSelect={handleSelectOrderNumber}
      onClose={() => setNumberPicker(null)}
    />
      


    </div>
  );
}

export default MenuDashboard;
