import React from 'react'
import supabase from '../supabaseClient'

function useOrderHistory() {
        const [orderList, setOrderList] = React.useState([]);
      
        async function fetchOrderItems() {
          const { data: orderItems, error } = await supabase
            .from("orders")
            .select(
              `
              order_id,
              created_at,
              total,
              order_items(
                name,
                sugar,
                quantity,
                price
              )
            `
            )
            .order("created_at", { ascending: false });
          setOrderList(orderItems);
          console.log("error:", error);
        }
      
        React.useEffect(() => {
          fetchOrderItems();
        }, []);
      
        function formatDate(timestamp) {
          return new Date(timestamp).toLocaleString("en-US", {
            timezone: "Asia/ Phnom Penh",
            dateStyle: "short",
            timeStyle: "medium",
          });
        }
      
        console.log("orderList:", orderList);

  return {
    orderList,
    formatDate,
  }
}
export default useOrderHistory