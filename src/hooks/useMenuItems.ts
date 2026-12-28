import React from 'react'
import supabase from '../supabaseClient'

interface MenuItems {
    id: string;
    name: string;
    price: number;
    quantity: number;
    category_id: string;
    url: string | null;
}
function useMenuItems() {

    const [menuList, setMenuList] = React.useState<MenuItems[]>(() => {
        try {
            const saved = localStorage.getItem("menu_v1")
            return saved ? JSON.parse(saved) : []
        } catch (error) {
            console.error(error)
            return []
        }  
    })
    const [isRefetch, setIsRefetch] = React.useState(false)
    
    console.log(menuList)
    const getData = React.useCallback(async () => {
        setIsRefetch(true)
        try {
        const {data, error} = await supabase
          .from('products')
          .select('*')
          console.log(error)
          if (!data) { return }
          const mapped = data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1, category_id:data.category_id, url: data.image_url}))
          setMenuList(mapped)
            
          localStorage.setItem("menu_v1", JSON.stringify(mapped))
        } catch (error) {
            console.error(error)
        } finally {
            setIsRefetch(false)
        }} , []
    )
    React.useEffect(() => {
        getData()
    }, [getData])

    React.useEffect(() => {
        menuList.forEach((item) => {
            if (!item.url) return;
            const img = new Image();
            img.src = item.url;
        })
    })

    return {
    menuList,
    refetch: getData,
    isRefetch
    }
}

export default useMenuItems