import React from 'react'
import supabase from '../supabaseClient'
function useMenuItems() {

    const [menuList, setMenuList] = React.useState([])

    const getData = React.useCallback(async () => {
        const {data, error} = await supabase
          .from('products')
          .select('*')
          console.log(error)
          setMenuList(data.map(data => ({id: data.id, name: data.name, price: data.price, quantity: 1, category_id:data.category_id, url: data.image_url})))
  
        }, []
    )
    React.useEffect(() => {
        getData()
    }, [getData])

    return {menuList, refetch: getData}
}

export default useMenuItems