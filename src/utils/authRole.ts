export type UserRole = "owner" | "staff";

export function getUserRole(
  appMetadata?: Record<string, unknown> | null
): UserRole {
  return appMetadata?.role === "owner" ? "owner" : "staff";
}

export function isOwnerRole(
  appMetadata?: Record<string, unknown> | null
): boolean {
  return getUserRole(appMetadata) === "owner";
}
