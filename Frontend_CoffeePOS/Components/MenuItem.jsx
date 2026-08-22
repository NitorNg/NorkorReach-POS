import React from "react";
import { CiCirclePlus } from "react-icons/ci";

function MenuItem(props) {
  return (
  <div className="`flex flex-col justify-between w-44 h-82 border border-gray-200 rounded-lg p-3`">
      <div className="">
        <div className="pt-41">
            <hr></hr>
        </div>
        
        <div className="flex flex-row">

          <div className="flex flex-col w-1/2">
            <span>{props.name}</span>
            <span>${props.price}</span>
          </div>

          <div className="w-1/2">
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
