import React from "react";
import { useOutletContext } from "react-router-dom";
import useCategory from "../hooks/useCategory";
import type { MenuItems, Order, PaymentDetails, PaymentDraft } from "../types";
import { calculateCartItemCount } from "../utils/cart";
import ActiveOrdersDrawer from "./ActiveOrdersDrawer";
import Cart from "./Cart";
import type { OutletContextType } from "./Layout";
import MenuItem from "./MenuItem";
import Navbar from "./Navbar";
import OrderNumberModal from "./OrderNumberModal";
import PaymentModal from "./PaymentModal";
import SugarModal from "./SugarModal";

type NumberPicker =
  | null
  | { mode: "confirm" }
  | { mode: "edit"; order: Order };

const DEFAULT_PAYMENT_DRAFT: PaymentDraft = {
  view: "select",
  currency: "KHR",
  rawInput: "",
  lastMethod: null,
  lastQrBank: null,
};

function MenuDashboard() {
  const [activeCategory, setActiveCategory] = React.useState("Coffee");
  const [selectedItem, setSelectedItem] = React.useState<MenuItems>();
  const [isOpen, setIsOpen] = React.useState(false);
  const [ordersDrawerOpen, setOrdersDrawerOpen] = React.useState(false);
  const [numberPicker, setNumberPicker] = React.useState<NumberPicker>(null);
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);
  const [pendingPayment, setPendingPayment] =
    React.useState<PaymentDetails | null>(null);
  const [paymentDraft, setPaymentDraft] = React.useState<PaymentDraft>(
    DEFAULT_PAYMENT_DRAFT
  );

  const { menuState, cartState, orderState } =
    useOutletContext<OutletContextType>();
  const {
    cart,
    addToCart,
    orderSuccess,
    sum,
    handleClear,
    sendCart,
    addQuantity,
    removeQuantity,
    isLoading,
    orderError,
  } = cartState;
  const { menuList, refetch, isRefetch } = menuState;
  const {
    queueOrders,
    formatTime,
    prependOrder,
    toggleOrderComplete,
    updateOrderNumber,
    clearCompletedFromQueue,
  } = orderState;
  const { category } = useCategory();

  const activeOrders = queueOrders.filter((o) => !o.is_completed);
  const usedNumbers = activeOrders
    .map((o) => o.order_number)
    .filter((n): n is number => n != null);
  const cartItemCount = calculateCartItemCount(cart);

  function handleClearCart() {
    handleClear();
    setPendingPayment(null);
    setPaymentDraft(DEFAULT_PAYMENT_DRAFT);
  }

  function handleConfirmClick() {
    if (cart.length === 0) {
      void sendCart();
      return;
    }
    setPaymentModalOpen(true);
  }

  function handleConfirmPayment(
    details: PaymentDetails,
    savedDraft: PaymentDraft
  ) {
    setPendingPayment(details);
    setPaymentDraft(savedDraft);
    setPaymentModalOpen(false);
    setNumberPicker({ mode: "confirm" });
  }

  function handleClosePaymentModal(savedDraft: PaymentDraft) {
    setPaymentDraft(savedDraft);
    setPaymentModalOpen(false);
  }

  function handleBackToPayment() {
    setNumberPicker(null);
    setPaymentModalOpen(true);
  }

  async function handleSelectOrderNumber(num: number | null) {
    if (!numberPicker) return;
    if (numberPicker.mode === "confirm") {
      const paymentToSave = pendingPayment;
      setNumberPicker(null);
      setPendingPayment(null);
      setPaymentDraft(DEFAULT_PAYMENT_DRAFT);
      await sendCart(num, prependOrder, paymentToSave);
    } else if (numberPicker.mode === "edit" && numberPicker.order) {
      const id = numberPicker.order.order_id;
      setNumberPicker(null);
      await updateOrderNumber(id, num);
    }
  }

  const paymentSummary = React.useMemo(() => {
    if (!pendingPayment) return undefined;
    if (pendingPayment.payment_method === "qr") {
      if (pendingPayment.qr_bank === "aba") return "QR (ABA)";
      if (pendingPayment.qr_bank === "acleda") return "QR (ACLEDA)";
      return "QR";
    }
    return pendingPayment.change_given && pendingPayment.change_given > 0
      ? `Cash (Change ${pendingPayment.change_given.toLocaleString()}៛)`
      : "Cash (Exact)";
  }, [pendingPayment]);

  const categoryIdByName = React.useMemo(
    () =>
      category.reduce<Record<string, string>>((categoryList, current) => {
        categoryList[current.name] = current.id;
        return categoryList;
      }, {}),
    [category]
  );

  const selectedCategoryName = selectedItem
    ? (category.find((c) => c.id === selectedItem.category_id)?.name.trim() ??
      activeCategory.trim())
    : "";
  const isCoffeeSelected = selectedCategoryName.toLowerCase() === "coffee";

  const handleSelectMenuItem = React.useCallback((item: MenuItems) => {
    setSelectedItem(item);
    setIsOpen(true);
  }, []);

  const menuItems = React.useMemo(
    () =>
      menuList.map((item) => {
        const isActive = item.category_id === categoryIdByName[activeCategory];
        return (
          <div key={item.id} className={isActive ? " " : "hidden"}>
            <MenuItem
              item={item}
              isActive={isOpen && selectedItem?.id === item.id}
              onSelect={handleSelectMenuItem}
            />
          </div>
        );
      }),
    [
      menuList,
      categoryIdByName,
      activeCategory,
      isOpen,
      selectedItem?.id,
      handleSelectMenuItem,
    ]
  );

  const handleEditOrderNumber = React.useCallback((order: Order) => {
    setNumberPicker({ mode: "edit", order });
  }, []);

  return (
    <div className="h-screen overflow-hidden flex flex-row-reverse justify-between bg-[#F8F5F1]">
      <div className="flex w-auto">
        <Cart
          cart={cart}
          sum={sum}
          handleConfirm={handleConfirmClick}
          orderSuccess={orderSuccess}
          handleClear={handleClearCart}
          onAdd={addQuantity}
          onRemove={removeQuantity}
          isLoading={isLoading}
          orderError={orderError}
          activeOrderCount={activeOrders.length}
          onOpenOrders={() => setOrdersDrawerOpen(true)}
        />
      </div>

      <div className="flex flex-col pt-[3rem] w-[72%]">
        <div className="flex w-auto h-14">
          <Navbar
            categories={category}
            onCategoryChange={setActiveCategory}
            onRefetch={() => void refetch()}
            activeCategory={activeCategory}
            isRefetch={isRefetch}
          />
        </div>

        <div className="flex flex-1 overflow-hidden">
          <SugarModal
            handleAddSugar={addToCart}
            selected={selectedItem}
            isCoffee={isCoffeeSelected}
            onClose={() => setIsOpen(false)}
            isOpen={isOpen}
          />

          <div className="p-4 overflow-y-auto grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(12.5rem,1fr))] content-start w-full">
            {menuItems}
          </div>
        </div>
      </div>

      <ActiveOrdersDrawer
        isOpen={ordersDrawerOpen}
        onClose={() => setOrdersDrawerOpen(false)}
        orders={queueOrders}
        formatTime={formatTime}
        onToggleComplete={toggleOrderComplete}
        onEditNumber={handleEditOrderNumber}
        onClearCompleted={clearCompletedFromQueue}
      />

      {paymentModalOpen && (
        <PaymentModal
          itemCount={cartItemCount}
          total={sum}
          initialDraft={paymentDraft}
          onConfirmPayment={handleConfirmPayment}
          onClose={handleClosePaymentModal}
        />
      )}

      <OrderNumberModal
        isOpen={Boolean(numberPicker)}
        mode={numberPicker?.mode || "confirm"}
        usedNumbers={usedNumbers}
        currentNumber={
          numberPicker?.mode === "edit"
            ? (numberPicker.order?.order_number ?? null)
            : null
        }
        itemCount={cartItemCount}
        total={sum}
        paymentSummary={
          numberPicker?.mode === "confirm" ? paymentSummary : undefined
        }
        onBack={
          numberPicker?.mode === "confirm" ? handleBackToPayment : undefined
        }
        onSelect={handleSelectOrderNumber}
        onClose={() => setNumberPicker(null)}
      />
    </div>
  );
}

export default MenuDashboard;
