import type { SweetenerType } from "../types";

const MODIFIER_SUFFIX_RE =
  /\s*\(((?:\+\d+ Shots?(?:,\s*(?:Cream|Caramel|Vanilla))?)|(?:Cream|Caramel|Vanilla))\)$/;

export function formatOrderItemPersistedName(
  baseName: string,
  extraShots?: number,
  sweetener?: SweetenerType
): string {
  const cleanBase = baseName.trim().replace(MODIFIER_SUFFIX_RE, "");
  const mods: string[] = [];
  if (extraShots && extraShots > 0) {
    mods.push(`+${extraShots} ${extraShots === 1 ? "Shot" : "Shots"}`);
  }
  if (sweetener && sweetener !== "Regular") {
    mods.push(sweetener);
  }
  return mods.length > 0 ? `${cleanBase} (${mods.join(", ")})` : cleanBase;
}

export interface ParsedOrderItemDisplay {
  displayName: string;
  extraShots: number;
  sweetener: SweetenerType;
  shotLabel: string | null;
  sweetnessLabel: string | null;
}

export function parseOrderItemDisplay(item: {
  name: string;
  sugar?: number | null;
  extraShots?: number;
  sweetener?: SweetenerType;
}): ParsedOrderItemDisplay {
  const trimmedName = item.name.trim();
  const match = trimmedName.match(MODIFIER_SUFFIX_RE);
  const displayName = match
    ? trimmedName.slice(0, match.index).trim()
    : trimmedName;

  let parsedExtraShots = 0;
  let parsedSweetener: SweetenerType | undefined;

  if (match) {
    const inner = match[1];
    const shotMatch = inner.match(/\+(\d+) Shots?/);
    if (shotMatch) {
      parsedExtraShots = Number(shotMatch[1]);
    }
    if (inner.includes("Cream")) {
      parsedSweetener = "Cream";
    } else if (inner.includes("Caramel")) {
      parsedSweetener = "Caramel";
    } else if (inner.includes("Vanilla")) {
      parsedSweetener = "Vanilla";
    }
  }

  const extraShots =
    item.extraShots && item.extraShots > 0 ? item.extraShots : parsedExtraShots;
  const sweetener: SweetenerType =
    (item.sweetener && item.sweetener !== "Regular"
      ? item.sweetener
      : parsedSweetener) ?? "Regular";

  const shotLabel =
    extraShots > 0
      ? `+${extraShots} ${extraShots === 1 ? "Extra Shot" : "Extra Shots"}`
      : null;

  let sweetnessLabel: string | null = null;
  if (item.sugar != null) {
    sweetnessLabel =
      sweetener !== "Regular"
        ? `${sweetener} ${item.sugar}%`
        : `Sugar ${item.sugar}%`;
  } else if (sweetener !== "Regular") {
    sweetnessLabel = sweetener;
  }

  return {
    displayName,
    extraShots,
    sweetener,
    shotLabel,
    sweetnessLabel,
  };
}
