import React from "react";
import { CiCirclePlus } from "react-icons/ci";
import { RxCross2 } from "react-icons/rx";

function MenuItem(props) {
  const [sugarIsShown, setSugarIsShown] = React.useState(false)
  const [sugarLevel, setSugarLevel] = React.useState(100)

  function handleAddSugar (e) {
    e.preventDefault()
    props.handleAddSugar({
      id:props.id,
      name: props.name,
      quantity: props.quantity,
      price: props.price,
      sugar: sugarLevel,
      })
    setSugarIsShown(false)
  }

  return (
  <div className="`flex flex-col justify-between max-w-xl h-[13.7rem] shadow-md rounded-lg p-3`">
      
        
        {/* Outer black div */}
        <div className={` ${sugarIsShown &&" fixed inset-0 w-[61.5rem] h-full bg-[#2B1F1752] z-1"}`}>
        
        {/* Main Sugar Modal */}
        <div className={`w-[61.5rem] h-[19.31rem] bg-white top-full rounded-t-3xl flex flex-col px-[2rem] pt-[2.88rem] gap-10 transition-transform duration-200 ease-out fixed inset-x-0 ${sugarIsShown ? "-translate-y-[19.31rem] z-50" : "translate-y-0 z-[-1]"}`}>
          <div className="flex h-10 justify-between items-center gap-3">
            <div className="flex flex-col">
              <span className="font-semibold text-[1.375rem]">Sugar</span>
              <span className="font-light">{props.name}</span>
            </div>
            <button className="text-2xl" onClick={() => setSugarIsShown(prev => !prev)}><RxCross2/></button>
          </div>
          <div className="flex justify-around">
            <form className="flex gap-1 items-center" onSubmit={handleAddSugar} id={`sugarForm-${props.id}`}>
              {[100, 75, 50, 25, 0].map((level) => 
             <label key={level} htmlFor={level} > 
              <input 
              className={`border border-gray-300 w-[11rem] h-[5.5rem] rounded-lg text-xl font-[400] ${sugarLevel === level ? "bg-[#6B4A35] text-white" : ""}`}
              type="button"
              name="sugar" 
              id={level} 
              value={`${level}%` }
              onClick={() => setSugarLevel(level)}>
              </input> 

              </label>)}
            </form>
          </div>

            <div className="flex justify-center ">
                <button form={`sugarForm-${props.id}`} className="bg-[#6B4A35] w-[53.5rem] h-[3.38rem] rounded-xl text-white" type="submit">Add</button>
            </div>

        </div>

        </div> 

      <div className="w-auto h-[13.7rem]">
        
        {/* Top part of Menu item */}
        <div className="flex justify-center items-center text-gray-200 bg-[#F2ECE5]  h-[7.5rem] rounded-t-xl">
            <img src="./cup.svg"></img>
        </div>

         {/* Second half */}
        <div className="flex flex-col justify-around w-full h-[6.19rem] bg-white rounded-b-xl px-[1rem] ">
          <div className="justify-around w-auto h-auto">
            <span>{props.name}</span>
          </div>

          <div className="flex justify-between mb-3 text-3xl w-full">
            <span className="text-lg font-normal text-[#8B7B6E] ">{props.price.toLocaleString()}៛</span>
            <button
              className=""
              name={props.name}
              onClick={() =>
                setSugarIsShown(prev => !prev)
              }
            >
              <CiCirclePlus />
            </button>
          </div>
        </div>

      </div>

  </div>
  );
}

export default MenuItem;
