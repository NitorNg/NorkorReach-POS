import React from "react";
import type { MenuItems } from "../types";

interface MenuItemProps {
  item: MenuItems;
  isActive?: boolean;
  onSelect: (item: MenuItems) => void;
}

const MenuItem = React.memo(function MenuItem({
  item,
  isActive,
  onSelect,
}: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`w-full text-left max-w-xl h-[13.7rem] shadow-md rounded-xl overflow-hidden cursor-pointer select-none transform-gpu will-change-transform transition-transform duration-100 ease-out active:translate-y-[5px] active:scale-[0.975] ${
        isActive ? "ring-2 ring-[#6B4A35]" : ""
      }`}
    >
      <div className="w-auto h-[13.7rem]">
        <div className="flex justify-center items-center text-gray-200 bg-[#F2ECE5] h-[7.5rem] rounded-t-xl overflow-hidden">
          <img
            src={item.url ? item.url : "cup.svg"}
            alt={item.name}
            className={item.url ? "w-35 max-h-full object-contain" : ""}
            decoding="async"
          />
        </div>

        <div className="flex flex-col justify-around w-full h-[6.19rem] bg-white rounded-b-xl px-[1rem]">
          <span className="justify-around w-auto h-auto text-[#2B2119]">
            {item.name}
          </span>

          <div className="flex justify-between mb-3 w-full">
            <span className="text-lg font-normal text-[#8B7B6E]">
              {item.price.toLocaleString()}៛
            </span>
          </div>
        </div>
      </div>
    </button>
  );
});

export default MenuItem;
