import React from 'react'
import supabase from '../supabaseClient'

interface Category {
    id: string;
    name: string;
}
export default function useCategory() {

    const [category, setCategory] = React.useState<Category[]>([]);

    async function getCategory() {
        try {
            const {data, error} = await supabase
            .from('category')
            .select('*')
            console.error(`Failed to get category ${category}`)
            if (!data || error) {
            console.error(`Failed to get category ${category}`)
            return }
            setCategory(data.map(data => ({name: data.name, id: data.id})))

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
