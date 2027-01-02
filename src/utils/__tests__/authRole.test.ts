import { describe, expect, it } from "vitest";
import { getUserRole, isOwnerRole } from "../authRole";

describe("authRole utilities", () => {
  it("grants owner role only when app_metadata.role is strictly 'owner'", () => {
    expect(getUserRole({ role: "owner" })).toBe("owner");
    expect(isOwnerRole({ role: "owner" })).toBe(true);
  });

  it("fails closed to staff for missing, unknown, or differently cased roles", () => {
    expect(getUserRole(undefined)).toBe("staff");
    expect(getUserRole(null)).toBe("staff");
    expect(getUserRole({})).toBe("staff");
    expect(getUserRole({ role: "staff" })).toBe("staff");
    expect(getUserRole({ role: "OWNER" })).toBe("staff");
    expect(getUserRole({ role: "admin" })).toBe("staff");
    expect(isOwnerRole({ role: "staff" })).toBe(false);
    expect(isOwnerRole({ role: "OWNER" })).toBe(false);
    expect(isOwnerRole(null)).toBe(false);
  });
});
