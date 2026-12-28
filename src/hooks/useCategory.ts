import React from 'react'
import supabase from '../supabaseClient'

interface Category {
    id: string;
    name: string;
}
export default function useCategory() {

    const [category, setCategory] = React.useState<Category[]>([]);
    const getCategory = React.useCallback(async () => {
        try {
            const {data, error} = await supabase
            .from('category')
            .select('*')

            if (!data || error) {
            console.error('Failed to get category', error)
            return }
            setCategory(data.map(data => ({name: data.name, id: data.id})))

        } catch (error) {
            console.log(error)
        }
    }, [])
    React.useEffect(() => {
        getCategory();
    },[getCategory])

  return {
    category
  }
}
