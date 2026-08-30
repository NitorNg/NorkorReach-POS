import React from 'react'
import Sidebar from './Sidebar'
import { GiHamburgerMenu } from 'react-icons/gi'
export default function Inventory() {
  const [sidebarIsShown, setSidebarIsShown] = React.useState(false)
  return (
    
    <div>Inventory
      <button onClick={() => setSidebarIsShown(prev => !prev)}><GiHamburgerMenu/></button>
      {sidebarIsShown && <Sidebar onClose={() => setSidebarIsShown(prev => !prev)}/>}
    </div>
  )
}
