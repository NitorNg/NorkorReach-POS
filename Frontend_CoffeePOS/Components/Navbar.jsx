import React from 'react'
import { IoRefresh } from "react-icons/io5";
import { GiHamburgerMenu } from "react-icons/gi";
import Sidebar from './Sidebar';

function Navbar({activeCategory, onCategoryChange, onRefetch, isRefetch}) {

  const [isOpen, setIsOpen] = React.useState(false)
  const category=["Coffee", "Matcha", "Smoothie", "Tea", "Soda" ]
  return (
    <nav className='flex gap-8 w-full mr-auto h-10 ml-6'>
      <button onClick={() => setIsOpen(prev => !prev)}><GiHamburgerMenu/></button>
      {category.map((category) => (
          <button 
          key={category} 
          onClick={() => onCategoryChange(category)}
          className={` ${category === activeCategory ? "rounded-full w-20 text-white bg-[#6B4A35] transition translate-x-0 ease-in-out" : "w-20 text-[#8B7B6E] font-light hover:border-b-3"} `}> 
            {category}
          </button>
      ))}
      <button className={`ml-auto mr-10 text-2xl ${isRefetch ? "animate-spin" : ""} `} onClick={onRefetch}><IoRefresh /></button>
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(prev => !prev)} onClick={() => setIsOpen(prev =>!prev)}/>
    </nav>
  )
}

export default Navbar

