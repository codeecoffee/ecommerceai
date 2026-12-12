"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Blocks,
  Briefcase,
  CookingPot,
  Headphones,
  House,
  PawPrint,
} from "lucide-react";

const categories = [
  { label: "Electronics", href: "/c/electronics", icon: Headphones },
  { label: "Toys", href: "/c/toys", icon: Blocks },
  { label: "Pets", href: "/c/pets", icon: PawPrint },
  { label: "Office", href: "/c/office", icon: Briefcase },
  { label: "Kitchen", href: "/c/kitchen", icon: CookingPot },
  { label: "Home", href: "/c/home", icon: House },
];

export default function CategoryPills() {
  const pathname = usePathname();
  return (
    <ul className="flex gap-2 overflow-x-auto pb-4 [scrollbar-width:none] ">
      {categories.map(({ label, href, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={label} className="shrink-0">
            <Link
              href={href}
              className={`flex h-10 items-center gap-2 rounded-full border pl-1.5 pr-4 text-sm font-semibold transition-colors ${
                isActive
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line bg-raised text-ink hover:border-accent"
              }`}
            >
              <span>
                <Icon className="size-3.5" />
              </span>
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
