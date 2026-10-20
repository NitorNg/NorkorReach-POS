import React from "react";
import { CiCirclePlus } from "react-icons/ci";
import { IoIosReturnLeft } from "react-icons/io";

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
    setSugarIsShown(prev => !prev)
  }

  function handleQuickAdd () {
    props.handleQuickAdd({
      id:props.id,
      name: props.name,
      quantity: props.quantity,
      price: props.price,
      });
      setSugarIsShown(prev => !prev)
  }

  return (
  <div className="`flex flex-col justify-between max-w-xl h-76 border border-gray-200 rounded-lg p-3`">
      
        {sugarIsShown && 
        <div className="fixed bg-[#FCF9F8] w-40 h-76 flex flex-col border border-gray-600 rounded-md z-30 justify-between">
          <div className="flex flex-col border-b h-10 justify-center items-center">
            <h1 className="">Sugar</h1>
            <button className="self-end" onClick={() => setSugarIsShown(prev => !prev)}><IoIosReturnLeft/></button>
          </div>
          <div className="text-lg">
            <form className="flex flex-col" onSubmit={handleAddSugar} id="sugarForm">
              {[100, 75, 50, 25, 0].map((level) => 
             <label key={level} htmlFor={level}> 
              <input 
              type="radio"
              name="sugar" 
              id={level} 
              value={level}
              checked={sugarLevel == level}
              onChange={() => setSugarLevel(level)}>
              </input> 
              {level}%
              </label>)}
            </form>
          </div>
          <div className="flex w-full justify-center ">
              <button form="sugarForm" className="border-t border-r border-gray-400 w-full rounded-md" type="submit">Add</button>
                <button className="border border-gray-400 border-t rounded" type="button" form="sugarForm"
                    onClick={handleQuickAdd}>Quick Add</button>
            </div>
        </div> }
      

      <div className="">

        <div className="pt-50 text-gray-200">
            <hr></hr>
        </div>
        
        <div className="flex ml-2 flex-row justify-around w-13/14 ">

          <div className="flex flex-col justify-around w-full h-28">
            <span>{props.name}</span>
            <span className="text-lg">${props.price}</span>
          </div>

          <div className="self-end mb-3 text-3xl">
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
