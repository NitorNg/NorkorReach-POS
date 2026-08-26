import React from 'react'
import { IoRefresh } from "react-icons/io5";
import { GiHamburgerMenu } from "react-icons/gi";
import Sidebar from './Sidebar';

function Navbar({activeCategory, onCategoryChange, onRefetch}) {

  const [sidebarIsShown, setSidebarIsShown] = React.useState(false)
  const category=["Coffee", "Matcha", "Smoothie", "Tea", "Soda" ]
  return (
    <nav className='flex justify-evenly w-150 mr-auto '>
      <button onClick={() => setSidebarIsShown(prev => !prev)}><GiHamburgerMenu/></button>
      {category.map((category) => (
          <button 
          key={category} 
          onClick={() => onCategoryChange(category)}
          className={` ${category === activeCategory ? "border-b" : ""} border-black`}> 
            {category}
          </button>
      ))}
      <button onClick={onRefetch}><IoRefresh /></button>
      {sidebarIsShown && <Sidebar onClose={() => setSidebarIsShown(prev => !prev)}/>}
    </nav>
  )
}

export default Navbar

