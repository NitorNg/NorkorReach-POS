import React from "react"
import supabase from "../supabaseClient";
function useCart () {

// STATE HOOKS
   const [cart, setCart] = React.useState([]);
   const [orderSuccess, setOrderSuccess] = React.useState(false)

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

  function addToCart(item) {
    if (cart.find((cartItem) => cartItem.id == item.id)) {
    setCart((prevCart) => prevCart.map((cartItem) => cartItem.id == item.id ? {...cartItem, quantity: cartItem.quantity + 1} : cartItem  ))
  } else {
    setCart((prevCart) => [...prevCart, item])
  }
}

 const sum = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  console.log("Total Sum:", sum)

  async function sendCart () {
    if (cart.length > 0) {
    const {data : orderData, error : orderError} = await supabase
    .from('orders')
    .insert({total: sum})
    .select()
    .single()
  
    if(orderError) {
      console.log(error)
    }
    
    const orderId = orderData.order_id 
    console.log(orderId)
  
    const { error: itemsError} = await supabase
    .from('order_items')
    .insert(
      cart.map(items => ({
        order_id: orderId,
        product_id: items.id,
        name: items.name,
        price: items.price,
        quantity: items.quantity,
  
      }))
    );
  
    if (itemsError) {
      console.log(itemsError)
    }
    setCart([])
    setOrderSuccess((orderSuccess) => !orderSuccess)
    
  } else {
    console.log("No Items")
  }
  }
  
  return {
    cart,
    orderSuccess,
    sum,
    handleClear,
    addToCart,
    sendCart,
  }
}

export default useCart;