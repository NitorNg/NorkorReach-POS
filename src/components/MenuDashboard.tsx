import React from "react";
import { useOutletContext } from "react-router-dom";
import useCategory from "../hooks/useCategory";
import type { MenuItems, Order, PaymentDetails, PaymentDraft } from "../types";
import { calculateCartItemCount } from "../utils/cart";
import { isPendingPaymentOrder } from "../utils/orders";
import { formatSplitSummary } from "../utils/payment";
import ActiveOrdersDrawer, {
  type ActiveOrdersFilterTab,
} from "./ActiveOrdersDrawer";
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
  view: "actions",
  currency: "KHR",
  rawInput: "",
  splitLines: [],
};

function MenuDashboard() {
  const [activeCategory, setActiveCategory] = React.useState("Coffee");
  const [selectedItem, setSelectedItem] = React.useState<MenuItems>();
  const [isOpen, setIsOpen] = React.useState(false);
  const [ordersDrawerOpen, setOrdersDrawerOpen] = React.useState(false);
  const [ordersDrawerTab, setOrdersDrawerTab] =
    React.useState<ActiveOrdersFilterTab>("all");
  const [numberPicker, setNumberPicker] = React.useState<NumberPicker>(null);
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);
  const [pendingPayment, setPendingPayment] =
    React.useState<PaymentDetails | null>(null);
  const [paymentDraft, setPaymentDraft] = React.useState<PaymentDraft>(
    DEFAULT_PAYMENT_DRAFT
  );
  const [settlingOrder, setSettlingOrder] = React.useState<Order | null>(null);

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
    updateOrderNote,
    settlePendingOrder,
    clearCompletedFromQueue,
  } = orderState;
  const { category } = useCategory();

  const activeOrders = queueOrders.filter((o) => !o.is_completed);
  const pendingOrders = queueOrders.filter((o) => isPendingPaymentOrder(o));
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

  async function handleSubmitStaffOrder() {
    setPaymentModalOpen(false);
    setPendingPayment(null);
    setPaymentDraft(DEFAULT_PAYMENT_DRAFT);
    await sendCart(null, prependOrder, {
      payment_method: "staff",
      qr_bank: null,
      cash_received: null,
      change_given: null,
      qr_amount: null,
    });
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
      if (pendingPayment.qr_bank === "aba") return "ABA QR";
      if (pendingPayment.qr_bank === "acleda") return "ACLEDA QR";
      return "QR";
    }
    if (pendingPayment.payment_method === "mixed") {
      if (pendingPayment.payments && pendingPayment.payments.length > 0) {
        return `Mixed (${formatSplitSummary(pendingPayment.payments)})`;
      }
      const bank =
        pendingPayment.qr_bank === "aba"
          ? "ABA"
          : pendingPayment.qr_bank === "acleda"
            ? "ACLEDA"
            : "QR";
      const cashPart = (pendingPayment.cash_received ?? 0).toLocaleString();
      const qrPart = (pendingPayment.qr_amount ?? 0).toLocaleString();
      return `Mixed (${cashPart}៛ Cash + ${qrPart}៛ ${bank})`;
    }
    if (pendingPayment.payment_method === "pending") {
      return "Pending Payment";
    }
    if (pendingPayment.payment_method === "staff") {
      return "Staff (0៛)";
    }
    return pendingPayment.change_given && pendingPayment.change_given > 0
      ? `Cash (Change ${pendingPayment.change_given.toLocaleString()}៛)`
      : "Cash";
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

  const handleOpenSettleOrder = React.useCallback((order: Order) => {
    setSettlingOrder(order);
  }, []);

  async function handleConfirmSettle(details: PaymentDetails) {
    if (!settlingOrder) return;
    const id = settlingOrder.order_id;
    setSettlingOrder(null);
    await settlePendingOrder(id, details);
  }

  async function handleSettleAsStaff() {
    if (!settlingOrder) return;
    const id = settlingOrder.order_id;
    setSettlingOrder(null);
    await settlePendingOrder(id, {
      payment_method: "staff",
      qr_bank: null,
      cash_received: null,
      change_given: null,
      qr_amount: null,
    });
  }

  const settlingItemCount = settlingOrder
    ? settlingOrder.order_items.reduce((sumItems, it) => sumItems + it.quantity, 0)
    : 0;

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
          pendingOrderCount={pendingOrders.length}
          onOpenOrders={() => {
            setOrdersDrawerTab("all");
            setOrdersDrawerOpen(true);
          }}
          onOpenPendingOrders={() => {
            setOrdersDrawerTab("pending");
            setOrdersDrawerOpen(true);
          }}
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
        filter={ordersDrawerTab}
        onChangeFilter={setOrdersDrawerTab}
        formatTime={formatTime}
        onToggleComplete={toggleOrderComplete}
        onEditNumber={handleEditOrderNumber}
        onPayOrder={handleOpenSettleOrder}
        onUpdateNote={(orderId, note) => void updateOrderNote(orderId, note)}
        onClearCompleted={clearCompletedFromQueue}
      />

      {paymentModalOpen && (
        <PaymentModal
          cart={cart}
          itemCount={cartItemCount}
          total={sum}
          initialDraft={paymentDraft}
          onConfirmPayment={handleConfirmPayment}
          onSubmitStaffOrder={() => void handleSubmitStaffOrder()}
          onClose={handleClosePaymentModal}
        />
      )}

      {settlingOrder && (
        <PaymentModal
          mode="settle"
          cart={settlingOrder.order_items}
          itemCount={settlingItemCount}
          total={settlingOrder.total}
          orderNumber={settlingOrder.order_number}
          customerNote={settlingOrder.customer_note}
          initialDraft={DEFAULT_PAYMENT_DRAFT}
          onConfirmPayment={(details) => void handleConfirmSettle(details)}
          onSubmitStaffOrder={() => void handleSettleAsStaff()}
          onClose={() => setSettlingOrder(null)}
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
        cart={numberPicker?.mode === "confirm" ? cart : undefined}
        payment={numberPicker?.mode === "confirm" ? pendingPayment : null}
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
