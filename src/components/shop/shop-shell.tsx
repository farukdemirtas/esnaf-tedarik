import { Logo } from "@/components/brand";
import type { NavItem } from "@/components/panel/nav-links";
import { withBase } from "@/lib/base-path";
import { db } from "@/lib/db";
import { fmtMoney } from "@/lib/format";
import type { AuthContext } from "@/modules/auth/context";
import { unreadCount } from "@/modules/notifications/inbox";
import Link from "next/link";
import { AccountMenu } from "./account-menu";

/** Mağaza üst çubuğu: kapalı devre B2B şeridi, arama, üye ve sepet. */
export async function ShopShell({
  auth,
  nav,
  cartCount,
  cartTotal,
  children,
}: {
  auth: AuthContext;
  nav: NavItem[];
  cartCount: number;
  cartTotal?: { toString(): string } | null;
  children: React.ReactNode;
}) {
  const items = nav.filter((i) => i.href !== "/magaza/sepet" && (!i.permission || auth.permissions.has(i.permission)));
  const unread = await unreadCount(auth.userId);
  const orgName = auth.member?.name ?? null;
  const browse = items.filter((i) => ["/magaza", "/magaza/urunler", "/magaza/tedarikciler", "/magaza/kataloglar"].includes(i.href));

  const [chamber, member, districts] = await Promise.all([
    auth.chamberId
      ? db.chamber.findUnique({ where: { id: auth.chamberId }, select: { name: true, shortName: true, city: true } })
      : null,
    auth.member ? db.member.findUnique({ where: { id: auth.member.id }, select: { registryNumber: true } }) : null,
    auth.chamberId
      ? db.district.findMany({
          where: { chamberId: auth.chamberId, active: true },
          orderBy: { name: "asc" },
          take: 4,
          select: { name: true },
        })
      : [],
  ]);

  const chamberLabel = chamber?.shortName || chamber?.name || "Esnaf Odası";
  const districtLine = districts.length > 0 ? `${districts.map((d) => d.name).join(", ")} ilçelerine özel dağıtım` : chamber?.city ? `${chamber.city} üyelerine özel dağıtım` : null;

  return (
    <div className="min-h-dvh bg-[#f4f6f9]">
      <header className="sticky top-0 z-20 bg-[#0b1f33] text-white shadow-md">
        <div className="border-b border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Kapalı Devre B2B Portalı
              </span>
              {member && (
                <span className="text-slate-300">
                  Üye sicil: <strong className="font-semibold text-white tabular-nums">{member.registryNumber}</strong>
                  {orgName ? ` (${orgName})` : ""}
                </span>
              )}
              {districtLine && <span className="hidden font-medium text-amber-200 lg:inline">{districtLine}</span>}
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:px-4">
          <Link href="/magaza" aria-label="Mağaza ana sayfa" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
            <Logo inverted />
          </Link>
          <form method="get" action={withBase("/magaza/urunler")} role="search" className="hidden min-w-0 flex-1 md:block">
            <label className="sr-only" htmlFor="shop-search">
              Ürün ara
            </label>
            <input
              id="shop-search"
              type="search"
              name="q"
              placeholder="Toptan ürün, marka veya tedarikçi firma ara..."
              className="w-full rounded-xl border-0 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-amber-400/40"
            />
          </form>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
            <Link
              href="/magaza/bildirimler"
              className="relative rounded-xl p-2 text-sky-100 transition hover:bg-white/10 hover:text-white"
              aria-label={unread ? `Bildirimler, ${unread} okunmamış` : "Bildirimler"}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-slate-950">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
            <AccountMenu
              name={auth.fullName}
              org={orgName}
              kicker="Onaylı oda üyesi"
              tone="dark"
              links={items.map((i) => ({ href: i.href, label: i.label }))}
            />
            <Link
              href="/magaza/sepet"
              className="relative flex items-center gap-2 rounded-xl bg-orange-500 px-3 py-2 text-white shadow-md transition hover:bg-orange-600"
              aria-label={cartCount > 0 ? `Sepet, ${cartCount} ürün${cartTotal ? `, ${fmtMoney(cartTotal)}` : ""}` : "Sepet"}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6h15l-1.5 9h-12L5 3H2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="20" r="1.4" fill="currentColor" stroke="none" />
                <circle cx="18" cy="20" r="1.4" fill="currentColor" stroke="none" />
              </svg>
              <span className="text-left leading-tight">
                <span className="block text-[11px] font-medium text-orange-100">Sepetim</span>
                <span className="block text-sm font-extrabold tabular-nums">
                  {cartCount} ürün{cartTotal ? ` · ${fmtMoney(cartTotal)}` : ""}
                </span>
              </span>
            </Link>
          </div>
        </div>

        <form method="get" action={withBase("/magaza/urunler")} role="search" className="mx-auto max-w-7xl px-3 pb-3 md:hidden">
          <label className="sr-only" htmlFor="shop-search-mobile">
            Ürün ara
          </label>
          <input
            id="shop-search-mobile"
            type="search"
            name="q"
            placeholder="Toptan ürün, marka veya tedarikçi ara..."
            className="w-full rounded-xl border-0 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none"
          />
        </form>

        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-3" aria-label="Mağaza">
          {browse.map((item) => (
            <Link key={item.href} href={item.href} className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/20">
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-4 lg:py-5">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-slate-700">{chamber?.name ?? chamberLabel}</p>
          <p>Üyelere özel kapalı devre toptan tedarik</p>
        </div>
      </footer>
    </div>
  );
}
