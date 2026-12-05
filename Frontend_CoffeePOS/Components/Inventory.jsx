import React from 'react'
import Sidebar from './Sidebar'
import { GiHamburgerMenu } from 'react-icons/gi'
export default function Inventory() {
  const [isOpen, setIsOpen] = React.useState(false)
  return (
    
    <div>Inventory
      <button onClick={() => setIsOpen(prev => !prev)}  ><GiHamburgerMenu/></button>
      <Sidebar onClose={() => setIsOpen(prev => !prev)} isOpen={isOpen} />
    </div>
  )
}
