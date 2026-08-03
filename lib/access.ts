import { headers } from "next/headers";
import type { Actor, PortalAccess } from "@/lib/types";

const AUTH_ORIGIN = process.env.AUTH_ORIGIN ?? "https://login.tecnosocialismo.com";

export async function getPortalAccess(): Promise<PortalAccess> {
  if (process.env.MILITANT_INTERFACE_PREVIEW === "true") {
    return { state: "authorized", member: { id: "preview-owner", name: "Anteprima", email: "anteprima@tecnosocialismo.com", role: "owner", status: "active", areas: ["tutto"], addedAt: new Date().toISOString(), level: 4, points: 860, permissions: ["dashboard:view","tasks:view","feedback:view","services:view","members:view","tasks:comment","tasks:update-own","feedback:create","tasks:create","tasks:manage","feedback:manage","tasks:delete","members:manage","owners:manage"] } };
  }
  const cookie = (await headers()).get("cookie");
  if (!cookie) return { state: "unauthenticated" };
  try {
    const response = await fetch(`${AUTH_ORIGIN}/api/militant/session`, { headers: { cookie }, cache: "no-store" });
    if (response.status === 401) return { state: "unauthenticated" };
    if (response.status === 403) return { state: "denied" };
    if (!response.ok) return { state: "denied" };
    return { state: "authorized", member: ((await response.json()) as { member: Actor }).member };
  } catch { return { state: "denied" }; }
}
