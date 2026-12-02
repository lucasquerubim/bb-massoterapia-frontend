import { Link, usePathname } from "expo-router";

import { cn } from "@/lib/cn";

/**
 * Link de navegação com item ativo pela rota atual (corrige o bug do protótipo — handoff §05).
 * Ativo: azul de marca; demais: texto secundário. `/` só é ativo em correspondência exata.
 * A função pura é a MESMA da web.
 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({ href, children }: { href: string; children: string }) {
  const active = isActivePath(usePathname(), href);
  return (
    <Link
      href={href as never}
      accessibilityState={{ selected: active }}
      className={cn("py-2 text-body font-semibold", active ? "text-brand-blue" : "text-ink-secondary")}
    >
      {children}
    </Link>
  );
}
