export type SweetenerType = "Regular" | "Cream" | "Caramel" | "Vanilla";

export interface Category {
  id: string;
  name: string;
}

export interface MenuItems {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category_id: string;
  url: string | null;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sugar: number;
  extraShots?: number;
  sweetener?: SweetenerType;
}

export interface ProductAdminRow {
  id: string;
  name: string;
  price: number;
  category_id: string;
  image_url: string | null;
  active: boolean;
}
