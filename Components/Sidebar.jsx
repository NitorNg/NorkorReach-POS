import React from 'react'
import { GiHamburgerMenu } from "react-icons/gi";
import { ImCart } from "react-icons/im";
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar(props) {

  const location = useLocation()

  return (
    <div className={`flex justify-start items-center bg-black/15 inset-0 fixed z-30 transition-opacity duration-250 ease-out ${props.isOpen ? " opacity-100 pointer-events-auto" : " opacity-0 pointer-events-none"}` } onClick={props.onClose}>
      <div className={`flex flex-col justify-between mb-auto bg-[#F6F3F2] h-screen rounded-sm transition-transform ease-out duration-150 ${props.isOpen ? "translate-x-0" : "-translate-x-full"}`} onClick={(e) => e.stopPropagation()}>

        <div className='flex flex-col w-70'>
          <div className='flex items-center justify-between px-4 pt-5 pb-2 gap-2'>
            <img
              src='/logo-banner.png'
              alt='NorkorReach Coffee'
              className='h-16 w-auto max-w-[190px] object-contain shrink-0'
            />
            <button
              type='button'
              className='p-2 rounded-md text-[#2B2119] hover:bg-[#EAE3DC] transition cursor-pointer shrink-0'
              onClick={props.onClose}
              aria-label='Close sidebar'
            >
              <GiHamburgerMenu size={18} />
            </button>
          </div>

          <div className='flex flex-col content-center justify-between w-64 self-center mt-5 gap-1'>
              <Link to={"/"} name="order" className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/" ? "bg-[#964824] text-white" : ''}`}> Order</Link>
              <Link to={"/history"} name="orderHistory" className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/history" ? "bg-[#964824] text-white" : ''}`}>Order History</Link>
              <Link to={"/inventory"} name="inventoryTab" className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/inventory" ? "bg-[#964824] text-white" : ''}`}> Inventory</Link>
          </div>
        </div>

      </div>
    </div>
  )
}

















