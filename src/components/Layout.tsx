import { Outlet } from "react-router-dom";
import useCart from "../hooks/useCart";
import useMenuItems from "../hooks/useMenuItems";
import useOrderHistory from "../hooks/useOrderHistory";

export interface OutletContextType {
  menuState: ReturnType<typeof useMenuItems>;
  orderState: ReturnType<typeof useOrderHistory>;
  cartState: ReturnType<typeof useCart>;
}

export default function Layout() {
  const menuState = useMenuItems();
  const orderState = useOrderHistory();
  const cartState = useCart();

  return <Outlet context={{ menuState, orderState, cartState }} />;
}
