import React from "react";
import { RxCross2 } from "react-icons/rx";
import ActiveOrderCard from "./ActiveOrderCard";

interface OrderItem {
  name: string;
  quantity: number;
  sugar?: number | null;
}

interface Order {
  order_number: number;
  order_items: OrderItem[];
  is_completed: boolean;
  order_id: string;
  created_at: string;
  total: number;
}

interface ActiveOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  formatTime: (timestamp: string) => string;
  onToggleComplete: (orderID: string) => void;
  onEditNumber: (order: Order) => void;
  onClearCompleted?: () => void;
}

export default function ActiveOrdersDrawer({
  isOpen,
  onClose,
  orders = [],
  formatTime,
  onToggleComplete,
  onEditNumber,
  onClearCompleted,
} : ActiveOrdersDrawerProps) {

  type FilterTab = "all" | "active" | "done"
  const [filter, setFilter] = React.useState<FilterTab>("all") ; // "all" | "active" | "done"

  const activeOrders = orders.filter((o) => !o.is_completed);
  const doneOrders = orders.filter((o) => o.is_completed);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-40 flex justify-end bg-[#2B1F17]/35 transition-opacity duration-200 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[760px] max-w-[92vw] h-full bg-[#F5F1EB] shadow-2xl border-l border-[#E5DBD0] flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Single-Row Header */}
        <div className="px-6 py-4 bg-white border-b border-[#EAE2D9] shrink-0 flex items-center justify-between gap-4">
          <h3 className="text-xl font-bold tracking-tight text-[#2B2119]">
            Active Orders
          </h3>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-xl p-1 bg-[#F2ECE5] text-xs">
              {([
                { id: "all", label: `All (${orders.length})`, green: false},
                { id: "active", label: `Active (${activeOrders.length})`, green: false},
                { id: "done", label: `Completed (${doneOrders.length})`, green: true },
              ] as const).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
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
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
              aria-label="Close Active Orders"
            >
              <RxCross2 size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Cards */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {filter === "all" && (
            <>
              <section className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6B5D] px-0.5">
                  In Progress · {activeOrders.length}
                </h4>

                {activeOrders.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeOrders.map((order) => (
                      <ActiveOrderCard
                        key={order.order_id}
                        order={order}
                        formatTime={formatTime}
                        onToggleComplete={onToggleComplete}
                        onEditNumber={onEditNumber}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#DFD6CB] bg-white/70 py-10 text-center text-xs text-[#8B7B6E]">
                    No active orders right now
                  </div>
                )}
              </section>

              {doneOrders.length > 0 && (
                <section className="space-y-3 pt-4 border-t border-[#E6DDD3]">
                  <div className="flex items-center justify-between px-0.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                      Completed · {doneOrders.length}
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
                        onToggleComplete={onToggleComplete}
                        onEditNumber={onEditNumber}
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
                    onToggleComplete={onToggleComplete}
                    onEditNumber={onEditNumber}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#8B7B6E]">
                All orders are completed!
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
                      onToggleComplete={onToggleComplete}
                      onEditNumber={onEditNumber}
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
      </div>
    </div>
  );
}
