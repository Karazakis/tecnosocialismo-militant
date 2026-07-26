import { MilitantApp } from "@/app/militant-app";
import { getPortalAccess } from "@/lib/access";

export const dynamic = "force-dynamic";
export default async function Home() { return <MilitantApp access={await getPortalAccess()} />; }
