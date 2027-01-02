import { describe, expect, it } from "vitest";
import type { CartItem } from "../../types";
import {
  addItemToCart,
  calculateCartItemCount,
  calculateCartTotal,
  decrementCartLine,
  incrementCartLine,
  isSameCartLine,
} from "../cart";

const BASE_LATTE: CartItem = {
  id: "p1",
  name: "Iced Latte",
  price: 8000,
  quantity: 1,
  sugar: 100,
};

describe("cart utilities", () => {
  it("treats lines with identical id, sugar, shots, and sweetener as the same line", () => {
    expect(
      isSameCartLine(BASE_LATTE, {
        ...BASE_LATTE,
        extraShots: 0,
        sweetener: "Regular",
      })
    ).toBe(true);

    expect(
      isSameCartLine(BASE_LATTE, { ...BASE_LATTE, sugar: 50 })
    ).toBe(false);

    expect(
      isSameCartLine(BASE_LATTE, { ...BASE_LATTE, extraShots: 1, price: 10000 })
    ).toBe(false);

    expect(
      isSameCartLine(BASE_LATTE, { ...BASE_LATTE, sweetener: "Caramel" })
    ).toBe(false);
  });

  it("never mutates input arrays and removes lines cleanly when quantity hits 0", () => {
    const initial = Object.freeze([Object.freeze({ ...BASE_LATTE })]);

    const incremented = addItemToCart(initial, { ...BASE_LATTE });
    expect(incremented).toHaveLength(1);
    expect(incremented[0].quantity).toBe(2);
    expect(initial[0].quantity).toBe(1);

    const plusOne = incrementCartLine(Object.freeze(incremented), BASE_LATTE);
    expect(plusOne[0].quantity).toBe(3);

    const afterTwoDec = decrementCartLine(
      decrementCartLine(plusOne, BASE_LATTE),
      BASE_LATTE
    );
    expect(afterTwoDec[0].quantity).toBe(1);

    const empty = decrementCartLine(afterTwoDec, BASE_LATTE);
    expect(empty).toEqual([]);
  });

  it("maintains total and item-count invariants across mixed customized lines", () => {
    let cart: CartItem[] = [];
    const caramelLatte: CartItem = {
      id: "p1",
      name: "Iced Latte",
      price: 10000,
      quantity: 1,
      sugar: 75,
      extraShots: 1,
      sweetener: "Caramel",
    };
    const americano: CartItem = {
      id: "p2",
      name: "Americano",
      price: 6000,
      quantity: 1,
      sugar: 0,
    };

    cart = addItemToCart(cart, BASE_LATTE);
    cart = addItemToCart(cart, caramelLatte);
    cart = addItemToCart(cart, caramelLatte);
    cart = addItemToCart(cart, americano);

    expect(cart).toHaveLength(3);
    expect(calculateCartItemCount(cart)).toBe(4);
    expect(calculateCartTotal(cart)).toBe(8000 + 2 * 10000 + 6000);
  });
});
