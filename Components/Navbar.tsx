import React from 'react'
import { IoRefresh } from "react-icons/io5";
import { GiHamburgerMenu } from "react-icons/gi";
import Sidebar from './Sidebar';

interface Category {
  id: string;
  name: string;
}

interface NavbarProps {
  activeCategory: string;
  onCategoryChange: (name : string) => void;
  onRefetch: () => void;
  isRefetch: boolean;
  categories: Category[];
  
}
function Navbar({activeCategory, onCategoryChange, onRefetch, isRefetch, categories = []} : NavbarProps) {

  const [isOpen, setIsOpen] = React.useState(false)
  return (
    <nav className='flex gap-8 w-full mr-auto h-10 ml-6'>
      <button onClick={() => setIsOpen(prev => !prev)}><GiHamburgerMenu/></button>
      {categories.map((category: Category) => (
          <button 
          key={category.id} 
          onClick={() => onCategoryChange(category.name)}
          className={` ${category.name === activeCategory ? "rounded-full w-20 text-white bg-[#6B4A35] transition translate-x-0 ease-in-out" : "w-20 text-[#8B7B6E] font-light hover:border-b-3"} `}> 
            {category.name}
          </button>
      ))}
      <button className={`ml-auto mr-10 text-2xl ${isRefetch ? "animate-spin" : ""} `} onClick={onRefetch}><IoRefresh /></button>
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(prev => !prev)}/>
    </nav>
  )
}

export default Navbar

