import React from "react";
import MenuItem from "./MenuItem";
import Cart from "./Cart";
import Navbar from "./Navbar";
import SugarModal from "./SugarModal"
import ActiveOrdersDrawer from "./ActiveOrdersDrawer";
import OrderNumberModal from "./OrderNumberModal";
import { useOutletContext } from "react-router-dom";
import type { OutletContextType } from "./Layout";
import useCategory from "../src/hooks/useCategory";
import type { Order, MenuItems } from "../src/types";

type NumberPicker = null | { mode: "confirm"} | { mode: "edit"; order: Order }

function MenuDashboard() {

// USESTATE HOOKS 
  const [ActiveCategory, setActiveCategory] = React.useState("Coffee");
  const [selectedItem , setSelectedItem] = React.useState<MenuItems>()
  const [isOpen, setIsOpen] = React.useState(false)
  const [ordersDrawerOpen, setOrdersDrawerOpen] = React.useState(false);
  const [numberPicker, setNumberPicker] = React.useState<NumberPicker>(null);
// CUSTOM HOOKS
  const { menuState, cartState, orderState } = useOutletContext<OutletContextType>();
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
  .map((o) => o.order_number)
  .filter((n): n is number => n != null)

  function handleConfirmClick() {
    if (cart.length === 0) {
      sendCart()
      return;
    }
    setNumberPicker({ mode: "confirm" });
  }

  async function handleSelectOrderNumber(num : number | null) {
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

//

const CATEGORY_ID = React.useMemo(() => category.reduce<Record<string, string>>((categoryList, current) => {
  categoryList[current.name] = current.id;
  return categoryList;
}, {}), [category])

const selectedCategoryName = selectedItem
  ? category.find((c) => c.id === selectedItem.category_id)?.name.trim() ??
    ActiveCategory.trim()
  : "";
const isCoffeeSelected = selectedCategoryName.toLowerCase() === "coffee";

const menuItems = React.useMemo(() => menuList.map((item) => {
  const isActive = item.category_id === CATEGORY_ID[ActiveCategory]
  return (
  <div key={item.id} className={`${isActive ? " " :  "hidden"}`}>
    <MenuItem
    name={item.name}
    price={item.price}
    isActive={isOpen && selectedItem?.id === item.id}
    onSelect={() => {
      setSelectedItem(item);
      setIsOpen(true);
    }}
    imageUrl={item.url}/>
  </div>)
}), [menuList, CATEGORY_ID, ActiveCategory, isOpen, selectedItem?.id])

const handleEditOrderNumber = React.useCallback((order: Order) => {
  setNumberPicker({ mode: "edit", order });
}, []);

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
              isCoffee={isCoffeeSelected}
              onClose={() => setIsOpen(false)}
              isOpen={isOpen}/>

            <div className="p-4 overflow-y-auto grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(12.5rem,1fr))] content-start w-full ">
                {menuItems}
            </div>
          </div>
        </div>

    {/* {modalIsShown && <AddItemModal onClose={toggleModalIsShown} onSave={handleItemSaved}/>} */}

    <ActiveOrdersDrawer
      isOpen={ordersDrawerOpen}
      onClose={() => setOrdersDrawerOpen(false)}
      orders={queueOrders}
      formatTime={formatTime}
      onToggleComplete={toggleOrderComplete}
      onEditNumber={handleEditOrderNumber}
      onClearCompleted={clearCompletedFromQueue}
    />

    <OrderNumberModal

      isOpen={Boolean(numberPicker)}
      mode={numberPicker?.mode || "confirm"}
      usedNumbers={usedNumbers}
      currentNumber={numberPicker?.mode === "edit" ? numberPicker.order?.order_number ?? null : null}
      itemCount={cart.reduce((acc, i) => acc + i.quantity, 0)}
      total={sum}
      onSelect={handleSelectOrderNumber}
      onClose={() => setNumberPicker(null)}
    />
      


    </div>
  );
}

export default MenuDashboard;
