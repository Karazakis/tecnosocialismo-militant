import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title:"Militant | Centro operativo", description:"Portale riservato per coordinare il progetto Tecnosocialismo.", robots:{ index:false, follow:false, nocache:true } };
export default function RootLayout({ children }:{ children:React.ReactNode }) { return <html lang="it"><body>{children}</body></html>; }
