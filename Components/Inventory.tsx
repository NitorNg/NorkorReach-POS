import React from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import Sidebar from "./Sidebar";
import UpdateStockModal from "./UpdateStockModal";
import useInventory, {
  getStockStatus,
  formatShortDate,
  formatLastUpdatedHeader,
} from "../src/hooks/useInventory";

const CATEGORY_TABS = [
  "All",
  "Coffee",
  "Dairy",
  "Syrups & Sugar",
  "Matcha & Tea",
  "Packaging",
];

type StatusFilter = null | "low"  | "out"

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  low_threshold: string | number;
}

interface ModalState {
  open: boolean;
  item: InventoryItem | null;
  mode: "add_stock" | "set_stock" | "new_item" ;
}

const STATUS_STYLE = {
  in_stock: {
    label: "In stock",
    cls: "bg-[#E5F2E8] text-[#2E7D46]",
  },
  low: {
    label: "Low",
    cls: "bg-[#FBF0D9] text-[#A67119]",
  },
  out: {
    label: "Out",
    cls: "bg-[#FADEDF] text-[#B8413E]",
  },
};

export default function Inventory() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [activeCategory, setActiveCategory] = React.useState("All");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>(null); // null | "low" | "out"
  const [search, setSearch] = React.useState("");
  const [modalState, setModalState] = React.useState<ModalState>({
    open: false,
    item: null,
    mode: "add_stock",
  });

  const { items, updateItemStock, addInventoryItem } = useInventory();

  const lowCount = items.filter((i) => getStockStatus(i) === "low").length;
  const outCount = items.filter((i) => getStockStatus(i) === "out").length;
  const latestUpdatedAt = items.reduce<string | null>((latest, item) => {
    if (!item.updated_at) return latest;
    return !latest || new Date(item.updated_at) > new Date(latest)
      ? item.updated_at
      : latest;
  }, null);

  const filteredItems = items.filter((item) => {
    const matchesCat =
      activeCategory === "All" || item.category === activeCategory;
    const matchesStatus =
      !statusFilter || getStockStatus(item) === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesStatus && matchesSearch;
  });

  return (
    <div className="w-full min-h-screen bg-[#F8F5F1] text-[#2B2119] px-8 py-7">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-md hover:bg-[#EFEAE3] transition cursor-pointer"
              aria-label="Open menu"
            >
              <GiHamburgerMenu size={20} />
            </button>

            <h1 className="text-[1.75rem] font-bold tracking-tight text-[#2B2119]">
              Inventory
            </h1>
          </div>

          {/* Search + Update Stock CTA */}
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items"
              className="w-60 sm:w-64 h-11 px-4 rounded-lg bg-white border border-[#E5DDD3] text-sm text-[#2B2119] placeholder:text-[#9A8C80] focus:outline-none focus:border-[#6B4A35]"
            />
            <button
              type="button"
              onClick={() =>
                setModalState({
                  open: true,
                  item: null,
                  mode: "add_stock",
                })
              }
              className="h-11 px-5 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] active:scale-[0.99] text-white text-sm font-semibold transition cursor-pointer shrink-0"
            >
              Update stock
            </button>
          </div>
        </header>

        {/* 4 Summary Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter(null)}
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer ${
              statusFilter === null
                ? "border-[#E8E0D7]"
                : "border-[#E8E0D7] opacity-80 hover:opacity-100"
            }`}
          >
            <div className="text-sm text-[#8B7B6E]">Items tracked</div>
            <div className="text-[1.75rem] font-bold text-[#2B2119] mt-2 tabular-nums leading-none">
              {items.length}
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === "low" ? null : "low"))
            }
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer ${
              statusFilter === "low"
                ? "border-[#D99B26] ring-1 ring-[#D99B26]/30"
                : "border-[#E8E0D7] hover:border-[#D8CEC3]"
            }`}
          >
            <div className="flex items-center gap-2 text-sm text-[#8B7B6E]">
              <span className="w-2 h-2 rounded-full bg-[#D99B26]" />
              <span>Low stock</span>
            </div>
            <div className="text-[1.75rem] font-bold text-[#2B2119] mt-2 tabular-nums leading-none">
              {lowCount}
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === "out" ? null : "out"))
            }
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer ${
              statusFilter === "out"
                ? "border-[#DC5B4B] ring-1 ring-[#DC5B4B]/30"
                : "border-[#E8E0D7] hover:border-[#D8CEC3]"
            }`}
          >
            <div className="flex items-center gap-2 text-sm text-[#8B7B6E]">
              <span className="w-2 h-2 rounded-full bg-[#DC5B4B]" />
              <span>Out of stock</span>
            </div>
            <div className="text-[1.75rem] font-bold text-[#2B2119] mt-2 tabular-nums leading-none">
              {outCount}
            </div>
          </button>

          <div className="bg-white rounded-xl p-5 border border-[#E8E0D7]">
            <div className="text-sm text-[#8B7B6E]">Last updated</div>
            <div className="text-lg font-semibold text-[#2B2119] mt-2.5 tabular-nums leading-tight">
              {formatLastUpdatedHeader(latestUpdatedAt)}
            </div>
          </div>
        </section>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "bg-[#6B4A35] text-white font-medium"
                    : "text-[#7A6B5D] hover:bg-[#EFEAE3]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Stock Table */}
        <div className="bg-white border border-[#E8E0D7] rounded-xl overflow-hidden">
          <div className="grid grid-cols-[2.2fr_1.1fr_1fr_1fr] px-6 py-3.5 bg-[#FBF9F6] border-b border-[#EFE8DF] text-xs font-medium uppercase tracking-wider text-[#8B7B6E]">
            <span>Item</span>
            <span>In stock</span>
            <span>Status</span>
            <span>Last updated</span>
          </div>

          {filteredItems.length > 0 ? (
            <div className="divide-y divide-[#F0E9E1]">
              {filteredItems.map((item) => {
                const statusKey = getStockStatus(item);
                const badge = STATUS_STYLE[statusKey];
                return (
                  <div
                    key={item.id}
                    onClick={() =>
                      setModalState({ open: true, item, mode: "add_stock" })
                    }
                    className="grid grid-cols-[2.2fr_1.1fr_1fr_1fr] items-center px-6 py-4 hover:bg-[#FCFBF9] transition cursor-pointer"
                  >
                    <div className="min-w-0 pr-4">
                      <div className="text-[15px] font-medium text-[#2B2119] truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#8B7B6E] mt-0.5">
                        {item.category}
                      </div>
                    </div>

                    <div className="text-[15px] font-semibold text-[#2B2119] tabular-nums">
                      {item.quantity} {item.unit}
                    </div>

                    <div>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="text-sm text-[#8B7B6E] tabular-nums">
                      {formatShortDate(item.updated_at)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-[#8B7B6E]">
              No inventory items found. Tap{" "}
              <button
                type="button"
                onClick={() =>
                  setModalState({ open: true, item: null, mode: "new_item" })
                }
                className="font-semibold text-[#6B4A35] underline cursor-pointer"
              >
                Update stock
              </button>{" "}
              to add your first item.
            </div>
          )}
        </div>
      </div>

      <UpdateStockModal
        isOpen={modalState.open}
        initialItem={modalState.item}
        initialMode={modalState.mode}
        items={items}
        onClose={() => setModalState((s) => ({ ...s, open: false }))}
        onUpdateStock={updateItemStock}
        onAddItem={addInventoryItem}
      />
    </div>
  );
}
