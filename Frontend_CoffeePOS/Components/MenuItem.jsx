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
    setSugarIsShown(prev => !prev)
  }

  return (
  <div className="`flex flex-col justify-between max-w-xl h-76 border border-gray-200 rounded-lg p-3`">
      
        {sugarIsShown && 
        <div className="fixed bg-[#FCF9F8] w-40 h-76 flex flex-col border border-gray-600 rounded-md z-30 justify-between">
          <div className="flex h-10 justify-left items-center font-bold gap-3">
            <button className="pl-3" onClick={() => setSugarIsShown(prev => !prev)}><RxCross2/></button>
            <span className="text-m">Sugar</span>
          </div>
          <div className="text-lg">
            <form className="flex flex-col gap-1 items-center" onSubmit={handleAddSugar} id="sugarForm">
              {[100, 75, 50, 25, 0].map((level) => 
             <label key={level} htmlFor={level}> 
              <input 
              className={`border w-35 rounded-lg ${sugarLevel === level ? "bg-black text-white" : ""}`}
              type="button"
              name="sugar" 
              id={level} 
              value={`${level}%` }
              onClick={() => setSugarLevel(level)}>
              </input> 

              </label>)}
            </form>
          </div>

          <div className="flex w-full justify-center ">
              <button form="sugarForm" className="border border-gray-400 w-35 rounded-md py-3 mb-4" type="submit">Add</button>
          </div>
        </div> }
      

      <div className="">

        <div className={`${props.url ? "" : "pt-50"} text-gray-200`}>
            <img src={props.url}></img>
            <hr></hr>
        </div>
        
        <div className="flex ml-2 flex-row justify-around w-13/14 ">

          <div className="flex flex-col justify-around w-full h-28">
            <span>{props.name}</span>
            <span className="text-lg">{props.price}៛</span>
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
