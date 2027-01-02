import { FiMinus, FiPlus } from "react-icons/fi";
import { GoTrash } from "react-icons/go";
import { HiOutlineClipboardList } from "react-icons/hi";
import type { CartItem } from "../types";
import { parseOrderItemDisplay } from "../utils/orderItemFormat";

interface CartProps {
  cart: CartItem[];
  onAdd: (items: CartItem) => void;
  onRemove: (items: CartItem) => void;
  onOpenOrders: () => void;
  activeOrderCount: number;
  handleClear: () => void;
  sum: number;
  orderSuccess: boolean;
  isLoading: boolean;
  orderError: boolean;
  handleConfirm: () => void;
}

function Cart(props: CartProps) {
  const LiveCart = props.cart.map((items) => {
    const { displayName, shotLabel, sweetnessLabel } =
      parseOrderItemDisplay(items);
    const hasModifiers = Boolean(shotLabel || sweetnessLabel);
    const lineTotal = items.price * items.quantity;
    return (
      <div
        key={`${items.id}-${items.sugar}-${items.sweetener ?? "Regular"}-${items.extraShots ?? 0}`}
        className="px-4 py-3 border-b border-[#EFE8DF]"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-[17px] font-medium text-[#2B2119] truncate">
            {displayName}
          </div>
          <div className="text-[17px] font-semibold text-[#2B2119] tabular-nums shrink-0">
            {lineTotal.toLocaleString()}៛
          </div>
        </div>

        <div className="mt-1 flex items-start justify-between gap-3">
          {hasModifiers ? (
            <div className="pl-2.5 border-l-2 border-[#E2D8CE] space-y-0.5 text-sm text-[#8B7B6E] leading-snug min-w-0">
              {shotLabel && <div className="truncate">{shotLabel}</div>}
              {sweetnessLabel && (
                <div className="truncate">{sweetnessLabel}</div>
              )}
            </div>
          ) : (
            <span />
          )}

          <div className="inline-flex items-center justify-between w-[6.75rem] h-9 px-1 rounded-full border border-[#D8CEC3] shrink-0">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => props.onRemove(items)}
              className="w-[30px] h-[30px] rounded-full text-[#5C4E43] hover:text-[#2B2119] hover:bg-[#F4EFEA] active:scale-95 flex items-center justify-center transition cursor-pointer"
            >
              <FiMinus size={14} strokeWidth={2.4} />
            </button>
            <span className="text-sm font-semibold text-[#2B2119] tabular-nums">
              {items.quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => props.onAdd(items)}
              className="w-[30px] h-[30px] rounded-full text-[#5C4E43] hover:text-[#2B2119] hover:bg-[#F4EFEA] active:scale-95 flex items-center justify-center transition cursor-pointer"
            >
              <FiPlus size={14} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    );
  });

  return (
    <div className="border border-gray-200 p-2 w-[360px] bg-white h-screen overflow-hidden">
      <div className="py-7 flex justify-between items-center pr-5">
        <div className="flex items-center gap-2.5 pl-4">
          <h1 className="font-[500] text-[1.375rem] text-[#2B2119]">
            Current Order
          </h1>
          <button
            type="button"
            onClick={props.onOpenOrders}
            title="Active Orders"
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-[#FAF7F3] border border-[#E5DBD0] text-[#2B2119] hover:border-[#6B4A35] active:scale-95 transition cursor-pointer"
          >
            <HiOutlineClipboardList size={16} className="text-[#6B4A35]" />
            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#B4532A] text-white font-bold text-xs flex items-center justify-center tabular-nums">
              {props.activeOrderCount ?? 0}
            </span>
          </button>
        </div>
        <button
          className="text-red-700 text-xl cursor-pointer"
          onClick={props.handleClear}
        >
          <GoTrash />
        </button>
      </div>

      <div className="h-3/4 overflow-y-auto">{LiveCart}</div>

      <div className="flex flex-col items-start w-full h-20 mr-auto gap-1">
        <div className="flex justify-between w-[80%]">
          <span className="pl-4 text-xl text-gray-800 flex font-light">
            Total{" "}
          </span>
          <span className="pl-4 font-[500] text-[1.75rem] text-[#2B2119] flex">
            {props.sum.toLocaleString()}៛
          </span>
        </div>

        {props.orderSuccess ? (
          ""
        ) : (
          <div className="space-x-2 flex self-center">
            <button
              className={`rounded-lg w-[18.94rem] h-[3.38rem] bg-[#6B4A35] text-white ${props.cart.length <= 0 ? "opacity-[90%] disabled" : ""}`}
              onClick={props.handleConfirm}
            >
              Confirm
            </button>
            {props.isLoading && (
              <div className="w-5 h-5 border-2 border-gray-200 rounded-full border-t-black animate-spin ease-in-out" />
            )}
            {props.orderError && <span className="text-red"> No Items</span>}
          </div>
        )}

        {props.orderSuccess && (
          <span className="self-center pr-8">Order Successful!</span>
        )}
      </div>
    </div>
  );
}

export default Cart;
