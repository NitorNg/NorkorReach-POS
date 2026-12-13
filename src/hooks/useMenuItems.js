import React from 'react'
import supabase from '../supabaseClient'
function useMenuItems() {

    const [menuList, setMenuList] = React.useState([])
    const [isRefetch, setIsRefetch] = React.useState(false)
    
    const getData = React.useCallback(async () => {
        setIsRefetch(true)
        try {
        const {data, error} = await supabase
          .from('products')
          .select('*')
          console.log(error)
          setMenuList(data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1, category_id:data.category_id, url: data.image_url})))
  
        } catch (error) {
            console.error(error)
        } finally {
            setIsRefetch(false)
        }} , []
    )
    React.useEffect(() => {
        getData()
    }, [getData])

    return {
    menuList,
    refetch: getData,
    isRefetch
    }
}

export default useMenuItems