import React from "react";

interface MenuItemProps {
  name: string;
  imageUrl?: string | null;
  price: number;
  isActive?: boolean;
  onSelect: () => void;
}

function MenuItem(props: MenuItemProps) {
  const [isDrooping, setIsDrooping] = React.useState(false);

  function handleCardClick() {
    setIsDrooping(true);
    props.onSelect();
  }

  return (
    <button
      type="button"
      onClick={handleCardClick}
      onAnimationEnd={() => setIsDrooping(false)}
      className={`w-full text-left max-w-xl h-[13.7rem] shadow-md rounded-xl overflow-hidden cursor-pointer select-none transition-all duration-150 active:translate-y-[4px] active:scale-[0.98] ${
        isDrooping ? "animate-menu-droop" : ""
      } ${props.isActive ? "ring-2 ring-[#6B4A35]" : "hover:shadow-lg"}`}
    >
      <div className="w-auto h-[13.7rem]">
        {/* Top part of Menu item */}
        <div className="flex justify-center items-center text-gray-200 bg-[#F2ECE5] h-[7.5rem] rounded-t-xl overflow-hidden">
          <img
            src={props.imageUrl ? props.imageUrl : "cup.svg"}
            alt={props.name}
            className={props.imageUrl ? "w-35 max-h-full object-contain" : ""}
            decoding="sync"
          />
        </div>

        {/* Second half */}
        <div className="flex flex-col justify-around w-full h-[6.19rem] bg-white rounded-b-xl px-[1rem]">
          <span className="justify-around w-auto h-auto text-[#2B2119]">
            {props.name}
          </span>

          <div className="flex justify-between mb-3 w-full">
            <span className="text-lg font-normal text-[#8B7B6E]">
              {props.price.toLocaleString()}៛
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default MenuItem;
