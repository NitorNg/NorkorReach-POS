import React from "react";
import { RxCross2 } from "react-icons/rx";
import supabase from "../src/supabaseClient";
import useCategory from "../src/hooks/useCategory";

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: () => void | Promise<void>;
}

export default function AddItemModal({
  isOpen,
  onClose,
  onSave,
}: AddItemModalProps) {
  const [name, setName] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const { category: categories } = useCategory();
  const selectedCategoryId = categoryId || categories[0]?.id || "";

  if (!isOpen) return null;

  function resetForm() {
    setName("");
    setPrice("");
    setCategoryId("");
    setErrorMsg(null);
  }

  function handleClose() {
    if (isSaving) return;
    resetForm();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setErrorMsg("Please enter an item name.");
      return;
    }
    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMsg("Please enter a valid price.");
      return;
    }
    if (!selectedCategoryId) {
      setErrorMsg("Please select a category.");
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.from("products").insert({
        name: trimmedName,
        price: numericPrice,
        category_id: selectedCategoryId,
        active: true,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      await onSave?.();
      resetForm();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save menu item."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/40 backdrop-blur-[1px] p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] bg-white rounded-2xl shadow-2xl border border-[#E8E0D7] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F0E9E1] flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#2B2119]">Add Menu Item</h3>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <RxCross2 size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#8B7B6E]">
              Item name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Iced Americano"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8B7B6E]">
                Price (៛)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="6000"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8B7B6E]">
                Category
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] bg-[#FAF7F3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
              >
                {categories.length === 0 && (
                  <option value="" disabled>
                    Loading...
                  </option>
                )}
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name.trim()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-[#FADEDF] text-[#B8413E] px-3.5 py-2.5 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="h-11 px-4 rounded-lg border border-[#E5DDD3] text-[#7A6B5D] font-medium hover:bg-[#FAF7F3] cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="h-11 px-5 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] text-white font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
