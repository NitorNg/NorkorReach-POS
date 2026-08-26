import React from 'react'
import { GiHamburgerMenu } from "react-icons/gi";
import { ImCart } from "react-icons/im";

export default function Sidebar(props) {
  const [currentTab, setCurrentTab] = React.useState([])

  function clickedTab (e) {
    setCurrentTab(prev => [e.target.name])
    console.log(currentTab)
  }

  return (
    <div className='flex justify-start items-center bg-black/15 inset-0 fixed'>
      <div className='flex flex-col justify-between mb-auto bg-[#F6F3F2] h-screen rounded-sm'>

        <div className='flex flex-col w-70'>
          <button className='' onClick={props.onClose}><GiHamburgerMenu/></button>

          <div className='flex flex-col content-center justify-between w-64 h-40 self-center mt-30'>
            <div className='flex flex-col'>
              <button name="order" onClick={(e) => clickedTab(e)} className= {`h-12 rounded-lg text-black `}>Order</button>
              <button name="orderHistory" onClick={(e) => clickedTab(e)} className={`h-12 rounded-lg text-black `}>Order History</button>
              <button name="inventoryTab" onClick={(e) => clickedTab(e)} className={`h-12 rounded-lg text-black }`}>Inventory</button>
            </div>
        </div>
      
      </div>
    </div>
    </div>
  )
}

















