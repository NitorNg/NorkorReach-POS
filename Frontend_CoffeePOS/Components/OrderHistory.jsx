import React from 'react'
import Sidebar from './Sidebar'
import { GiHamburgerMenu } from 'react-icons/gi'
import MenuItem from './MenuItem'

export default function OrderHistory() {

  const [sidebarIsShown, setSidebarIsShown] = React.useState(false)
  return (
    <div>
    
      <div>OrderHistory
        <button onClick={() => setSidebarIsShown(prev => !prev)}><GiHamburgerMenu/></button>
        {sidebarIsShown && <Sidebar onClose={() => setSidebarIsShown(prev => !prev)}/>}
        <MenuItem name={"John"} price={10} quantity={1}/>
      </div>
    </div>
  )
}



  

