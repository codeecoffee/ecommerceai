import {
  Blocks,
  Briefcase,
  CookingPot,
  Headphones,
  House,
  PawPrint,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import ThemeToggle from "@/components/ThemeToggle";
import CategoryPills from "@/components/CategoryPills";

const categories = [
  { label: "Electronics", href: "/c/electronics", icon: Headphones },
  { label: "Toys", href: "/c/toys", icon: Blocks },
  { label: "Pets", href: "/c/pets", icon: PawPrint },
  { label: "Office", href: "/c/office", icon: Briefcase },
  { label: "Kitchen", href: "/c/kitchen", icon: CookingPot },
  { label: "Home", href: "/c/home", icon: House },
];

export default function Navbar({
  active = "Electronics",
  cartCount = 2,
}: {
  active?: string;
  cartCount?: number;
}) {
  return (
    <header className="sticky top-0 z-50">
      {/*yellow banner */}
      <div className="bg-accent text-accent-ink">
        <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs font-medium">
          Free delivery over $50 and free returns for 30 days
        </p>
      </div>

      <nav className="border-b border-line bg-page">
        {/*1st line: logo, search, actions*/}
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center gap-4 py-4 md:gap-6">
            <Link href="/">
              <Image
                src="/orla-logo.svg"
                alt="logo"
                width={120}
                height={40}
                className="dark:hidden"
              />
              <Image
                src="/orla-logo-dark.svg"
                alt="logo"
                width={120}
                height={40}
                className="hidden dark:block"
              />
            </Link>

            <form role="search" className="relative flex-1">
              <input
                type="search"
                placeholder="Search headphones, toys, cookware..."
                className="h-12 w-full rounded-full border border-line bg-raised pl-5 pr-14 text-sm text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/40"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-ink hover:brightness-95"
              >
                <Search className="size-4" />
              </button>
            </form>

            <div className="flex shrink-0 items-center gap-2 md:gap-3">
              <Link
                className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold hover:bg-raised"
                href="/login"
              >
                <User className="size-4" />
                <span className="hidden md:inline">Sign in</span>
              </Link>
              <ThemeToggle />
              <Link
                href="/cart"
                className="flex items-center gap-2 rounded-full bg-ink py-1.5 pl-4 pr-1.5 text-sm font-semibold text-page"
              >
                <ShoppingBag className="size-4" />
                <span className="hidden sm:inline">Cart</span>
                <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">
                  {cartCount}
                </span>
              </Link>
            </div>
          </div>
          {/*2nd line: category pills */}
          <CategoryPills />
        </div>
      </nav>
    </header>
  );
}
