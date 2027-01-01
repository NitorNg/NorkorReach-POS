import React from "react"
import supabase from "../supabaseClient";
import type { Order, PaymentDetails, SweetenerType } from "../types";
import { formatOrderItemPersistedName } from "../utils/orderItemFormat";
function useCart () {

interface CartItem {
  name: string;
  id: string;
  quantity: number;
  price: number;
  sugar: number;
  extraShots?: number;
  sweetener?: SweetenerType;
}

  
// STATE HOOKS
   const [cart, setCart] = React.useState<CartItem[]>([]);
   const [orderSuccess, setOrderSuccess] = React.useState(false);
   const [isLoading, setIsLoading ] = React.useState(false);
   const [orderError, setOrderError] = React.useState(false)
// USEEFFECT HOOKS
   React.useEffect(() => {
    if (orderSuccess) {
      const timer = setTimeout(() => {setOrderSuccess(orderSuccess => !orderSuccess)}, 3000)

      return () => clearTimeout(timer)
    }
  }, [orderSuccess])

//FUNCTION
  function handleClear () {
    setCart([])
  }

  function isSameLine (a: CartItem, b: CartItem) {
    return (
      a.id === b.id &&
      a.sugar === b.sugar &&
      (a.extraShots ?? 0) === (b.extraShots ?? 0) &&
      (a.sweetener ?? "Regular") === (b.sweetener ?? "Regular")
    )
  }

  function addQuantity (item: CartItem) {
    setCart((prevCart) => prevCart.map((cartItem) => 
    isSameLine(cartItem, item) ? {...cartItem, quantity: cartItem.quantity + 1} : cartItem))
  }

  function removeQuantity (item: CartItem) {
    setCart((prevCart) => prevCart.map((cartItem) => 
    isSameLine(cartItem, item) ? {...cartItem, quantity: cartItem.quantity - 1,} : cartItem))

  }

  function addToCart(item: CartItem) {
    setOrderError(false)
    if (cart.find((cartItem) => isSameLine(cartItem, item))){
    setCart((prevCart) => prevCart.map((cartItem) => isSameLine(cartItem, item) ? {...cartItem, quantity: cartItem.quantity + 1} : cartItem  ))
  } else {     
    setCart((prevCart) => [...prevCart, item])     
  }     
}     
     
 const sum = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);     
  console.log("Total Sum:", sum)     
     
  const index = cart.findIndex((item) => item.quantity === 0)     
    console.log(`index: ${index}`)
    if (index !== -1) {
      cart.splice(index, 1)
    }

  async function sendCart (
    orderNumber: number | null = null,
    onOrderCreated?: (order: Order) => void,
    payment?: PaymentDetails | null
  ) {

    if (cart.length > 0) {
      setIsLoading(true)

      try {
      const {data : orderData, error : orderError} = await supabase
      .from('orders')
      .insert({
        total: sum,
        order_number: orderNumber,
        is_completed: false,
        payment_method: payment?.payment_method ?? null,
        qr_bank: payment?.qr_bank ?? null,
        cash_received: payment?.cash_received ?? null,
        change_given: payment?.change_given ?? null,
      })
      .select()
      .single() 
    
      if(orderError) {
        console.log(orderError)
        return;
      }
      
      const orderId = orderData.order_id 
      const itemsToInsert = cart.map(items => ({
        order_id: orderId,
        product_id: items.id,
        name: formatOrderItemPersistedName(items.name, items.extraShots, items.sweetener),
        price: items.price,
        quantity: items.quantity,
        sugar: items.sugar,
      }));
      
      const { error: itemsError} = await supabase
      .from('order_items')
      .insert(itemsToInsert);
    
      if (itemsError) {
        console.log(itemsError)
      }

      if (onOrderCreated) {
        onOrderCreated({
          ...orderData,
          order_items: itemsToInsert,
        });
      }
      
      setOrderSuccess((orderSuccess) => !orderSuccess)
      setCart([])
    } catch (error) {
      console.error(error)

    } finally {
      setIsLoading(false)
      
    }

    } else {
      setOrderError(true)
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
    orderError
  }
}


export default useCart;