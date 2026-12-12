import "./globals.css";import Link from "next/link";
export const metadata={title:"PROLAB",description:"Free virtual practicals for CBSE Class 12"};
export default function L({children}:{children:React.ReactNode}){return <html lang="en"><body><header className="noprint"><Link href="/" className="logo">PROLAB</Link><Link href="/lab/physics">Physics</Link><Link href="/lab/chemistry">Chemistry</Link><Link href="/viva">Viva</Link><Link href="/progress">Progress</Link></header><main>{children}</main></body></html>}
