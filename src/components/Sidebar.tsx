import React from 'react'
import { FiEdit2, FiLock, FiLogOut, FiPlus } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import AddItemModal from './AddItemModal';
import ManageItemsModal from './ManageItemsModal';
import type { OutletContextType } from './Layout';
import { isDemoMode, useAuth } from '../hooks/useAuth';

interface SidebarProps {
  isOpen : boolean;
  onClose: () => void;
}

export default function Sidebar(props : SidebarProps) {

  const location = useLocation()
  const [isAddItemOpen, setIsAddItemOpen] = React.useState(false)
  const [isManageOpen, setIsManageOpen] = React.useState(false)
  const outletContext = useOutletContext<OutletContextType | undefined>()
  const { user, isOwner, signOut } = useAuth()

  return (
    <>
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
              <Link to={"/"} className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/" ? "bg-[#964824] text-white" : ''}`}> Order</Link>
              <Link to={"/history"} className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/history" ? "bg-[#964824] text-white" : ''}`}>Order History</Link>
              <Link to={"/inventory"} className= {`text-sm h-12 rounded-lg flex pl-5 justify-start items-center ${location.pathname === "/inventory" ? "bg-[#964824] text-white" : ''}`}> Inventory</Link>
              {isOwner && (
                <Link
                  to={"/dashboard"}
                  className={`text-sm h-12 rounded-lg flex pl-5 gap-2 justify-start items-center ${location.pathname === "/dashboard" ? "bg-[#964824] text-white" : "text-[#2B2119] hover:bg-[#EAE3DC] transition"}`}
                >
                  <FiLock size={14} className={location.pathname === "/dashboard" ? "text-white" : "text-[#964824]"} />
                  <span>Dashboard</span>
                </Link>
              )}
              <div className='my-1.5 border-t border-[#E5DBD0]' />
              <button
                type='button'
                onClick={() => {
                  props.onClose();
                  setIsAddItemOpen(true);
                }}
                className='text-sm h-12 rounded-lg flex pl-5 gap-2 justify-start items-center text-[#2B2119] hover:bg-[#EAE3DC] transition cursor-pointer font-medium'
              >
                <FiPlus size={16} className='text-[#964824]' />
                <span>Add Item</span>
              </button>
              <button
                type='button'
                onClick={() => {
                  props.onClose();
                  setIsManageOpen(true);
                }}
                className='text-sm h-12 rounded-lg flex pl-5 gap-2 justify-start items-center text-[#2B2119] hover:bg-[#EAE3DC] transition cursor-pointer font-medium'
              >
                <FiEdit2 size={15} className='text-[#964824]' />
                <span>Manage Items</span>
              </button>
          </div>
        </div>

        {!isDemoMode && (
          <div className='w-64 self-center pb-5 pt-3 border-t border-[#E5DBD0] space-y-2'>
            {user?.email && (
              <div className='text-xs text-[#8B7B6E] px-3 truncate' title={user.email}>
                {user.email}
              </div>
            )}
            <button
              type='button'
              onClick={() => {
                props.onClose();
                void signOut();
              }}
              className='w-full text-sm h-11 rounded-lg flex pl-4 gap-2.5 justify-start items-center text-[#B8413E] hover:bg-[#FADEDF]/60 transition cursor-pointer font-medium'
            >
              <FiLogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        )}

      </div>
    </div>

    <AddItemModal
      isOpen={isAddItemOpen}
      onClose={() => setIsAddItemOpen(false)}
      onSave={() => outletContext?.menuState?.refetch()}
    />

    {isManageOpen && (
      <ManageItemsModal
        onClose={() => setIsManageOpen(false)}
        onChange={() => outletContext?.menuState?.refetch()}
      />
    )}
    </>
  )
}

















