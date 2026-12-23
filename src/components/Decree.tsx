import Link from "next/link";
import { Emblem } from "./Emblem";

export function Decree({ recipientName, title, department, href, note }: {
  recipientName: string; title: string; department: string; href: string; note?: string;
}) {
  return (
    <Link href={href} className="decree parchment">
      <Emblem size={48} className="mx-auto" />
      <h3>{title}</h3>
      <p>awarded to <strong>{recipientName}</strong></p>
      <p className="text-base italic opacity-70">{note ?? department}</p>
    </Link>
  );
}
