import React from "react";
import { RxCross2 } from "react-icons/rx";

interface NewInventoryItem {
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  lowThreshold: string | number;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  low_threshold: string | number;
}

interface Item {
  name: string;
  id: string;
  quantity: number;
  low_threshold: string | number;
  unit: string;
}

interface UpdateStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: Item[];
  initialItem : InventoryItem | null;
  initialMode: "add_stock" | "set_stock" | "new_item" 
  onUpdateStock: (
    id: string,
    newQuantity: number | string,
    lowThreshold?: string | number | null
    ) => Promise<void>;
  
  onAddItem: (item: NewInventoryItem) => Promise<void>,
}

const CATEGORIES = [
  "Coffee",
  "Dairy",
  "Syrups & Sugar",
  "Matcha & Tea",
  "Packaging",
];

const UNITS = ["kg", "g", "L", "mL", "pcs", "bags", "boxes"];

function cleanNumber(n: number) {
  return Math.round(n * 1000) / 1000;
}

export default function UpdateStockModal({
  isOpen,
  onClose,
  items = [],
  initialItem = null,
  initialMode = "add_stock" , // "add_stock" | "set_stock" | "new_item"
  onUpdateStock,
  onAddItem,
} : UpdateStockModalProps) {
  const [mode, setMode] = React.useState(initialMode);
  const [selectedId, setSelectedId] = React.useState("");
  const [quantity, setQuantity] = React.useState("");
  const [lowThreshold, setLowThreshold] = React.useState("");

  // New item fields
  const [newName, setNewName] = React.useState("");
  const [newCategory, setNewCategory] = React.useState(CATEGORIES[0]);
  const [newUnit, setNewUnit] = React.useState("kg");

  React.useEffect(() => {
    if (!isOpen) return;
    const target = initialItem || items[0] || null;
    if (target) {
      const nextMode = initialMode === "new_item" ? "new_item" : initialMode;
      setMode(nextMode);
      setSelectedId(target.id);
      setQuantity(nextMode === "set_stock" ? String(target.quantity) : "");
      setLowThreshold(String(target.low_threshold ?? 5));
    } else {
      setMode("new_item");
      setSelectedId("");
      setQuantity("");
      setLowThreshold("5");
    }
    setNewName("");
  }, [isOpen, initialItem, initialMode, items]);

  if (!isOpen) return null;

  const selectedItem = items.find((i) => i.id === selectedId) || null;
  const currentQty = Number(selectedItem?.quantity ?? 0);
  const parsedQty = Number(quantity) || 0;
  const newTotalPreview = cleanNumber(currentQty + parsedQty);

  function handleSelectItem(id: string) {
    setSelectedId(id);
    const found = items.find((i) => i.id === id);
    if (found) {
      setQuantity(mode === "set_stock" ? String(found.quantity) : "");
      setLowThreshold(String(found.low_threshold ?? 5));
    }
  }

  function handleModeChange(nextMode: "add_stock" | "set_stock" | "new_item") {
    setMode(nextMode);
    if (nextMode === "add_stock") {
      setQuantity("");
    } else if (nextMode === "set_stock" && selectedItem) {
      setQuantity(String(selectedItem.quantity));
    } else if (nextMode === "new_item") {
      setQuantity("");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mode === "add_stock" && selectedItem) {
      const added = Number(quantity);
      if (!added || added <= 0) return;
      const nextTotal = cleanNumber(currentQty + added);
      await onUpdateStock(selectedItem.id, nextTotal);
    } else if (mode === "set_stock" && selectedItem) {
      await onUpdateStock(selectedItem.id, Number(quantity), lowThreshold);
    } else if (mode === "new_item") {
      if (!newName.trim()) return;
      await onAddItem({
        name: newName,
        category: newCategory,
        quantity: quantity || 0,
        unit: newUnit,
        lowThreshold: lowThreshold || 0,
      });
    }
    onClose();
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/40 backdrop-blur-[1px] p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white rounded-2xl shadow-2xl border border-[#E8E0D7] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F0E9E1] flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#2B2119]">Update stock</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center cursor-pointer"
          >
            <RxCross2 size={18} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 p-1 rounded-lg bg-[#EFEAE3] text-xs">
            {([
              { id: "add_stock", label: "Add stock" },
              { id: "set_stock", label: "Set stock" },
              { id: "new_item", label: "+ New item" },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                disabled={tab.id !== "new_item" && items.length === 0}
                onClick={() => handleModeChange(tab.id)}
                className={`py-2 rounded-md transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  mode === tab.id
                    ? "bg-white text-[#2B2119] font-semibold shadow-xs"
                    : "text-[#8B7B6E] font-medium hover:text-[#2B2119]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {mode !== "new_item" ? (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#8B7B6E]">
                  Item
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => handleSelectItem(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] bg-[#FAF7F3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                >
                  {items.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.name} ({it.quantity} {it.unit})
                    </option>
                  ))}
                </select>
              </div>

              {mode === "add_stock" ? (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#8B7B6E]">
                      Amount to add ({selectedItem?.unit || ""})
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="1"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] text-base font-medium focus:outline-none focus:border-[#6B4A35]"
                    />
                  </div>

                  {/* Live calculation preview */}
                  {selectedItem && (
                    <div className="rounded-lg bg-[#F3F8F4] border border-[#DCECE0] px-4 py-3 flex items-center justify-between text-xs">
                      <span className="text-[#5C7263] tabular-nums">
                        {currentQty} {selectedItem.unit} + {parsedQty}{" "}
                        {selectedItem.unit}
                      </span>
                      <span className="text-sm font-bold text-[#2E7D46] tabular-nums">
                        = {newTotalPreview} {selectedItem.unit}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#8B7B6E]">
                      In stock ({selectedItem?.unit || ""})
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="0"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#8B7B6E]">
                      Low alert at ({selectedItem?.unit || ""})
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={lowThreshold}
                      onChange={(e) => setLowThreshold(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#8B7B6E]">
                  Item name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Espresso beans"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#8B7B6E]">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] bg-[#FAF7F3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#8B7B6E]">
                    Unit
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] bg-[#FAF7F3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#8B7B6E]">
                    Starting stock
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#8B7B6E]">
                    Low stock alert
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={lowThreshold}
                    onChange={(e) => setLowThreshold(e.target.value)}
                    placeholder="5"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-lg border border-[#E5DDD3] text-[#7A6B5D] font-medium hover:bg-[#FAF7F3] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] text-white font-semibold transition cursor-pointer"
            >
              {mode === "new_item"
                ? "Add item"
                : mode === "add_stock"
                  ? "Add to stock"
                  : "Save stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
