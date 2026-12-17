import React from 'react'
import supabase from '../supabaseClient'

function useOrderHistory() {
        const [orderList, setOrderList] = React.useState(() => {
          try {
              const saved = localStorage.getItem("order_list")
              return saved ? JSON.parse(saved) : []
          } catch (error) {
              console.error('Failed to read cached order', error)
              return []
          }  
      })
        const [filterDate, setFilterDate] = React.useState(
          new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Phnom_Penh'})
        )
        const [range, setRange] = React.useState({ startDate: null, endDate: null });
        const [isRefetch, setIsRefetch] = React.useState(false)

        // fetching orders
        async function fetchOrderItems() {
          setIsRefetch(true)
          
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
                
          
            const start = range.startDate ? new Date(range.startDate) : new Date() ;
            start.setHours(0, 0, 0, 0);
          
            const end = range.endDate ? new Date(range.endDate) : new Date() ;
            end.setHours(23, 59, 59, 999);
          
            query = query
              .gte("created_at", start.toISOString())
              .lte("created_at", end.toISOString());
          

        try {const {data, error} = await query;
        if (error) {
          console.log("Error Fetching Order Data: ", error)
          return;
        }

        setOrderList(data);

        const isDefaultToday = !range.startDate && !range.endDate
        if (isDefaultToday) {
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(safeData))
          } catch (storageError) {
            console.error('Failed to cache orders:', storageError)
          }
        }
      } finally {
        setIsRefetch(false)
      }

      }
        
      React.useEffect(() => {
        fetchOrderItems();
      }, [range]);
      
        function formatTime (timestamp) {
          return new Date(timestamp).toLocaleString("en-US", {
            timeZone: "Asia/Phnom_Penh",
            timeStyle: "short",
          });
        }

        function formatDate(timestamp) { 
          return new Date(timestamp).toLocaleDateString("en-US", {
              timeZone : "Asia/Phnom_Penh",
              dateStyle: "full" ,
          });
        } 

        const grouped = orderList.reduce((box, current) => {

          const key = formatDate(current.created_at)
          if (!box[key]) {
           box[key] = []
          }
      
          box[key].push(current)
          return box
      }, {})
      
      const orderListFormatted = Object.entries(grouped)
  
  return {
    range,
    setRange,
    orderList,
    formatTime,
    formatDate,
    filterDate,
    setFilterDate,
    isRefetch,
    refetch : fetchOrderItems,
    orderListFormatted
  }
}
export default useOrderHistory