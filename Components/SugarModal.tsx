import React from 'react'
import { RxCross2 } from "react-icons/rx";

interface MenuItem {
  name: string;
  id: string;
  quantity: number;
  price: number;
}

interface CartItem extends MenuItem {
  sugar: number;
}

interface SugarModalProps {
  handleAddSugar: (item: CartItem) => void;
  selected?: MenuItem;
  isOpen: boolean;
  onClose: () => void;
}

export default function SugarModal (props: SugarModalProps) {
  const [sugarLevel, setSugarLevel] = React.useState(100)

  function handleAddSugar (e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!props.selected) {return}
    props.handleAddSugar({
      id:props.selected.id,
      name: props.selected.name,
      quantity: props.selected.quantity,
      price: props.selected.price,
      sugar: sugarLevel,
      })

    props.onClose();
    setSugarLevel(100)
    }
  
  return (

    <div>
        {/* Outer black div */}
        <div className={`fixed w-screen h-full bg-[#2B1F1752] right-[22.5rem] bottom-0 transition-opacity ease-out duration-200 ${props.isOpen ? "pointer-events-auto opacity-100" : " pointer-events-none opacity-0"}`} onClick={props.onClose}></div>

        {/* Main Sugar Modal */}
        <div className={`h-[19.31rem] bg-white top-full rounded-t-3xl flex flex-col fixed bottom-0 left-0 right-[22.5rem] pt-10 px-8 gap-[2rem] transition-transform duration-200 ease-out ${props.isOpen ? "-translate-y-[19.31rem] z-2" : "translate-y-0 z-[-1]"}`}>
              <div className="flex h-10 justify-between items-center gap-3">
                <div className="flex flex-col">
                  <span className="font-semibold text-[1.375rem]">Sugar</span>
                  <span className="font-light">{props.selected?.name}</span>
                </div>
                <button className="text-2xl" onClick={props.onClose}><RxCross2/></button>
              </div>

              <div className="flex justify-around">
                <form className="grid grid-cols-5 gap-3 w-full" onSubmit={handleAddSugar} id='sugarForm'>
                  {[100, 75, 50, 25, 0].map((level) => 
                <label key={level} htmlFor={level.toLocaleString()} > 
                  <input 
                  className={`w-full border border-gray-300 h-[5.5rem] rounded-lg text-xl font-[400] ${sugarLevel === level ? "bg-[#6B4A35] text-white" : ""}`}
                  type="button"
                  name="sugar" 
                  id={level.toLocaleString()} 
                  value={`${level}%` }
                  onClick={() => setSugarLevel(level)}>
                  </input> 

                  </label>)}
                </form>
              </div>

              <div className="flex justify-center ">
                    <button form='sugarForm' className="bg-[#6B4A35] w-[53.5rem] h-[3.38rem] rounded-xl text-white" type="submit">Add</button>
              </div>

        </div>
    </div>
  )
}
