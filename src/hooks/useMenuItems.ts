import React from "react";
import supabase from "../supabaseClient";
import type { MenuItems } from "../types";

function useMenuItems() {
  const [menuList, setMenuList] = React.useState<MenuItems[]>(() => {
    try {
      const saved = localStorage.getItem("menu_v1");
      return saved ? (JSON.parse(saved) as MenuItems[]) : [];
    } catch (error) {
      console.error("Failed to read cached menu:", error);
      return [];
    }
  });
  const [isRefetch, setIsRefetch] = React.useState(false);

  const getData = React.useCallback(async () => {
    setIsRefetch(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("active", true);

      if (error || !data) {
        if (error) console.error("Failed to fetch menu items:", error);
        return;
      }

      const mapped: MenuItems[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        price: row.price,
        quantity: 1,
        category_id: row.category_id,
        url: row.image_url,
      }));
      setMenuList(mapped);
      localStorage.setItem("menu_v1", JSON.stringify(mapped));
    } catch (error) {
      console.error("Unexpected menu fetch error:", error);
    } finally {
      setIsRefetch(false);
    }
  }, []);

  React.useEffect(() => {
    void getData();
  }, [getData]);

  React.useEffect(() => {
    for (const item of menuList) {
      if (!item.url) continue;
      const img = new Image();
      img.src = item.url;
    }
  }, [menuList]);

  return {
    menuList,
    refetch: getData,
    isRefetch,
  };
}

export default useMenuItems;
