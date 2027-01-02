import React from "react";
import Sidebar from "./Sidebar";
import { GiHamburgerMenu } from "react-icons/gi";
import Datepicker from "react-tailwindcss-datepicker";
import { HiOutlineRefresh } from "react-icons/hi";
import { useOutletContext } from "react-router-dom";
import type { OutletContextType } from "./Layout";
import type { Order, PaymentDetails, PaymentDraft } from "../types";
import { parseOrderItemDisplay } from "../utils/orderItemFormat";
import { isPendingPaymentOrder } from "../utils/orders";
import PaymentModal from "./PaymentModal";

const DEFAULT_SETTLE_DRAFT: PaymentDraft = {
  view: "actions",
  currency: "KHR",
  rawInput: "",
};

function getPaymentDisplay(order: Order) {
  if (!order.payment_method) return null;

  if (order.payment_method === "pending") {
    return {
      label: "Pending",
      badgeClass: "bg-[#FBF0D9] text-[#8F6014] border border-[#E6D1A8]",
      detailLeft: "Payment pending",
      detailRight: null as string | null,
      listSubtext: "Unpaid",
      title: "Pending payment",
    };
  }

  if (order.payment_method === "staff") {
    return {
      label: "Staff",
      badgeClass: "bg-[#F2ECE5] text-[#6B4A35] border border-[#DFD5CA]",
      detailLeft: "Staff order",
      detailRight: null as string | null,
      listSubtext: null as string | null,
      title: "Staff order (0៛)",
    };
  }

  if (order.payment_method === "mixed") {
    const bankLabel =
      order.qr_bank === "aba"
        ? "ABA"
        : order.qr_bank === "acleda"
          ? "ACLEDA"
          : "QR";
    const cashPart = order.cash_received ?? 0;
    const qrPart = order.qr_amount ?? Math.max(0, order.total - cashPart);
    return {
      label: `Mixed (${bankLabel})`,
      badgeClass: "bg-[#FBECE5] text-[#B4532A] border border-[#E8C5B4]",
      detailLeft: `Cash ${cashPart.toLocaleString()}៛`,
      detailRight: `${bankLabel} ${qrPart.toLocaleString()}៛`,
      listSubtext: `${cashPart.toLocaleString()}៛ + ${qrPart.toLocaleString()}៛`,
      title: `Cash ${cashPart.toLocaleString()}៛ + ${bankLabel} ${qrPart.toLocaleString()}៛`,
    };
  }

  if (order.payment_method === "qr") {
    if (order.qr_bank === "aba") {
      return {
        label: "ABA QR",
        badgeClass: "bg-[#E6F2F6] text-[#005E7C] border border-[#B8DCE7]",
        detailLeft: "Paid via ABA QR",
        detailRight: null as string | null,
        listSubtext: null as string | null,
        title: "Paid via ABA QR",
      };
    }
    if (order.qr_bank === "acleda") {
      return {
        label: "ACLEDA QR",
        badgeClass: "bg-[#E8EEF6] text-[#193B68] border border-[#C2D1E5]",
        detailLeft: "Paid via ACLEDA QR",
        detailRight: null as string | null,
        listSubtext: null as string | null,
        title: "Paid via ACLEDA QR",
      };
    }
    return {
      label: "QR",
      badgeClass: "bg-[#EFECE6] text-[#2B2119] border border-[#DFD5CA]",
      detailLeft: "Paid via QR",
      detailRight: null as string | null,
      listSubtext: null as string | null,
      title: "Paid via QR",
    };
  }

  const received = order.cash_received;
  if (received != null) {
    const change = order.change_given ?? Math.max(0, received - order.total);
    const changeText = change > 0 ? `Change ${change.toLocaleString()}៛` : "Exact";
    return {
      label: "Cash",
      badgeClass: "bg-[#F3EBE3] text-[#6B4A35] border border-[#E2D4C5]",
      detailLeft: `Paid ${received.toLocaleString()}៛`,
      detailRight: changeText,
      listSubtext: changeText,
      title: `Paid ${received.toLocaleString()}៛ · ${changeText}`,
    };
  }

  return {
    label: "Cash",
    badgeClass: "bg-[#F3EBE3] text-[#6B4A35] border border-[#E2D4C5]",
    detailLeft: "Paid in Cash",
    detailRight: null as string | null,
    listSubtext: null as string | null,
    title: "Paid in Cash",
  };
}

export default function OrderHistory() {

  const {orderState} = useOutletContext<OutletContextType>()
  const [isOpen, setIsOpen] = React.useState(false);
  const [listShown, setListShown] = React.useState(false);
  const [settlingOrder, setSettlingOrder] = React.useState<Order | null>(null);
  const {
    range,
    setRange,
    orderList,
    orderListFormatted,
    formatTime,
    isRefetch,
    refetch,
    settlePendingOrder,
  } = orderState;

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
    ? settlingOrder.order_items.reduce((acc, it) => acc + it.quantity, 0)
    : 0;
  /*
  OrderDisplay Cards
  */

  const orderGrid = orderListFormatted.map((order) => {
    return (
      <div key={order[0]} className="flex flex-col gap-3">
        <div className="font-bold ">{order[0]}</div>
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(380px,1fr))] gap-5 w-full bg-[#F8F5F1] text-[#2B2119]">
          {order[1].map((order, index, arr ) => {
            const payment = getPaymentDisplay(order);
            return (
              <div
                key={order.order_id}
                className="border-[1px] border-[#E8E0D7] rounded-xl max-w-6xl h-auto p-4 bg-white text-[#2B2119] px-6 "
              >
                {/* First Part */}
                <div className="border-b border-[#E8E0D7] pb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-lg ">Order #{arr.length - index}</div>
                    <div className="text-[#8B7B6E] font-[1.5rem]">
                      {formatTime(order.created_at)}
                    </div>
                  </div>
                  {payment && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 mt-0.5 ${payment.badgeClass}`}
                    >
                      {payment.label}
                    </span>
                  )}
                </div>

                {/* Second Part */}
                <div className="flex flex-col border-b border-gray-500 h-35 overflow-y-auto pt-2 gap-1.5">
                  {order.order_items.map((item, idx) => {
                    const { displayName, shotLabel, sweetnessLabel } =
                      parseOrderItemDisplay(item);
                    const detailText = [shotLabel, sweetnessLabel]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <div key={idx}>
                        <div className="flex justify-between">
                          <div className="flex justify-between gap-3">
                            <div className="font-light text-[#8B7B6E]">
                              {item.quantity}x
                            </div>
                            <div className="font-[500]">{displayName}</div>
                          </div>

                          <div>{item.price.toLocaleString()}៛</div>
                        </div>
                        {detailText && (
                          <div className="border-l border-[#D8CEC3] text-xs text-[#8B7B6E] pl-2.5 ml-2 mt-0.5">
                            {detailText}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Total / Bottom */}
                {order.customer_note && (
                  <div className="mt-2.5 text-xs text-[#6B4A35] bg-[#FAF7F3] border border-[#EFE8DF] rounded-lg px-2.5 py-1.5">
                    <span className="text-[#8B7B6E] mr-1">Note:</span>
                    <span className="font-medium">{order.customer_note}</span>
                  </div>
                )}
                <div className="flex justify-between items-center mt-4 gap-2">
                  <span>Total</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-xl text-[#2B2119] tabular-nums">
                      {order.total.toLocaleString()}៛
                    </span>
                    {isPendingPaymentOrder(order) && (
                      <button
                        type="button"
                        onClick={() => setSettlingOrder(order)}
                        className="h-8 px-3.5 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Pay
                      </button>
                    )}
                  </div>
                </div>
                {payment && (
                  <div className="flex justify-between items-center text-xs text-[#8B7B6E] tabular-nums mt-1">
                    <span>{payment.detailLeft}</span>
                    {payment.detailRight && <span>{payment.detailRight}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  });
//
  const orderListLayout = orderListFormatted.map((order) => {
    return (
      <div key={order[0]} className="">
        <div className="flex pl-[1.5rem] items-center h-[3rem] font-bold bg-[#F7F5F1] ">{order[0]}</div>
        <div>
          {order[1].map((order, index, arr) => {
            const payment = getPaymentDisplay(order);
            return (
              <div
              key={order.order_id}
              className="flex items-center w-full p-4 px-6 rounded border-b border-[#E8E0D7] border-t "
            >
              {/* Order */}
              <div className="w-20 shrink-0 font-[600] whitespace-nowrap ">Order #{arr.length - index}</div>
              {/* Time */}
              <div className="w-28 mx-10 shrink-0 whitespace-nowrap text-[#8B7B6E]">
                {formatTime(order.created_at)}
              </div>
              {/* Items */}
              <div className="flex gap-3 flex-1 min-w-0 pr-4 overflow-x-auto whitespace-nowrap ">
                {order.order_items.map((item, idx) => {
                  const { displayName, extraShots, sweetener } =
                    parseOrderItemDisplay(item);
                  const extras = [
                    extraShots > 0
                      ? `+${extraShots} ${extraShots === 1 ? "Shot" : "Shots"}`
                      : null,
                    sweetener !== "Regular" ? sweetener : null,
                  ].filter(Boolean);
                  return (
                    <div key={idx} className="flex gap-2 items-baseline">
                      <span className="font-light text-[#8B7B6E] text-[0.875rem]">
                        {item.quantity}x
                      </span>
                      <span className="font-[500]">{displayName}</span>
                      {extras.length > 0 && (
                        <span className="text-xs text-[#8B7B6E]">
                          ({extras.join(", ")})
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              {/* Payment */}
              <div
                className="w-48 shrink-0 flex items-center gap-2 whitespace-nowrap"
                title={payment?.title}
              >
                {payment ? (
                  <>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${payment.badgeClass}`}
                    >
                      {payment.label}
                    </span>
                    {isPendingPaymentOrder(order) ? (
                      <button
                        type="button"
                        onClick={() => setSettlingOrder(order)}
                        className="px-2.5 py-0.5 rounded-md bg-[#6B4A35] hover:bg-[#583B29] text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Pay
                      </button>
                    ) : payment.listSubtext ? (
                      <span className="text-xs text-[#8B7B6E] tabular-nums truncate">
                        {payment.listSubtext}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-xs text-[#B3A598]">—</span>
                )}
              </div>
              {/* Total */}
              <div className="w-28 shrink-0 text-right font-bold text-[1.125rem] tabular-nums whitespace-nowrap  ">
                {order.total.toLocaleString()}៛
              </div>
            </div>
            );
          })}
        </div>
      </div>
    );
  });

  return (
    <div className="flex flex-col items-around w-full min-h-screen py-[2rem] gap-2 px-[2rem] bg-[#F8F5F1] text-[#2B2119]">
      <Sidebar onClose={() => setIsOpen((prev) => !prev)} isOpen={isOpen} />
      <div className="flex justify-between items-center justify-between w-full h-10 text-xl text-gray-800 py-[2.5rem]">
        <div className="flex items-center gap-4 ">
          <div>
            <GiHamburgerMenu
              onClick={() => setIsOpen((prev) => !prev)}
              size={20}
            />
          </div>
          <span className="font-bold text-[1.75rem] ">History</span>
        </div>

        {/* Div containing refresh and date picker and layoutpicker*/}
        <div className="flex w-auto m-5 flex gap-3">
          <div className="flex items-center justify-between rounded-md shadow-sm p-2 gap-1 bg-[#F2ECE5] ">
            <HiOutlineRefresh
              className={`${isRefetch ? "animate-spin" : ""} font-light`}
            />
            <button className="text-sm " onClick={refetch}>
              Refresh{" "}
            </button>
          </div>

          {/* Grid/List Picker */}
          <div className="flex shadow-sm w-25 rounded-lg bg-[#F2ECE5] relative">
            <div
              className={`w-[50%] absolute bg-white h-full rounded-lg z-1 transition-transform ease-in duration-150 ${
                listShown ? "translate-x-full" : "translate-x-0"
              }`}
            ></div>
            <button
              className={`flex justify-center items-center h-full w-[2.625rem] h-[2.25rem] rounded-lg z-2`}
              onClick={() => setListShown(false)}
            >
              <img src="grid.svg"></img>
            </button>
            <button
              className={`flex justify-center items-center h-full w-[2.625rem] h-[2.25rem] rounded-lg z-2`}
              onClick={() => setListShown(true)}
            >
              <img src="list.svg"></img>
            </button>
          </div>

          <Datepicker
            placeholder="Today"
            value={range}
            onChange={(newValue) => setRange(newValue ?? { startDate: null, endDate: null })}
            displayFormat="DD/MM/YYYY"
            useRange={false}
            showShortcuts={true}
            readOnly
          />
        </div>
      </div>

      {listShown ? (
        // List Layout
        <div className="border rounded-xl bg-[#FBF8F4] border-[#E8E0D7] flex flex-col">
          <div className="flex items-center w-full p-4 px-6 text-[#8B7B6E]">
            <span className="w-20 shrink-0">Order</span>
            <span className="w-28 mx-10 shrink-0">Time</span>
            <span className="flex-1 min-w-0 pr-4">Items</span>
            <span className="w-48 shrink-0">Payment</span>
            <span className="w-28 shrink-0 text-right">Total</span>
          </div>

          <div className="bg-white border-[#E8E0D7] border-t  ">
            {orderListLayout}
          </div>
        </div>
      ) : (
        // Grid Layout
        <div className="flex flex-col gap-6 bg-[#F8F5F1]">
          {orderGrid}
          {orderList.length > 0 ? "": <span className="flex justify-center items-center h-100">No Orders</span> }
        </div>
      )}

      {settlingOrder && (
        <PaymentModal
          mode="settle"
          cart={settlingOrder.order_items}
          itemCount={settlingItemCount}
          total={settlingOrder.total}
          orderNumber={settlingOrder.order_number}
          customerNote={settlingOrder.customer_note}
          initialDraft={DEFAULT_SETTLE_DRAFT}
          onConfirmPayment={(details) => void handleConfirmSettle(details)}
          onSubmitStaffOrder={() => void handleSettleAsStaff()}
          onClose={() => setSettlingOrder(null)}
        />
      )}
    </div>
  );
}
