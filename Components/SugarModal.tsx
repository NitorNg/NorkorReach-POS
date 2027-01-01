import React from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import type { CartItem, MenuItems, SweetenerType } from "../src/types";

interface SugarModalProps {
  handleAddSugar: (item: CartItem) => void;
  selected?: MenuItems;
  isCoffee?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const SWEETENERS: readonly SweetenerType[] = [
  "Regular",
  "Cream",
  "Caramel",
  "Vanilla",
];

const PRESETS: readonly number[] = [0, 25, 50, 75, 100];
const MAX_SUGAR = 150;
const EXTRA_SHOT_PRICE = 2000;
const MAX_EXTRA_SHOTS = 4;

function clampSugar(val: number): number {
  return Math.min(MAX_SUGAR, Math.max(0, Math.round(val)));
}

export default function SugarModal(props: SugarModalProps) {
  const [sugarLevel, setSugarLevel] = React.useState<number>(100);
  const [customOpen, setCustomOpen] = React.useState<boolean>(false);
  const [extraShots, setExtraShots] = React.useState<number>(0);
  const [sweetener, setSweetener] = React.useState<SweetenerType>("Regular");

  function resetState() {
    setSugarLevel(100);
    setCustomOpen(false);
    setExtraShots(0);
    setSweetener("Regular");
  }

  function handleClose() {
    resetState();
    props.onClose();
  }

  const activeExtraShots = props.isCoffee ? extraShots : 0;
  const extraShotCost = activeExtraShots * EXTRA_SHOT_PRICE;
  const finalUnitPrice = (props.selected?.price ?? 0) + extraShotCost;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!props.selected) return;

    props.handleAddSugar({
      id: props.selected.id,
      name: props.selected.name.trim(),
      quantity: props.selected.quantity,
      price: finalUnitPrice,
      sugar: sugarLevel,
      ...(props.isCoffee ? { extraShots: activeExtraShots, sweetener } : {}),
    });

    resetState();
    props.onClose();
  }

  const isCustomValue = !PRESETS.includes(sugarLevel);
  const customActive = customOpen || isCustomValue;
  const sliderFillPct = (sugarLevel / MAX_SUGAR) * 100;

  return (
    <div>
      {/* Backdrop */}
      <div
        className={`fixed top-0 bottom-0 left-0 right-[22.5rem] bg-[#2B1F17]/35 z-10 transition-opacity ease-out duration-200 will-change-[opacity] ${
          props.isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Minimal Bottom Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-[22.5rem] bg-white rounded-t-3xl border-t border-[#E5DBD0] shadow-xl flex flex-col py-5 px-7 gap-4 z-20 transform-gpu will-change-transform transition-transform duration-200 ease-out ${
          props.isOpen
            ? "translate-y-0 pointer-events-auto"
            : "translate-y-full pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="font-bold text-lg text-[#2B2119] truncate">
              {props.selected?.name?.trim() || "Customize"}
            </span>
            {props.selected && (
              <>
                <span className="text-sm font-semibold text-[#6B4A35] tabular-nums shrink-0">
                  {finalUnitPrice.toLocaleString()}៛
                </span>
                {extraShotCost > 0 && (
                  <span className="text-xs text-[#8B7B6E] tabular-nums shrink-0">
                    (+{extraShotCost.toLocaleString()}៛)
                  </span>
                )}
              </>
            )}
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-xl bg-[#F4EFEA] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0"
            onClick={handleClose}
            aria-label="Close customization modal"
          >
            <RxCross2 size={17} />
          </button>
        </div>

        <form id="sugarForm" onSubmit={handleSubmit} className="space-y-4">
          {/* Coffee-Only Split Row: Sweetener + Extra Shot */}
          {props.isCoffee && (
            <div className="flex flex-wrap sm:flex-nowrap items-end gap-3">
              <div className="flex-1 min-w-[210px] space-y-1.5">
                <span className="block text-xs font-medium text-[#8B7B6E]">
                  Sweetener
                </span>
                <div className="grid grid-cols-4 p-1 rounded-xl bg-[#F4EFEA]">
                  {SWEETENERS.map((opt) => {
                    const active = sweetener === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSweetener(opt)}
                        className={`h-9 rounded-lg text-sm transition cursor-pointer ${
                          active
                            ? "bg-[#6B4A35] text-white font-semibold shadow-xs"
                            : "text-[#6E5F53] hover:text-[#2B2119] font-medium"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="shrink-0 space-y-1.5">
                <span className="block text-xs font-medium text-[#8B7B6E]">
                  Extra Shot
                </span>
                {extraShots === 0 ? (
                  <button
                    type="button"
                    onClick={() => setExtraShots(1)}
                    className="h-11 px-3.5 rounded-xl border border-[#DFD5CA] bg-[#FAF7F3] text-[#2B2119] hover:border-[#6B4A35] text-sm font-medium transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>+ Extra Shot</span>
                    <span className="text-xs text-[#8B7B6E] tabular-nums">
                      +2k
                    </span>
                  </button>
                ) : (
                  <div className="h-11 px-1.5 rounded-xl bg-[#6B4A35] text-white flex items-center gap-2 shadow-xs">
                    <button
                      type="button"
                      onClick={() => setExtraShots((s) => Math.max(0, s - 1))}
                      aria-label="Remove extra shot"
                      className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="min-w-[64px] text-center text-sm font-semibold tabular-nums whitespace-nowrap">
                      +{extraShots} {extraShots === 1 ? "Shot" : "Shots"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExtraShots((s) => Math.min(MAX_EXTRA_SHOTS, s + 1))
                      }
                      disabled={extraShots >= MAX_EXTRA_SHOTS}
                      aria-label="Add extra shot"
                      className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Minimal Sweetness Strip + On-Demand Custom Slider */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#8B7B6E]">
              Sweetness
            </span>
            <div className="grid grid-cols-6 p-1 rounded-xl bg-[#F4EFEA] gap-0.5">
              {PRESETS.map((level) => {
                const active = !customOpen && sugarLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      setSugarLevel(level);
                      setCustomOpen(false);
                    }}
                    className={`h-9 rounded-lg text-sm tabular-nums transition cursor-pointer ${
                      active
                        ? "bg-[#6B4A35] text-white font-semibold shadow-xs"
                        : "text-[#6E5F53] hover:text-[#2B2119] font-medium"
                    }`}
                  >
                    {level}%
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCustomOpen((prev) => !prev)}
                className={`h-9 rounded-lg text-sm tabular-nums transition cursor-pointer ${
                  customActive
                    ? "bg-[#6B4A35] text-white font-semibold shadow-xs"
                    : "text-[#6E5F53] hover:text-[#2B2119] font-medium"
                }`}
              >
                {isCustomValue ? `${sugarLevel}%` : "Custom"}
              </button>
            </div>

            {customOpen && (
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#FAF7F3] border border-[#E8E0D7]">
                <button
                  type="button"
                  onClick={() => setSugarLevel((prev) => clampSugar(prev - 5))}
                  disabled={sugarLevel <= 0}
                  aria-label="Decrease sweetness by 5%"
                  className="w-7 h-7 rounded-lg bg-white border border-[#DFD5CA] text-[#2B2119] hover:border-[#6B4A35] disabled:opacity-40 flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <FiMinus size={14} />
                </button>
                <input
                  type="range"
                  min={0}
                  max={MAX_SUGAR}
                  step={5}
                  value={sugarLevel}
                  onChange={(e) => setSugarLevel(Number(e.target.value))}
                  aria-label="Custom sweetness slider"
                  className="sweetness-slider flex-1 cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #6B4A35 0%, #6B4A35 ${sliderFillPct}%, #E8E0D7 ${sliderFillPct}%, #E8E0D7 100%)`,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSugarLevel((prev) => clampSugar(prev + 5))}
                  disabled={sugarLevel >= MAX_SUGAR}
                  aria-label="Increase sweetness by 5%"
                  className="w-7 h-7 rounded-lg bg-white border border-[#DFD5CA] text-[#2B2119] hover:border-[#6B4A35] disabled:opacity-40 flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <FiPlus size={14} />
                </button>
                <span className="min-w-[42px] text-right text-sm font-bold text-[#6B4A35] tabular-nums shrink-0">
                  {sugarLevel}%
                </span>
              </div>
            )}
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full h-11 px-5 rounded-xl bg-[#6B4A35] hover:bg-[#583B29] active:scale-[0.99] text-white font-semibold text-sm transition cursor-pointer flex items-center justify-between"
          >
            <span>Add to Order</span>
            <span className="px-2.5 py-0.5 rounded-md bg-white/15 tabular-nums text-xs">
              {finalUnitPrice.toLocaleString()}៛
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
