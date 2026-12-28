// import { RxExit } from "react-icons/rx";
// import supabase from "../src/supabaseClient";
// import React from "react";


// export default function AddItemModal (props) {
//     const [item, setItem] = React.useState({})

//   async function handleSave() {
//     const {data, error} = await supabase
//   .from("products")
//   .insert({name: item.name, price: item.price, category_id:item.category_id})
  
//   if (error) {
//     console.error(error)
//     return;
//   }

//   props.onSave()
// };

//   function handleChange(a) {
//     setItem((prev) => ({ ...prev, [a.target.name]: a.target.value, quantity: 1}));
//   }

// return (

//         <div className="flex justify-center items-center fixed inset-0 bg-black/30">
//           <div className="py-70 px-30 bg-white">
//           <button className="" onClick={props.onClose}> <RxExit/> </button>

//             <label>
//               Item Name:
//               <input
//                 className="border border-black"
//                 name="name"
//                 onChange={handleChange}
//               ></input>
//             </label>

//             <label>
//               Price:
//               <input
//                 className="border border-black"
//                 name="price"
//                 onChange={handleChange}
//               ></input>
//             </label>

//             <label>
//               Category:
//               <select
//                 className="border border-black"
//                 name="category_id"
//                 onChange={handleChange}
//                 defaultValue=""
//                 required>
//                   <option value="" disabled>Select</option>
//                   <option value="5e44b1ea-db10-45e8-93af-ed6a14b34996">Coffee</option>
//                   <option value="1404b491-2b11-4c7c-b494-cb99806b2180">Matcha</option>
//                   <option value="3823ac5e-7927-4b07-b334-6ec61c48352c">Smoothies</option>
//                   <option value="b2541087-f59c-4c8b-9678-5218102407a8">Tea</option>
//                   <option value="8a82cafe-6b26-4da7-98e4-67566aa49e25">Soda</option>
//               </select>
//             </label>

//             <button onClick={handleSave}>Save</button>
//           </div>
//         </div>
//       )

// }