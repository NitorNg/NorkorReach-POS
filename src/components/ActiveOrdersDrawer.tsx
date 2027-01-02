import React from "react";
import { FiCheck } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import { useTimeout } from "../hooks/useBrowser";
import type { Order } from "../types";
import { isPendingPaymentOrder } from "../utils/orders";
import ActiveOrderCard from "./ActiveOrderCard";

export type ActiveOrdersFilterTab = "all" | "active" | "pending" | "done";

interface ActiveOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  filter: ActiveOrdersFilterTab;
  onChangeFilter: (tab: ActiveOrdersFilterTab) => void;
  formatTime: (timestamp: string) => string;
  onToggleComplete: (orderID: string) => void;
  onEditNumber: (order: Order) => void;
  onPayOrder: (order: Order) => void;
  onUpdateNote: (orderId: string, note: string | null) => void;
  onClearCompleted?: () => void;
}

export default function ActiveOrdersDrawer({
  isOpen,
  onClose,
  orders = [],
  filter,
  onChangeFilter,
  formatTime,
  onToggleComplete,
  onEditNumber,
  onPayOrder,
  onUpdateNote,
  onClearCompleted,
}: ActiveOrdersDrawerProps) {
  const [pendingUndoOrder, setPendingUndoOrder] = React.useState<Order | null>(
    null
  );
  const [completionToast, setCompletionToast] = React.useState<string | null>(
    null
  );
  const { schedule: scheduleToastClear } = useTimeout();

  function handleDrawerClose() {
    setPendingUndoOrder(null);
    onClose();
  }

  const handleToggleCompleteRequest = React.useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.order_id === orderId);
      if (!target) return;

      if (!target.is_completed) {
        onToggleComplete(orderId);
        const label =
          target.order_number != null
            ? `Order #${String(target.order_number).padStart(2, "0")}`
            : "Order";
        setCompletionToast(`${label} completed successfully!`);
        scheduleToastClear(() => {
          setCompletionToast(null);
        }, 2500);
      } else {
        setPendingUndoOrder(target);
      }
    },
    [orders, onToggleComplete, scheduleToastClear]
  );

  const { unpaidOrders, activeOrders, servedUnpaidOrders, doneOrders } =
    React.useMemo(() => {
      const unpaid: Order[] = [];
      const active: Order[] = [];
      const servedUnpaid: Order[] = [];
      const doneWithTime: { order: Order; time: number }[] = [];

      for (const o of orders) {
        const pending = isPendingPaymentOrder(o);
        if (pending) {
          unpaid.push(o);
        }
        if (!o.is_completed) {
          active.push(o);
        } else if (pending) {
          servedUnpaid.push(o);
        } else {
          const ts = Date.parse(o.completed_at || o.created_at) || 0;
          doneWithTime.push({ order: o, time: ts });
        }
      }

      doneWithTime.sort((a, b) => b.time - a.time);
      return {
        unpaidOrders: unpaid,
        activeOrders: active,
        servedUnpaidOrders: servedUnpaid,
        doneOrders: doneWithTime.map((d) => d.order),
      };
    }, [orders]);

  return (
    <>
      <div
        onClick={handleDrawerClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-[#2B1F17]/35 transition-opacity duration-200 ease-out will-change-[opacity] ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />
      <div
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 bottom-0 z-40 w-[760px] max-w-[92vw] bg-[#F5F1EB] shadow-xl border-l border-[#E5DBD0] flex flex-col transform-gpu will-change-transform transition-transform duration-200 ease-out ${
          isOpen
            ? "translate-x-0 pointer-events-auto"
            : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="px-6 py-4 bg-white border-b border-[#EAE2D9] shrink-0 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold tracking-tight text-[#2B2119]">
            Active Orders
          </h3>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-xl p-1 bg-[#F2ECE5] text-xs">
              {(
                [
                  { id: "all", label: `All (${orders.length})`, green: false },
                  {
                    id: "active",
                    label: `Active (${activeOrders.length})`,
                    green: false,
                  },
                  {
                    id: "done",
                    label: `Completed (${doneOrders.length})`,
                    green: true,
                  },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      isActive
                        ? `bg-white font-semibold shadow-xs ${
                            tab.green ? "text-[#15803D]" : "text-[#2B2119]"
                          }`
                        : "text-[#7D6E61] font-medium hover:text-[#2B2119]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <span
                className="px-1.5 text-[#C9BDB0] select-none font-light"
                aria-hidden="true"
              >
                |
              </span>

              <button
                type="button"
                onClick={() => onChangeFilter("pending")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  filter === "pending"
                    ? "bg-white font-semibold shadow-xs text-[#2B2119]"
                    : unpaidOrders.length > 0
                      ? "text-[#B8413E] font-semibold hover:bg-white/60"
                      : "text-[#7D6E61] font-medium hover:text-[#2B2119]"
                }`}
              >
                {unpaidOrders.length > 0 && (
                  <span
                    className="w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold leading-none inline-flex items-center justify-center shrink-0"
                    aria-label="Has pending orders"
                  >
                    !
                  </span>
                )}
                <span>Pending ({unpaidOrders.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDrawerClose}
              className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
              aria-label="Close Active Orders"
            >
              <RxCross2 size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {filter === "all" && (
            <>
              <section className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6B5D] px-0.5">
                  In Progress ({activeOrders.length})
                </h4>

                {activeOrders.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeOrders.map((order) => (
                      <ActiveOrderCard
                        key={order.order_id}
                        order={order}
                        formatTime={formatTime}
                        onToggleComplete={handleToggleCompleteRequest}
                        onEditNumber={onEditNumber}
                        onPayOrder={onPayOrder}
                        onUpdateNote={onUpdateNote}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#DFD6CB] bg-white/70 py-10 text-center text-xs text-[#8B7B6E]">
                    No active orders right now
                  </div>
                )}
              </section>

              {servedUnpaidOrders.length > 0 && (
                <section className="space-y-3 pt-4 border-t border-[#E6DDD3]">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DC2626] px-0.5">
                    <span className="w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold leading-none inline-flex items-center justify-center">
                      !
                    </span>
                    <span>Pending Payment ({servedUnpaidOrders.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {servedUnpaidOrders.map((order) => (
                      <ActiveOrderCard
                        key={order.order_id}
                        order={order}
                        formatTime={formatTime}
                        onToggleComplete={handleToggleCompleteRequest}
                        onEditNumber={onEditNumber}
                        onPayOrder={onPayOrder}
                        onUpdateNote={onUpdateNote}
                      />
                    ))}
                  </div>
                </section>
              )}

              {doneOrders.length > 0 && (
                <section className="space-y-3 pt-4 border-t border-[#E6DDD3]">
                  <div className="flex items-center justify-between px-0.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                      Completed ({doneOrders.length})
                    </h4>
                    {onClearCompleted && (
                      <button
                        type="button"
                        onClick={onClearCompleted}
                        className="text-xs font-semibold text-[#8B7B6E] hover:text-[#2B2119] transition cursor-pointer"
                      >
                        Clear completed
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {doneOrders.map((order) => (
                      <ActiveOrderCard
                        key={order.order_id}
                        order={order}
                        formatTime={formatTime}
                        onToggleComplete={handleToggleCompleteRequest}
                        onEditNumber={onEditNumber}
                        onPayOrder={onPayOrder}
                        onUpdateNote={onUpdateNote}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {filter === "active" &&
            (activeOrders.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeOrders.map((order) => (
                  <ActiveOrderCard
                    key={order.order_id}
                    order={order}
                    formatTime={formatTime}
                    onToggleComplete={handleToggleCompleteRequest}
                    onEditNumber={onEditNumber}
                    onPayOrder={onPayOrder}
                    onUpdateNote={onUpdateNote}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#8B7B6E]">
                All orders are completed!
              </div>
            ))}

          {filter === "pending" &&
            (unpaidOrders.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {unpaidOrders.map((order) => (
                  <ActiveOrderCard
                    key={order.order_id}
                    order={order}
                    formatTime={formatTime}
                    onToggleComplete={handleToggleCompleteRequest}
                    onEditNumber={onEditNumber}
                    onPayOrder={onPayOrder}
                    onUpdateNote={onUpdateNote}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#8B7B6E]">
                No pending orders!
              </div>
            ))}

          {filter === "done" &&
            (doneOrders.length > 0 ? (
              <div className="space-y-3">
                {onClearCompleted && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onClearCompleted}
                      className="text-xs font-semibold text-[#8B7B6E] hover:text-[#2B2119] cursor-pointer"
                    >
                      Clear completed
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {doneOrders.map((order) => (
                    <ActiveOrderCard
                      key={order.order_id}
                      order={order}
                      formatTime={formatTime}
                      onToggleComplete={handleToggleCompleteRequest}
                      onEditNumber={onEditNumber}
                      onPayOrder={onPayOrder}
                      onUpdateNote={onUpdateNote}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#8B7B6E]">
                No completed orders yet.
              </div>
            ))}
        </div>

        {completionToast && (
          <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-50">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2B2119] text-white text-xs font-medium shadow-lg whitespace-nowrap">
              <span className="w-5 h-5 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <FiCheck size={12} strokeWidth={3} />
              </span>
              <span>{completionToast}</span>
            </div>
          </div>
        )}
      </div>

      {isOpen && pendingUndoOrder && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setPendingUndoOrder(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/40 backdrop-blur-[1px] p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] bg-white rounded-2xl shadow-2xl border border-[#E5DBD0] p-6 space-y-4"
          >
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-[#2B2119]">
                Undo Completed Order?
              </h4>
              <p className="text-sm text-[#7A6B5D]">
                Move{" "}
                {pendingUndoOrder.order_number != null
                  ? `Order #${String(pendingUndoOrder.order_number).padStart(2, "0")}`
                  : "this order"}{" "}
                back to active orders?
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingUndoOrder(null)}
                className="h-10 px-4 rounded-xl border border-[#E5DDD3] text-sm font-medium text-[#7A6B5D] hover:bg-[#FAF7F3] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleComplete(pendingUndoOrder.order_id);
                  setPendingUndoOrder(null);
                }}
                className="h-10 px-4 rounded-xl bg-[#6B4A35] hover:bg-[#583B29] text-sm font-semibold text-white transition cursor-pointer"
              >
                Undo Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
