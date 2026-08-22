import React from 'react'
import { IoRefresh } from "react-icons/io5";
import { GiHamburgerMenu } from "react-icons/gi";


function Navbar({activeCategory, onCategoryChange, onRefetch}) {

  const category=["Coffee", "Matcha", "Smoothie", "Tea", "Soda" ]
  return (
    <div className='flex justify-evenly w-150 mr-auto '>
      <button><GiHamburgerMenu/></button>
      {category.map((category) => (
          <button 
          key={category} 
          onClick={() => onCategoryChange(category)}
          className={` ${ category === activeCategory ? "border-b" : ""} border-black`}> 
            {category}
          </button>
      ))}
      <button onClick={onRefetch}><IoRefresh /></button>
    </div>
  )
}

export default Navbar

