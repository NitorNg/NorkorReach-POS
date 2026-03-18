import React from "react";

function MenuItem(props) {
  return (
    <div>
      {props.name}
      <button
        name={props.name}
        onClick={() =>
          props.handleClick({
            name: props.name,
            quantity: props.quantity,
            price: props.price,
          })
        }
      >
        Add to cart
      </button>
    </div>
  );
}

export default MenuItem;
