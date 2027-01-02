import React from "react";
import supabase from "../supabaseClient";
import type {
  CartItem,
  Order,
  PaymentDetails,
  PaymentMethod,
  QrBank,
} from "../types";
import {
  addItemToCart,
  calculateCartTotal,
  decrementCartLine,
  incrementCartLine,
} from "../utils/cart";
import { formatOrderItemPersistedName } from "../utils/orderItemFormat";
import { useTimeout } from "./useBrowser";

function useCart() {
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [orderSuccess, setOrderSuccess] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [orderError, setOrderError] = React.useState(false);
  const { schedule: scheduleSuccessReset } = useTimeout();

  const handleClear = React.useCallback(() => {
    setCart([]);
  }, []);

  const addQuantity = React.useCallback((item: CartItem) => {
    setCart((prevCart) => incrementCartLine(prevCart, item));
  }, []);

  const removeQuantity = React.useCallback((item: CartItem) => {
    setCart((prevCart) => decrementCartLine(prevCart, item));
  }, []);

  const addToCart = React.useCallback((item: CartItem) => {
    setOrderError(false);
    setCart((prevCart) => addItemToCart(prevCart, item));
  }, []);

  const sum = React.useMemo(() => calculateCartTotal(cart), [cart]);

  async function sendCart(
    orderNumber: number | null = null,
    onOrderCreated?: (order: Order) => void,
    payment?: PaymentDetails | null
  ) {
    if (cart.length === 0) {
      setOrderError(true);
      return;
    }

    setIsLoading(true);
    try {
      const isStaffOrder = payment?.payment_method === "staff";
      const persistedTotal = isStaffOrder ? 0 : sum;

      const { data: orderData, error: insertOrderError } = await supabase
        .from("orders")
        .insert({
          total: persistedTotal,
          order_number: isStaffOrder ? null : orderNumber,
          is_completed: false,
          payment_method: payment?.payment_method ?? null,
          qr_bank: payment?.qr_bank ?? null,
          cash_received: payment?.cash_received ?? null,
          change_given: payment?.change_given ?? null,
          qr_amount: payment?.qr_amount ?? null,
        })
        .select()
        .single();

      if (insertOrderError || !orderData) {
        console.error("Failed to create order:", insertOrderError);
        return;
      }

      const orderId = orderData.order_id;
      const itemsToInsert = cart.map((item) => ({
        order_id: orderId,
        product_id: item.id,
        name: formatOrderItemPersistedName(
          item.name,
          item.extraShots,
          item.sweetener
        ),
        price: isStaffOrder ? 0 : item.price,
        quantity: item.quantity,
        sugar: item.sugar,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(itemsToInsert);

      if (itemsError) {
        console.error("Failed to insert order items:", itemsError);
      }

      const paymentLines = payment?.payments ?? [];
      if (paymentLines.length > 0) {
        const { error: paymentsError } = await supabase
          .from("order_payments")
          .insert(
            paymentLines.map((line) => ({
              order_id: orderId,
              method: line.method,
              amount: line.amount,
            }))
          );
        if (paymentsError) {
          console.error("Failed to insert order payments:", paymentsError);
        }
      }

      onOrderCreated?.({
        order_id: orderData.order_id,
        created_at: orderData.created_at,
        total: orderData.total,
        order_number: orderData.order_number,
        is_completed: orderData.is_completed,
        payment_method:
          (orderData.payment_method as PaymentMethod | null) ?? null,
        qr_bank: (orderData.qr_bank as QrBank | null) ?? null,
        cash_received:
          orderData.cash_received != null
            ? Number(orderData.cash_received)
            : null,
        change_given:
          orderData.change_given != null
            ? Number(orderData.change_given)
            : null,
        qr_amount:
          orderData.qr_amount != null ? Number(orderData.qr_amount) : null,
        customer_note: orderData.customer_note ?? null,
        payments: paymentLines,
        order_items: itemsToInsert,
      });

      setOrderSuccess(true);
      scheduleSuccessReset(() => setOrderSuccess(false), 3000);
      setCart([]);
    } catch (error) {
      console.error("Unexpected checkout error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    cart,
    orderSuccess,
    sum,
    handleClear,
    addToCart,
    sendCart,
    addQuantity,
    removeQuantity,
    isLoading,
    orderError,
  };
}

export default useCart;
