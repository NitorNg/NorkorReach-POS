import React from "react";

function MenuItem(props) {
  return (
  <div className="flex flex-col justify-between w-60 h-40 border border-black rounded-md p-3">
    <div className="flex justify-between">
      <span>{props.name}</span>
      <span>${props.price}</span>
    </div>
    <div className="flex justify-end">
      <button
        className="flex justify-center border border-black p-1.5 rounded-md w-30 h-8"
        name={props.name}
        onClick={() =>
          props.handleClick({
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
