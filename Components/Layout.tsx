import React from 'react'
import { Outlet } from 'react-router-dom'
import useMenuItems from '../src/hooks/useMenuItems';
import useCart from '../src/hooks/useCart';
import useOrderHistory from '../src/hooks/useOrderHistory';

export interface OutletContextType {
  menuState: ReturnType<typeof useMenuItems>;
  orderState: ReturnType<typeof useOrderHistory>;
  cartState: ReturnType<typeof useCart>;
}

export default function Layout() {
  const menuState = useMenuItems();      // runs ONCE when the app opens
  const orderState = useOrderHistory(); // runs ONCE when the app opens
  const cartState = useCart();           // stays alive across tab switches

    return (
    <Outlet context={{ menuState, orderState, cartState }} />
    )
}
