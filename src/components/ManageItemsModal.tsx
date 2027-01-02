import React from "react";
import { FiSearch, FiTrash2 } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import useCategory from "../hooks/useCategory";
import { useManageProducts } from "../hooks/useManageProducts";

interface ManageItemsModalProps {
  onClose: () => void;
  onChange?: () => void | Promise<void>;
}

type Filter = "all" | "hidden" | string;

export default function ManageItemsModal({
  onClose,
  onChange,
}: ManageItemsModalProps) {
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [confirmId, setConfirmId] = React.useState<string | null>(null);

  const { category: categories } = useCategory();
  const { products, isLoading, errorMsg, busyId, setProductActive } =
    useManageProducts(onChange);

  const hiddenCount = products.filter((p) => !p.active).length;

  const visible = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === "hidden") {
        if (p.active) return false;
      } else {
        if (!p.active) return false;
        if (filter !== "all" && p.category_id !== filter) return false;
      }
      return q === "" || p.name.toLowerCase().includes(q);
    });
  }, [products, search, filter]);

  async function handleToggleActive(id: string, active: boolean) {
    const ok = await setProductActive(id, active);
    if (ok) {
      setConfirmId(null);
    }
  }

  const pillBase =
    "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer";
  const pillOn = "bg-[#6B4A35] text-white";
  const pillOff =
    "bg-[#F2ECE5] text-[#6E5F53] hover:text-[#2B2119] hover:bg-[#E9DFD4]";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/40 backdrop-blur-[1px] p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] bg-white rounded-2xl shadow-2xl border border-[#E8E0D7] overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="px-6 py-4 border-b border-[#F0E9E1] flex items-center justify-between shrink-0">
          <h3 className="text-lg font-bold text-[#2B2119]">Manage Items</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <RxCross2 size={18} />
          </button>
        </div>

        <div className="px-6 pt-4 pb-3 space-y-3 shrink-0">
          <div className="relative">
            <FiSearch
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7B6E]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items"
              className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-[#E5DDD3] text-sm text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`${pillBase} ${filter === "all" ? pillOn : pillOff}`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                className={`${pillBase} ${filter === c.id ? pillOn : pillOff}`}
              >
                {c.name.trim()}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFilter("hidden")}
              className={`${pillBase} ${filter === "hidden" ? pillOn : pillOff}`}
            >
              Hidden ({hiddenCount})
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-6 mb-3 rounded-lg bg-[#FADEDF] text-[#B8413E] px-3.5 py-2.5 text-xs shrink-0">
            {errorMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto border-t border-[#F0E9E1]">
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <div className="w-7 h-7 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
            </div>
          ) : visible.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#8B7B6E]">
              {filter === "hidden" ? "No hidden items" : "No items match"}
            </div>
          ) : (
            visible.map((p) => {
              const isConfirming = confirmId === p.id;
              const isBusy = busyId === p.id;
              return (
                <div
                  key={p.id}
                  className={`px-6 py-3 border-b border-[#F3EDE6] flex items-center gap-3 ${
                    isConfirming ? "bg-[#FDF6F3]" : ""
                  }`}
                >
                  <div className="w-11 h-11 rounded-lg bg-[#F2ECE5] overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={p.image_url || "/cup.svg"}
                      alt=""
                      className={
                        p.image_url
                          ? "w-full h-full object-contain"
                          : "w-6 h-6 opacity-70"
                      }
                    />
                  </div>

                  {isConfirming ? (
                    <>
                      <div className="flex-1 min-w-0 text-sm text-[#2B2119]">
                        Remove <span className="font-semibold">{p.name}</span>{" "}
                        from the menu?
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        disabled={isBusy}
                        className="h-9 px-3 rounded-lg border border-[#E5DDD3] text-xs font-medium text-[#7A6B5D] hover:bg-[#FAF7F3] cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(p.id, false)}
                        disabled={isBusy}
                        className="h-9 px-3.5 rounded-lg bg-[#B8413E] hover:bg-[#A23532] text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0"
                      >
                        {isBusy ? "Removing..." : "Remove"}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#2B2119] truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-[#8B7B6E] tabular-nums">
                          {p.price.toLocaleString()}៛
                        </div>
                      </div>
                      {p.active ? (
                        <button
                          type="button"
                          onClick={() => setConfirmId(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="w-9 h-9 rounded-lg text-[#B3A598] hover:text-[#B8413E] hover:bg-[#FADEDF]/60 flex items-center justify-center transition cursor-pointer shrink-0"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(p.id, true)}
                          disabled={isBusy}
                          className="h-9 px-3.5 rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] hover:border-[#6B4A35] text-xs font-semibold text-[#6B4A35] transition cursor-pointer disabled:opacity-60 shrink-0"
                        >
                          {isBusy ? "Restoring..." : "Restore"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
