import React from "react";
import { CiCirclePlus } from "react-icons/ci";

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
  <div className="`flex flex-col justify-between w-44 h-76 border border-gray-200 rounded-lg p-3`">
      
        {sugarIsShown && 
        <div className="fixed bg-[#FCF9F8] w-44 h-76 flex flex-col border z-30">
          <div className="border-b pb-5">Sugar</div>
          <div>
            <form className="flex flex-col" onSubmit={handleAddSugar}>
              {[100, 75, 50, 25, 0].map((level) => 
             <label key={level} htmlFor={level}> {level}%
              <input 
              type="radio"
              name="sugar" 
              id={level} 
              value={level}
              checked={sugarLevel == level}
              onChange={() => setSugarLevel(level)}>
              </input> 
              
              </label>)}

              <button className="border" type="submit">Add</button>
              <button className="border" type="button" 
                  onClick={handleQuickAdd}>Quick Add</button>
            </form>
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
