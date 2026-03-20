import React from "react";

function MenuItem(props) {
  return (
  <div className="flex flex-col justify-between w-auto h-45 border border-black rounded-lg p-3">
    <div className="flex justify-between">
      <span>{props.name}</span>
      <span>${props.price}</span>
    </div>
    <div className="flex justify-end">
    <hr className="w-1/2 mx-2.5 mt-5 border-black" />
      <button
        className="flex justify-center  p-1.5 rounded-md w-30 h-8"
        name={props.name}
        onClick={() =>
          props.handleClick({
            key:props.key,
            name: props.name,
            quantity: props.quantity,
            price: props.price,
          })
        }
      >
        Add to Cart
      </button>
    </div>
  </div>
  );
}

export default MenuItem;
