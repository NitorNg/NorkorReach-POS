import { describe, expect, it } from "vitest";
import type { SweetenerType } from "../../types";
import {
  formatOrderItemPersistedName,
  parseOrderItemDisplay,
} from "../orderItemFormat";

describe("orderItemFormat utilities", () => {
  it("round-trips base name, extra shots, sweetener, and sugar across all combinations", () => {
    const sweeteners: SweetenerType[] = [
      "Regular",
      "Cream",
      "Caramel",
      "Vanilla",
    ];
    const shotsList = [0, 1, 2, 4];
    const sugars = [0, 25, 50, 100, 135];

    for (const sweetener of sweeteners) {
      for (const shots of shotsList) {
        for (const sugar of sugars) {
          const persisted = formatOrderItemPersistedName(
            "  Iced Latte ",
            shots,
            sweetener
          );
          const idempotent = formatOrderItemPersistedName(
            persisted,
            shots,
            sweetener
          );
          expect(idempotent).toBe(persisted);

          const parsed = parseOrderItemDisplay({
            name: persisted,
            sugar,
          });

          expect(parsed.displayName).toBe("Iced Latte");
          expect(parsed.extraShots).toBe(shots);
          expect(parsed.sweetener).toBe(sweetener);
          expect(parsed.shotLabel).toBe(
            shots === 0
              ? null
              : shots === 1
                ? "+1 Extra Shot"
                : `+${shots} Extra Shots`
          );
          expect(parsed.sweetnessLabel).toBe(
            sweetener === "Regular"
              ? `Sugar ${sugar}%`
              : `${sweetener} ${sugar}%`
          );
        }
      }
    }
  });
});
