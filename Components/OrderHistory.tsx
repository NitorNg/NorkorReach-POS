import React from "react";
import Sidebar from "./Sidebar";
import { GiHamburgerMenu } from "react-icons/gi";
import Datepicker from "react-tailwindcss-datepicker";
import { HiOutlineRefresh } from "react-icons/hi";
import { useOutletContext } from "react-router-dom";
import type { OutletContextType } from "./Layout";
import { parseOrderItemDisplay } from "../src/utils/orderItemFormat";

export default function OrderHistory() {

  const {orderState} = useOutletContext<OutletContextType>()
  const [isOpen, setIsOpen] = React.useState(false);
  const [listShown, setListShown] = React.useState(false);
  const {
    range,
    setRange,
    orderList,
    orderListFormatted,
    formatTime,
    isRefetch,
    refetch,
  } = orderState;
  /*
  OrderDisplay Cards
  */

  const orderGrid = orderListFormatted.map((order) => {
    return (
      <div className="flex flex-col gap-3">
        <div key={order[0]} className="font-bold ">{order[0]}</div>
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(380px,1fr))] gap-5 w-full bg-[#F8F5F1] text-[#2B2119]">
          {order[1].map((order, index, arr ) => {
            return (
              <div
                key={order.order_id}
                className="border-[1px] border-[#E8E0D7] rounded-xl max-w-6xl h-auto p-4 bg-white text-[#2B2119] px-6 "
              >
                {/* First Part */}
                <div className="border-b border-[#E8E0D7] ">
                  <div className="font-semibold text-lg ">Order #{arr.length - index}</div>
                  <div className="text-[#8B7B6E] font-[1.5rem]">
                    {formatTime(order.created_at)}
                  </div>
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
                <div className="flex justify-between mt-4">
                  Total{" "}
                  <span className="font-semibold text-xl text-[#2B2119] ">
                    {order.total.toLocaleString()}៛
                  </span>
                </div>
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
      <div className="">
        <div className="flex pl-[1.5rem] items-center h-[3rem] font-bold bg-[#F7F5F1] " key={order[0]}>{order[0]}</div>
        <div>
          {order[1].map((order, index, arr) => {
            return (
              <div
              key={index}
              className="flex w-full p-4 px-6 rounded border-b border-[#E8E0D7] border-t "
            >
              {/* Order */}
              <div className="w-20 font-[600] whitespace-nowrap ">Order #{arr.length - index}</div>
              {/* Time */}
              <div className="mx-15 whitespace-nowrap text-[#8B7B6E]">
                {formatTime(order.created_at)}
              </div>
              {/* Items */}
              <div className="flex gap-3 overflow-x-auto w-[45rem] whitespace-nowrap ">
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
              {/* Total */}
              <div className="ml-auto font-bold text-[1.125rem] whitespace-nowrap  ">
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
          <div className="flex w-full p-4 px-6 text-[#8B7B6E]">
            <span className="w-20">Order</span>
            <span className="mx-10">Time</span>
            <span>Items</span>
            <span className="ml-auto">Total</span>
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
    </div>
  );
}
