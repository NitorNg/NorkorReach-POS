import type { CartItem } from "../types";

export function isSameCartLine(a: CartItem, b: CartItem): boolean {
  return (
    a.id === b.id &&
    a.sugar === b.sugar &&
    (a.extraShots ?? 0) === (b.extraShots ?? 0) &&
    (a.sweetener ?? "Regular") === (b.sweetener ?? "Regular")
  );
}

export function addItemToCart(
  cart: readonly CartItem[],
  item: CartItem
): CartItem[] {
  const exists = cart.some((cartItem) => isSameCartLine(cartItem, item));
  if (exists) {
    return cart.map((cartItem) =>
      isSameCartLine(cartItem, item)
        ? { ...cartItem, quantity: cartItem.quantity + 1 }
        : cartItem
    );
  }
  return [...cart, item];
}

export function incrementCartLine(
  cart: readonly CartItem[],
  target: CartItem
): CartItem[] {
  return cart.map((cartItem) =>
    isSameCartLine(cartItem, target)
      ? { ...cartItem, quantity: cartItem.quantity + 1 }
      : cartItem
  );
}

export function decrementCartLine(
  cart: readonly CartItem[],
  target: CartItem
): CartItem[] {
  return cart
    .map((cartItem) =>
      isSameCartLine(cartItem, target)
        ? { ...cartItem, quantity: cartItem.quantity - 1 }
        : cartItem
    )
    .filter((cartItem) => cartItem.quantity > 0);
}

export function calculateCartTotal(cart: readonly CartItem[]): number {
  return cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
}

export function calculateCartItemCount(cart: readonly CartItem[]): number {
  return cart.reduce((acc, curr) => acc + curr.quantity, 0);
}
