import React from 'react'
import supabase from '../supabaseClient'

export default function useCategory() {

    const [category, setCategory] = React.useState([]);

    async function getCategory() {
        try {
            const {data, error} = await supabase
            .from('category')
            .select('*')
            setCategory(data.map(data => ({name: data.name, id: data.id})))

            if (error) {
                console.error(`Failed to get category ${category}`)
                return
            }
        } catch (error) {
            console.log(error)
        }
    }
    React.useEffect(() => {
        getCategory();
    },[])

  return {
    category
  }
}
