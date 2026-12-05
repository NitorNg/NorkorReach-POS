import React from 'react'
import { IoRefresh } from "react-icons/io5";
import { GiHamburgerMenu } from "react-icons/gi";
import Sidebar from './Sidebar';

function Navbar({activeCategory, onCategoryChange, onRefetch}) {

  const [isOpen, setIsOpen] = React.useState(false)
  const category=["Coffee", "Matcha", "Smoothie", "Tea", "Soda" ]
  return (
    <nav className='flex justify-evenly w-150 mr-auto '>
      <button onClick={() => setIsOpen(prev => !prev)}><GiHamburgerMenu/></button>
      {category.map((category) => (
          <button 
          key={category} 
          onClick={() => onCategoryChange(category)}
          className={` ${category === activeCategory ? "border-b" : ""} border-black`}> 
            {category}
          </button>
      ))}
      <button onClick={onRefetch}><IoRefresh /></button>
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(prev => !prev)}/>
    </nav>
  )
}

export default Navbar

