import React from "react";
import { FiCheck, FiEdit2 } from "react-icons/fi";
import type { Order } from "../types";
import { parseOrderItemDisplay } from "../utils/orderItemFormat";
import { isPendingPaymentOrder } from "../utils/orders";

interface ActiveOrderCardProps {
  order: Order;
  formatTime?: (timestamp: string) => string;
  onToggleComplete: (orderId: string) => void;
  onEditNumber: (order: Order) => void;
  onPayOrder?: (order: Order) => void;
  onUpdateNote?: (orderId: string, note: string | null) => void;
}

function getElapsedLabel(createdAt?: string | null) {
  if (!createdAt) return "";
  const mins = Math.max(
    0,
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
  );
  return mins === 0 ? "Just now" : `${mins}m ago`;
}

function getShortPaymentLabel(order: Order): string | null {
  if (!order.payment_method || order.payment_method === "pending") return null;
  if (order.payment_method === "staff") return "Staff";
  if (order.payment_method === "cash") return "Cash";
  if (order.payment_method === "qr") {
    if (order.qr_bank === "aba") return "ABA QR";
    if (order.qr_bank === "acleda") return "ACLEDA QR";
    return "QR";
  }
  if (order.payment_method === "mixed") {
    if (order.payments && order.payments.length > 0) {
      return `Mixed (${order.payments.length} splits)`;
    }
    const bank =
      order.qr_bank === "aba"
        ? "ABA"
        : order.qr_bank === "acleda"
          ? "ACLEDA"
          : "QR";
    return `Mixed (${bank})`;
  }
  return null;
}

const ActiveOrderCard = React.memo(function ActiveOrderCard({
  order,
  formatTime,
  onToggleComplete,
  onEditNumber,
  onPayOrder,
  onUpdateNote,
}: ActiveOrderCardProps) {
  const [editingNote, setEditingNote] = React.useState(false);
  const [noteDraft, setNoteDraft] = React.useState(order.customer_note ?? "");

  const numFormatted =
    order.order_number != null
      ? String(order.order_number).padStart(2, "0")
      : null;
  const isDone = Boolean(order.is_completed);
  const isPending = isPendingPaymentOrder(order);
  const elapsed = getElapsedLabel(order.created_at);
  const timeStr = formatTime ? formatTime(order.created_at) : "";
  const paymentLabel = getShortPaymentLabel(order);

  function handleStartEditNote() {
    setNoteDraft(order.customer_note ?? "");
    setEditingNote(true);
  }

  function handleSaveNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onUpdateNote?.(order.order_id, noteDraft);
    setEditingNote(false);
  }

  function handleCancelNote() {
    setNoteDraft(order.customer_note ?? "");
    setEditingNote(false);
  }

  return (
    <article
      className={`relative rounded-2xl border transition-colors overflow-hidden flex flex-col justify-between ${
        isDone
          ? "border-[#D8E5DC] border-l-[6px] border-l-[#16A34A] bg-[#FAFCFA]"
          : "border-[#E5DBD0] bg-white shadow-[0_1px_3px_rgba(43,33,25,0.05)] hover:border-[#C7B8A8]"
      }`}
    >
      {/* Header */}
      <div
        className={`px-5 pt-4 pb-3.5 border-b flex items-center justify-between gap-3 ${
          isDone ? "border-[#E7EFE9]" : "border-[#F0E9E1]"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditNumber(order);
            }}
            title="Assign or change Order Number"
            className={`h-11 px-3.5 rounded-xl border flex items-center gap-0.5 font-bold text-lg tabular-nums transition shrink-0 cursor-pointer hover:brightness-95 active:scale-95 ${
              isDone
                ? "bg-[#E7F6EC] text-[#15803D] border-[#C6EBD1]"
                : numFormatted
                  ? "bg-[#B4532A] text-white border-[#B4532A]"
                  : "bg-[#FDF6EC] text-[#9A5B13] border-dashed border-[#D6A66B] hover:bg-[#FAECD7]"
            }`}
          >
            <span className="text-sm opacity-75 font-semibold">#</span>
            <span>{numFormatted ?? "Set"}</span>
          </button>

          <div className="min-w-0">
            <div
              className={`text-base font-semibold leading-tight tracking-tight truncate ${
                isDone ? "text-[#6B7280] line-through" : "text-[#2B2119]"
              }`}
            >
              {numFormatted ? `Order #${numFormatted}` : "No Number"}
            </div>
            <div
              className={`text-xs leading-tight mt-1 tabular-nums ${
                isDone ? "text-[#15803D] font-medium" : "text-[#8B7B6E]"
              }`}
            >
              {isDone ? (
                <>Served{timeStr ? ` (${timeStr})` : ""}</>
              ) : (
                <>
                  {elapsed}
                  {timeStr ? ` (${timeStr})` : ""}
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(order.order_id);
          }}
          title={isDone ? "Undo completion" : "Mark order completed"}
          className={`active:scale-95 transition flex items-center justify-center shrink-0 cursor-pointer ${
            isDone
              ? "w-10 h-10 rounded-full bg-[#16A34A] text-white hover:bg-[#15803D]"
              : "w-11 h-11 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] hover:bg-[#16A34A] hover:text-white hover:border-[#16A34A]"
          }`}
        >
          <FiCheck size={isDone ? 20 : 22} strokeWidth={2.8} />
        </button>
      </div>

      {/* Items */}
      <div
        className={`px-5 py-4 space-y-3 flex-1 min-h-[112px] ${
          isDone ? "opacity-60" : ""
        }`}
      >
        {(order.order_items || []).map((item, idx) => {
          const { displayName, shotLabel, sweetnessLabel } =
            parseOrderItemDisplay(item);
          return (
            <div key={`${item.name}-${idx}`} className="flex items-start gap-3">
              <span
                className={`w-7 text-sm font-bold tabular-nums shrink-0 pt-0.5 ${
                  isDone ? "text-[#15803D]" : "text-[#B4532A]"
                }`}
              >
                {item.quantity}×
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#2B2119] leading-snug">
                  {displayName}
                </div>
                {(shotLabel || sweetnessLabel) && (
                  <div
                    className={`flex flex-wrap items-center gap-1.5 text-xs mt-0.5 ${
                      isDone ? "text-[#6B7280]" : "text-[#8B7B6E]"
                    }`}
                  >
                    {shotLabel && (
                      <span
                        className={`px-1.5 py-0.5 rounded font-medium ${
                          isDone
                            ? "bg-[#E7EFE9] text-[#4B5563]"
                            : "bg-[#F2ECE5] text-[#6B4A35]"
                        }`}
                      >
                        {shotLabel}
                      </span>
                    )}
                    {sweetnessLabel && <span>{sweetnessLabel}</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Note Row: Below Items, Above Total (Pending orders) */}
      {isPending && onUpdateNote && (
        <div
          className={`px-5 py-2 border-t ${
            isDone
              ? "border-[#E7EFE9] bg-white/70"
              : "border-[#F0E9E1] bg-white"
          }`}
        >
          {editingNote ? (
            <form
              onSubmit={handleSaveNote}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                autoFocus
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Who hasn't paid yet?"
                maxLength={80}
                className="flex-1 min-w-0 h-7 px-2 rounded-md border border-[#6B4A35] bg-white text-xs text-[#2B2119] placeholder:text-[#9A8C80] focus:outline-none"
              />
              <button
                type="submit"
                className="h-7 px-2.5 rounded-md bg-[#6B4A35] hover:bg-[#583B29] text-white text-[11px] font-semibold transition cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={handleCancelNote}
                className="h-7 px-2 rounded-md border border-[#E5DDD3] text-[11px] text-[#8B7B6E] hover:text-[#2B2119] transition cursor-pointer"
              >
                ✕
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              {order.customer_note ? (
                <>
                  <span
                    className="text-[#2B2119] font-medium truncate"
                    title={order.customer_note}
                  >
                    <span className="text-[#8B7B6E] font-normal mr-1">
                      Note:
                    </span>
                    {order.customer_note}
                  </span>
                  <button
                    type="button"
                    onClick={handleStartEditNote}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-[#6B4A35] hover:bg-[#F2ECE5] transition cursor-pointer shrink-0"
                  >
                    <FiEdit2 size={10} />
                    <span>Edit</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-[#9A8C80]">No note</span>
                  <button
                    type="button"
                    onClick={handleStartEditNote}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#E5DDD3] bg-[#FAF7F3] hover:border-[#6B4A35] text-[11px] font-medium text-[#6B4A35] transition cursor-pointer shrink-0"
                  >
                    <FiEdit2 size={10} />
                    <span>Note</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer: Total & Pay / Payment Method */}
      <div
        className={`px-5 py-3 border-t flex items-center justify-between gap-3 ${
          isDone
            ? "bg-[#F3F8F4] border-[#E7EFE9]"
            : "bg-[#FAF7F3] border-[#F0E9E1]"
        }`}
      >
        <div className="flex items-baseline gap-2 min-w-0">
          <span
            className={`text-sm font-medium ${
              isDone ? "text-[#6B7280]" : "text-[#8B7B6E]"
            }`}
          >
            Total
          </span>
          <span
            className={`text-lg font-semibold tabular-nums ${
              isDone ? "text-[#4B5563]" : "text-[#2B2119]"
            }`}
          >
            {(order.total || 0).toLocaleString()}៛
          </span>
        </div>

        {isPending && onPayOrder ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPayOrder(order);
            }}
            className="h-9 px-4 rounded-xl bg-[#6B4A35] hover:bg-[#583B29] active:scale-95 text-white text-xs font-semibold transition cursor-pointer shrink-0"
          >
            Pay
          </button>
        ) : paymentLabel ? (
          <span className="text-xs font-medium text-[#8B7B6E] shrink-0">
            {paymentLabel}
          </span>
        ) : null}
      </div>
    </article>
  );
});

export default ActiveOrderCard;
