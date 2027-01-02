import React from "react";
import supabase from "../supabaseClient";
import type { Category } from "../types";

export default function useCategory() {
  const [category, setCategory] = React.useState<Category[]>([]);

  const getCategory = React.useCallback(async () => {
    try {
      const { data, error } = await supabase.from("category").select("*");
      if (error || !data) {
        console.error("Failed to get categories:", error);
        return;
      }
      setCategory(data.map((row) => ({ name: row.name, id: row.id })));
    } catch (error) {
      console.error("Unexpected category fetch error:", error);
    }
  }, []);

  React.useEffect(() => {
    void getCategory();
  }, [getCategory]);

  return { category };
}
