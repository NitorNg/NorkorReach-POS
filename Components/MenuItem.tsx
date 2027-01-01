import React from "react";
import type { MenuItems } from "../src/types";

interface MenuItemProps {
  item: MenuItems;
  isActive?: boolean;
  onSelect: (item: MenuItems) => void;
}

const MIN_PRESS_MS = 95;

const MenuItem = React.memo(function MenuItem({
  item,
  isActive,
  onSelect,
}: MenuItemProps) {
  const [isPressed, setIsPressed] = React.useState(false);
  const pressStartRef = React.useRef<number>(0);
  const releaseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  React.useEffect(() => {
    return () => {
      if (releaseTimerRef.current) clearTimeout(releaseTimerRef.current);
    };
  }, []);

  function handlePointerDown() {
    if (releaseTimerRef.current) {
      clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
    }
    pressStartRef.current = performance.now();
    setIsPressed(true);
  }

  function handlePointerRelease() {
    const elapsed = performance.now() - pressStartRef.current;
    const remaining = MIN_PRESS_MS - elapsed;
    if (remaining <= 0) {
      setIsPressed(false);
    } else {
      if (releaseTimerRef.current) clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = setTimeout(() => {
        setIsPressed(false);
      }, remaining);
    }
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerRelease}
      onPointerLeave={handlePointerRelease}
      onPointerCancel={handlePointerRelease}
      onClick={() => onSelect(item)}
      className={`w-full text-left max-w-xl h-[13.7rem] shadow-md rounded-xl overflow-hidden cursor-pointer select-none transform-gpu will-change-transform transition-transform duration-100 ease-out ${
        isPressed
          ? "translate-y-[5px] scale-[0.975]"
          : "translate-y-0 scale-100"
      } ${isActive ? "ring-2 ring-[#6B4A35]" : ""}`}
    >
      <div className="w-auto h-[13.7rem]">
        {/* Top part of Menu item */}
        <div className="flex justify-center items-center text-gray-200 bg-[#F2ECE5] h-[7.5rem] rounded-t-xl overflow-hidden">
          <img
            src={item.url ? item.url : "cup.svg"}
            alt={item.name}
            className={item.url ? "w-35 max-h-full object-contain" : ""}
            decoding="async"
          />
        </div>

        {/* Second half */}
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
