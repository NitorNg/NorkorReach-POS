import React from 'react'
import supabase from '../supabaseClient'



function useOrderHistory() {
        const [orderList, setOrderList] = React.useState([]);
        const [filterDate, setFilterDate] = React.useState(
          new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Phnom_Penh'})
        )
        const [range, setRange] = React.useState({ startDate: null, endDate: null });

        async function fetchOrderItems() {
          console.log("range:", range, typeof range.startDate);
          let query = supabase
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
      
          if (range.startDate && range.endDate) {
            const start = new Date(range.startDate);
            start.setHours(0, 0, 0, 0);
          
            const end = new Date(range.endDate);
            end.setHours(23, 59, 59, 999);
          
            query = query
              .gte("created_at", start.toISOString())
              .lte("created_at", end.toISOString());
          }

        const {data, error} = await query;
        if (error) {
          console.log("Error Fetching Order Data: ", error)
          return;
        }

        setOrderList(data);
      }
        

        React.useEffect(() => {
          fetchOrderItems();
        }, [range]);
      
        function formatDate(timestamp) {
          return new Date(timestamp).toLocaleString("en-US", {
            timeZone: "Asia/Phnom_Penh",
            dateStyle: "short",
            timeStyle: "medium",
          });
        }
      
        console.log("orderList:", orderList);
  return {
    range,
    setRange,
    orderList,
    formatDate,
    filterDate,
    setFilterDate,
  }
}
export default useOrderHistory