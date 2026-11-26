import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/brand";
import { EmptyState } from "@/components/panel/ui";
import { AdBanner } from "@/components/shop/ad-banner";
import { DeliveryNotice, ProductGrid } from "@/components/shop/product-card";
import { SponsoredStrip } from "@/components/shop/sponsored-strip";
import { requirePanel } from "@/lib/auth/server";
import { chamberIdOf, memberScope } from "@/lib/auth/scope";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { listShopCatalogs } from "@/modules/revenue/catalogs";
import { shopFacets, shopHome } from "@/modules/shop/catalog";
import type { ProductSummary } from "@/modules/shop/catalog";

type HomeCampaign = NonNullable<Awaited<ReturnType<typeof shopHome>>>["campaigns"][number];

function daysLeft(endsAt: Date) {
  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 86_400_000));
}

function CampaignCard({ campaign: c }: { campaign: HomeCampaign }) {
  const left = daysLeft(c.endsAt);
  const href = `/magaza/urunler?kampanya=1&tedarikci=${encodeURIComponent(c.supplierId)}`;
  return (
    <li className="flex">
      <Link
        href={href}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md"
      >
        <div className="relative h-32 bg-[#0b1f33]">
          {c.imagePath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={withBase(`/api/files/${c.imagePath}`)} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-end bg-gradient-to-br from-[#0b1f33] to-[#1d4e89] p-3 text-sm font-extrabold text-orange-200">Oda kampanyası</div>
          )}
          <span className="absolute top-3 left-3 rounded-lg bg-orange-500 px-2 py-1 text-[11px] font-extrabold text-white">
            {c.featured ? "Öne çıkan" : "Üyelere özel"}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="truncate text-[11px] font-bold text-orange-600">{c.supplier.tradeName}</p>
          <h3 className="mt-1 line-clamp-2 text-base font-extrabold leading-snug text-[#0b1f33]">{c.title}</h3>
          {c.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{c.description}</p>}
          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <span>
              <span className="block text-2xl font-extrabold leading-none tabular-nums text-[#0b1f33]">{left}</span>
              <span className="text-[11px] font-medium text-slate-500">gün kaldı</span>
            </span>
            <span className="text-right text-xs text-slate-600">
              {c._count.discounts} ürün
              <span className="block text-slate-500">Son gün {fmtDate(c.endsAt)}</span>
            </span>
          </div>
          <span className="mt-3 flex items-center justify-center rounded-xl bg-orange-500 py-2 text-sm font-extrabold text-white transition group-hover:bg-orange-600">
            Kampanyayı seç
          </span>
        </div>
      </Link>
    </li>
  );
}

export const metadata: Metadata = { title: "Mağaza" };

function ProductShelf({ title, products, href }: { title: string; products: ProductSummary[]; href?: string }) {
  if (products.length === 0) return null;
  return (
    <section className="mt-8" aria-label={title}>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{title}</h2>
        {href && (
          <Link href={href} className="text-sm font-semibold text-brand-700 transition hover:text-brand-900 hover:underline">
            Tümünü gör →
          </Link>
        )}
      </div>
      <ProductGrid products={products} />
    </section>
  );
}

export default async function MemberHome({ searchParams }: { searchParams: Promise<{ sifre?: string }> }) {
  const auth = await requirePanel("member");
  const scope = memberScope(auth); // yalnızca kendi işletmesinin verisi
  const chamberId = chamberIdOf(auth);
  const sp = await searchParams;
  const now = new Date();
  const canShop = auth.permissions.has("memberSelf.shop");

  const [openOrders, totalOrders, home, catalogs, facets, chamber] = await Promise.all([
    db.supplierOrder.count({ where: { order: scope, status: { in: ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"] } } }),
    db.order.count({ where: scope }),
    canShop ? shopHome(auth) : null,
    canShop ? listShopCatalogs(auth).then((r) => r.items) : [],
    canShop ? shopFacets(auth) : null,
    db.chamber.findUnique({ where: { id: chamberId }, select: { name: true, shortName: true } }),
  ]);
  const categories = (facets?.categories ?? []).filter((c) => !c.parentId).slice(0, 8);
  const weekly = home && home.discounted.length > 0 ? home.discounted : (home?.newest ?? []);
  const announcements =
    home?.announcements ??
    (await db.announcement.findMany({
      where: {
        chamberId,
        audience: { in: ["ALL", "MEMBERS"] },
        publishedAt: { lte: now },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      take: 5,
    }));
  const dues = auth.member!.dues;

  return (
    <>
      <div className="mb-4 space-y-3">
        {sp.sifre && <Alert tone="success">Şifreniz değiştirildi.</Alert>}
        {dues.orderingBlocked ? (
          <Alert tone="warning">
            Vadesi geçmiş {dues.overdueCount} aidat kaydınız bulunduğu için sipariş verme geçici olarak kapalıdır. Lütfen Oda ile
            iletişime geçin.
          </Alert>
        ) : (
          dues.overdueCount > 0 && <Alert tone="info">Vadesi geçmiş {dues.overdueCount} aidat kaydınız bulunuyor.</Alert>
        )}
      </div>

      <section className="mb-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1f33] via-[#12324d] to-[#1d4e89] p-4 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="mb-2 inline-block rounded-md bg-orange-500 px-2.5 py-1 text-[11px] font-bold tracking-wide">Esnaf Odası Toptan Alım Gücü</span>
            <h1 className="text-lg font-extrabold tracking-tight text-balance sm:text-2xl">
              {chamber?.shortName || chamber?.name || "Oda"} güvencesiyle koli bazlı tedarik
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-sky-100 sm:text-sm">
              Aracısız fabrika ve ana dağıtıcı fiyatlarıyla, üye bakkallara kapıya teslim toptan alım. Onaylı tedarikçilerin odaya özel koli fiyatları.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center sm:min-w-64">
            <div className="rounded-xl bg-white/10 px-3 py-3">
              <div className="text-2xl font-extrabold tabular-nums">{openOrders}</div>
              <div className="text-[11px] text-sky-100">Devam eden sipariş</div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-3">
              <div className="text-2xl font-extrabold tabular-nums">{totalOrders}</div>
              <div className="text-[11px] text-sky-100">Toplam sipariş</div>
            </div>
          </div>
        </div>
      </section>

      {home && (
        <>
          <DeliveryNotice ctx={home.ctx} />
          <AdBanner chamberId={chamberId} slotCode="home-top" />
          {categories.length > 0 && (
            <nav aria-label="Kategoriler" className="mt-4 flex gap-2 overflow-x-auto pb-1">
              <Link href="/magaza/urunler" className="shrink-0 rounded-full bg-[#0b1f33] px-4 py-2 text-sm font-bold text-white">
                Tümü
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/magaza/urunler?kategori=${c.id}`}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:border-orange-300 hover:text-orange-700"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          )}
        </>
      )}

      {home && home.ctx.address && (
        <>
          {home.campaigns.length > 0 && (
            <section className="mt-8" aria-label="Odaya özel kampanyalar">
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-orange-600 uppercase">Üyelere özel</p>
                  <h2 className="text-xl font-extrabold tracking-tight text-[#0b1f33]">Odaya özel kampanyalar</h2>
                </div>
                <Link href="/magaza/urunler?kampanya=1" className="shrink-0 text-sm font-bold text-[#0b1f33] hover:text-orange-700 hover:underline">
                  Tümünü gör →
                </Link>
              </div>
              <ul className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {home.campaigns.slice(0, 4).map((c) => (
                  <CampaignCard key={c.id} campaign={c} />
                ))}
              </ul>
            </section>
          )}

          {catalogs.length > 0 && (
            <section className="mt-8" aria-labelledby="dijital-kataloglar">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 id="dijital-kataloglar" className="text-lg font-semibold text-slate-900">
                  Dijital kataloglar
                </h2>
                <Link href="/magaza/kataloglar" className="text-sm font-semibold text-brand-600 hover:underline">
                  Tümünü gör →
                </Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {catalogs.slice(0, 3).map((c) => (
                  <li key={c.id} className="flex">
                    <Link
                      href={`/magaza/kataloglar/${c.id}`}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
                    >
                      {c.coverPath ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={withBase(`/api/files/${c.coverPath}`)} alt="" loading="lazy" className="h-16 w-12 shrink-0 rounded border border-slate-100 bg-white object-cover" />
                      ) : (
                        <span aria-hidden="true" className="flex h-16 w-12 shrink-0 items-center justify-center rounded bg-brand-50 text-xs font-bold text-brand-700">
                          Katalog
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="line-clamp-2 block text-sm font-semibold text-slate-900">{c.title}</span>
                        <span className="block text-xs text-slate-500">
                          {c.supplier.tradeName} · {c._count.items} ürün
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <SponsoredStrip auth={auth} limit={4} />
          <ProductShelf title="Haftanın özel indirimli ürünleri" products={weekly} href={home.discounted.length > 0 ? "/magaza/urunler?kampanya=1" : "/magaza/urunler"} />
          <ProductShelf title="En çok tercih edilenler" products={home.mostOrdered} />
          {home.discounted.length > 0 && <ProductShelf title="Yeni ürünler" products={home.newest} href="/magaza/urunler?sirala=yeni" />}

          <section className="mt-8" aria-label="Tedarikçiler">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Tedarikçiler</h2>
              <Link href="/magaza/tedarikciler" className="text-sm font-semibold text-brand-600 hover:underline">
                Tümünü gör →
              </Link>
            </div>
            {home.suppliers.length === 0 ? (
              <EmptyState title="Bölgenize hizmet veren tedarikçi bulunmuyor." />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {home.suppliers.map((s) => (
                  <li key={s.id} className="flex">
                    <Link
                      href={`/magaza/tedarikciler/${s.slug}`}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
                    >
                      {s.logoPath ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={withBase(`/api/files/${s.logoPath}`)} alt="" className="h-10 w-10 shrink-0 rounded object-contain" />
                      ) : (
                        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f33] font-bold text-white">
                          {s.tradeName.slice(0, 1)}
                        </span>
                      )}
                      <span className="min-w-0 text-sm font-semibold text-slate-900">{s.tradeName}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold text-slate-900">Duyurular</h2>
      {announcements.length === 0 ? (
        <EmptyState title="Şu an yayında duyuru yok." />
      ) : (
        <ul className="space-y-3">
          {announcements.map((a) => (
            <li key={a.id} className="card p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{a.title}</h3>
                <time className="shrink-0 text-xs text-slate-500">{fmtDate(a.publishedAt)}</time>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
