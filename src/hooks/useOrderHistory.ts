import React from 'react'
import supabase from '../supabaseClient'
import type { Order, PaymentMethod, QrBank } from '../types'

interface Range {
  startDate: null |Date;
  endDate: null | Date;
}

const TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  timeStyle: "short",
})

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  dateStyle: "full",
})

function readCompletedMap(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem("order_completed_at_v1") || "{}")
  } catch {
    return {}
  }
}

function useOrderHistory() {
        const [orderList, setOrderList] = React.useState<Order[]>(() => {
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
        const [range, setRange] = React.useState<Range>({ startDate: null, endDate: null });
        const [isRefetch, setIsRefetch] = React.useState(false)
        const [hiddenCompletedIds, setHiddenCompletedIds] = React.useState<string[]>([])

        function syncCache(nextList : Order[]) {
          const isDefaultToday = !range.startDate && !range.endDate
          if (isDefaultToday) {
            try {
              localStorage.setItem("order_list", JSON.stringify(nextList))
            } catch (storageError) {
              console.error('Failed to cache orders:', storageError)
            }
          }
        }

        // fetching orders
        const fetchOrderItems = React.useCallback(async () => {
          setIsRefetch(true)
          
          let query = supabase
            .from("orders")
            .select(
              `
              order_id,
              created_at,
              total,
              order_number,
              is_completed,
              payment_method,
              qr_bank,
              cash_received,
              change_given,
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

        const completedMap = readCompletedMap()
        const mappedOrders: Order[] = data.map((data) => ({
          order_id: data.order_id,
          created_at: data.created_at,
          total: data.total,
          order_number: data.order_number,
          is_completed: data.is_completed,
          completed_at: data.is_completed
            ? (completedMap[data.order_id] ?? data.created_at)
            : null,
          payment_method: (data.payment_method as PaymentMethod | null) ?? null,
          qr_bank: (data.qr_bank as QrBank | null) ?? null,
          cash_received: data.cash_received != null ? Number(data.cash_received) : null,
          change_given: data.change_given != null ? Number(data.change_given) : null,
          order_items: data.order_items
        }))
        setOrderList(mappedOrders)

        const isDefaultToday = !range.startDate && !range.endDate
        if (isDefaultToday) {
          try {
            localStorage.setItem("order_list", JSON.stringify(mappedOrders))
          } catch (storageError) {
            console.error('Failed to cache orders:', storageError)
          }
        }
      } finally {
        setIsRefetch(false)
      }

      }, [range])
        
      React.useEffect(() => {
        fetchOrderItems();
      }, [fetchOrderItems]);
      
        const formatTime = React.useCallback((timestamp: string) => {
          return TIME_FORMATTER.format(new Date(timestamp));
        }, []);

        function formatDate(timestamp: string) { 
          return DATE_FORMATTER.format(new Date(timestamp));
        } 

        const grouped = orderList.reduce<Record<string, Order[]>>((box, current) => {

          const key = formatDate(current.created_at)
          if (!box[key]) {
           box[key] = []
          }
      
          box[key].push(current)
          return box
      }, {})
      
      const orderListFormatted = Object.entries(grouped)

      function prependOrder(newOrder: Order) {
        setOrderList((prev) => {
          const next = [newOrder, ...prev]
          syncCache(next)
          return next
        })
      }

      async function toggleOrderComplete(orderId: string) {
        const target = orderList.find((o) => o.order_id === orderId)
        if (!target) return
        const nextVal = !target.is_completed
        const completedAt = nextVal ? new Date().toISOString() : null

        const completedMap = readCompletedMap()
        if (nextVal && completedAt) {
          completedMap[orderId] = completedAt
        } else {
          delete completedMap[orderId]
        }
        try {
          localStorage.setItem("order_completed_at_v1", JSON.stringify(completedMap))
        } catch (storageError) {
          console.error('Failed to save completion timestamp:', storageError)
        }

        setOrderList((prev) => {
          const next = prev.map((o) =>
            o.order_id === orderId ? { ...o, is_completed: nextVal, completed_at: completedAt } : o
          )
          syncCache(next)
          return next
        })

        const { error } = await supabase
          .from("orders")
          .update({ is_completed: nextVal })
          .eq("order_id", orderId)

        if (error) {
          console.error("Failed to update order status:", error)
        }
      }

      async function updateOrderNumber(orderId : string, orderNumber: number | null) {
        setOrderList((prev) => {
          const next = prev.map((o) =>
            o.order_id === orderId ? { ...o, order_number: orderNumber } : o
          )
          syncCache(next)
          return next
        })

        const { error } = await supabase
          .from("orders")
          .update({ order_number: orderNumber })
          .eq("order_id", orderId)

        if (error) {
          console.error("Failed to update order number:", error)
        }
      }

      function clearCompletedFromQueue() {
        const doneIds = orderList
          .filter((o) => o.is_completed)
          .map((o) => o.order_id)
        setHiddenCompletedIds((prev) => [...new Set([...prev, ...doneIds])])
      }

      const queueOrders = React.useMemo(
        () => orderList.filter((o) => !hiddenCompletedIds.includes(o.order_id)),
        [orderList, hiddenCompletedIds]
      )
  
  return {
    range,
    setRange,
    orderList,
    queueOrders,
    formatTime,
    formatDate,
    filterDate,
    setFilterDate,
    isRefetch,
    refetch : fetchOrderItems,
    orderListFormatted,
    prependOrder,
    toggleOrderComplete,
    updateOrderNumber,
    clearCompletedFromQueue,
  }
}
export default useOrderHistory