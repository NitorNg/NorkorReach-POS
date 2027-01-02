import React from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import { IoRefresh } from "react-icons/io5";
import type { Category } from "../types";
import Sidebar from "./Sidebar";

interface NavbarProps {
  activeCategory: string;
  onCategoryChange: (name: string) => void;
  onRefetch: () => void;
  isRefetch: boolean;
  categories: Category[];
}

function Navbar({
  activeCategory,
  onCategoryChange,
  onRefetch,
  isRefetch,
  categories = [],
}: NavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <nav className="flex gap-8 w-full mr-auto h-10 ml-6">
      <button type="button" onClick={() => setIsOpen((prev) => !prev)}>
        <GiHamburgerMenu />
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onCategoryChange(category.name)}
          className={
            category.name === activeCategory
              ? "rounded-full w-20 text-white bg-[#6B4A35] transition translate-x-0 ease-in-out"
              : "w-20 text-[#8B7B6E] font-light hover:border-b-3"
          }
        >
          {category.name}
        </button>
      ))}
      <button
        type="button"
        className={`ml-auto mr-10 text-2xl ${isRefetch ? "animate-spin" : ""}`}
        onClick={onRefetch}
      >
        <IoRefresh />
      </button>
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen((prev) => !prev)} />
    </nav>
  );
}

export default Navbar;
