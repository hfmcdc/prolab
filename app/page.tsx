import Link from "next/link";
export default function H(){return <><h1>PROLAB</h1><p><b>Learn. Experiment. Understand.</b> Free practical learning for CBSE Class 12. No login, no payment.</p>
<Link className="card" href="/lab/physics"><h3>Physics Lab</h3>Experiment write-ups with live calculators.</Link>
<Link className="card" href="/lab/chemistry"><h3>Chemistry Lab</h3>Titration and more, with balanced equations and safety notes.</Link>
<Link className="card" href="/viva"><h3>Viva Practice</h3>Questions from every experiment, scored locally.</Link></>}
