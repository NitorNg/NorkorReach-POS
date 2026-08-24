import React from "react";
import { CiCirclePlus } from "react-icons/ci";

function MenuItem(props) {
  return (
  <div className="`flex flex-col justify-between w-44 h-82 border border-gray-200 rounded-lg p-3`">
      <div className="">
        <div className="pt-50 text-gray-200">
            <hr></hr>
        </div>
        
        <div className="flex ml-2 flex-row justify-around w-13/14 ">

          <div className="flex flex-col justify-around w-full h-34">
            <span>{props.name}</span>
            <span className="text-lg">${props.price}</span>
          </div>

          <div className="self-end mb-3 text-3xl ">
            <button
              className=""

              name={props.name}

              onClick={() =>
                props.handleClick({
                  id:props.id,
                  name: props.name,
                  quantity: props.quantity,
                  price: props.price,
                })
              }
            >
              <CiCirclePlus />
            </button>
          </div>

        </div>
      </div>
  </div>
  );
}

export default MenuItem;
