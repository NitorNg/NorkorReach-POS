import type React from "react";
import type { CartItem, OrderItem } from "../types";
import { parseOrderItemDisplay } from "../utils/orderItemFormat";
import { USD_TO_KHR } from "../utils/payment";

export type ReceiptLineItem = CartItem | OrderItem;

interface ThermalReceiptProps {
  items: readonly ReceiptLineItem[];
  itemCount: number;
  total: number;
  subtitle: string;
  subtitleHighlight?: boolean;
  footer?: React.ReactNode;
}

export default function ThermalReceipt({
  items,
  itemCount,
  total,
  subtitle,
  subtitleHighlight = false,
  footer,
}: ThermalReceiptProps) {
  const totalUsdLabel = `$${(total / USD_TO_KHR).toFixed(2)}`;

  return (
    <div className="flex items-center justify-center p-7 sm:p-9 bg-[#EFEAE2] border-b md:border-b-0 md:border-r border-[#E2D9CE]">
      <div className="w-full max-w-[300px]">
        <div className="receipt-paper border border-[#E5DDD3] rounded-t-[4px] px-5 py-5 text-[#2B2119] space-y-4">
          <div className="text-center pb-3 border-b border-dashed border-[#D8CEC3] space-y-1">
            <img
              src="/logo-banner.png"
              alt="NorkorReach Coffee"
              className="h-12 w-auto mx-auto object-contain mix-blend-multiply"
            />
            <div
              className={`text-xs tabular-nums ${
                subtitleHighlight
                  ? "font-semibold text-[#6B4A35]"
                  : "text-[#8B7B6E]"
              }`}
            >
              {subtitle}
            </div>
          </div>

          <div className="space-y-2.5 text-xs max-h-[210px] overflow-y-auto pr-1">
            {items.map((item, idx) => {
              const { displayName, shotLabel, sweetnessLabel } =
                parseOrderItemDisplay(item);
              const mods = [shotLabel, sweetnessLabel]
                .filter(Boolean)
                .join(", ");
              return (
                <div key={`${item.name}-${idx}`}>
                  <div className="flex justify-between gap-2 font-semibold text-[13px]">
                    <span className="min-w-0 break-words">
                      {item.quantity}x {displayName}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {(item.price * item.quantity).toLocaleString()}៛
                    </span>
                  </div>
                  {mods && (
                    <div className="pl-2.5 mt-0.5 text-xs text-[#8B7B6E] border-l border-[#E2D8CE] ml-1">
                      {mods}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-dashed border-[#D8CEC3] space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider font-semibold text-[#8B7B6E]">
                Total Due
              </span>
              <span className="text-xl font-bold tabular-nums text-[#2B2119]">
                {total.toLocaleString()}៛
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#8B7B6E] tabular-nums">
              <span>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
              <span>{totalUsdLabel} USD</span>
            </div>
          </div>

          {footer}
        </div>
        <div className="receipt-sawtooth" />
      </div>
    </div>
  );
}
