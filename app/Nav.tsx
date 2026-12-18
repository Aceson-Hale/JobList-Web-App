"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/jobs", label: "Jobs" },
  { href: "/about", label: "About" },
];

// "/" only matches the homepage itself. Other links also match the pages
// under them, so "Jobs" stays highlighted on /jobs/JOB-001.
function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavBar({ pathname }: { pathname: string | null }) {
  // Only matters under 640px wide, where the links fold into the ☰ menu.
  // On wider screens the CSS always shows the links and hides the button.
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="site-nav" aria-label="Main">
      <div className="container site-nav__inner">
        <Link href="/" className="site-nav__brand">
          FixList
        </Link>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={isOpen}
          aria-controls="site-nav-links"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen((open) => !open)}
        >
          ☰
        </button>

        <div
          id="site-nav-links"
          className={`site-nav__links${isOpen ? " site-nav__links--open" : ""}`}
        >
          {links.map(({ href, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={active ? "site-nav__link--active" : undefined}
                aria-current={active ? "page" : undefined}
                // Close the menu once a link is tapped.
                onClick={() => setIsOpen(false)}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

// Reads the current URL, so it needs "use client".
export default function Nav() {
  const pathname = usePathname();
  return <NavBar pathname={pathname} />;
}

// Same nav with nothing highlighted. layout.tsx shows it inside <Suspense>
// while usePathname waits for the URL on pages like /jobs/[id], whose id
// isn't known at build time (a Cache Components rule).
export function NavFallback() {
  return <NavBar pathname={null} />;
}
