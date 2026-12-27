import React from "react";
import { CiCirclePlus } from "react-icons/ci";

interface MenuItemProps {
  name: string;
  imageUrl? : string | null;
  price: number;
  onSelect: () => void;
}

function MenuItem(props : MenuItemProps) {
  return (
    <div className="`flex flex-col justify-between max-w-xl h-[13.7rem] shadow-md rounded-lg p-3`">
      <div className="w-auto h-[13.7rem]">
        {/* Top part of Menu item */}
        <div className="flex justify-center items-center text-gray-200 bg-[#F2ECE5]  h-[7.5rem] rounded-t-xl overflow-hidden">
          <img
            src={props.imageUrl ? props.imageUrl : "cup.svg"}
            className={props.imageUrl ? "w-35" : ""}
            decoding="sync"
          ></img>
        </div>

        {/* Second half */}
        <div className="flex flex-col justify-around w-full h-[6.19rem] bg-white rounded-b-xl px-[1rem]">
          <span className="justify-around w-auto h-auto">{props.name}</span>

          <div className="flex justify-between mb-3 text-3xl w-full">
            <span className="text-lg font-normal text-[#8B7B6E] ">
              {props.price.toLocaleString()}៛
            </span>
            <button className="" name={props.name} onClick={props.onSelect}>
              <CiCirclePlus />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuItem;
