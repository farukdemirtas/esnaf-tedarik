import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState, FilterBar, FilterInput, PageHeader, Pagination } from "@/components/panel/ui";
import { DeliveryNotice, fmtDeliveryDays, ProductGrid } from "@/components/shop/product-card";
import { requireMemberPage } from "@/lib/auth/member-page";
import { NotFoundError } from "@/lib/errors";
import { fmtDate, fmtMoney } from "@/lib/format";
import { listShopCatalogs } from "@/modules/revenue/catalogs";
import { getShopSupplier } from "@/modules/shop/catalog";

export const metadata: Metadata = { title: "Tedarikçi" };

type Search = { q?: string; kampanya?: string; stokta?: string; sayfa?: string };

export default async function ShopSupplierPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Search> }) {
  const { auth } = await requireMemberPage("memberSelf.shop");
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const filter = { q: sp.q, kampanya: sp.kampanya === "1" ? "1" : undefined, stokta: sp.stokta === "1" ? "1" : undefined };
  const [data, allCatalogs] = await Promise.all([
    getShopSupplier(auth, slug, { ...filter, sayfa: sp.sayfa }).catch((e) => {
      if (e instanceof NotFoundError) notFound();
      throw e;
    }),
    listShopCatalogs(auth),
  ]);
  const catalogs = allCatalogs.items.filter((c) => c.supplier.slug === slug);
  const s = data.supplier;
  const filtered = Object.values(filter).some(Boolean);

  return (
    <>
      <PageHeader shop title={s.tradeName} description={`${data.total} ürün`} back={{ href: "/magaza/tedarikciler", label: "Tedarikçiler" }} />
      <DeliveryNotice ctx={data.ctx} />

      <section className="mb-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
        <span className="rounded-lg bg-[#0b1f33] px-2.5 py-1 text-white">{fmtDeliveryDays(data.area.deliveryDays)}</span>
        <span className="rounded-lg bg-orange-500 px-2.5 py-1 text-white">{data.area.minOrderAmount ? `Min. ${fmtMoney(data.area.minOrderAmount)}` : "Min. yok"}</span>
        {s.phone && (
          <a href={`tel:${s.phone}`} className="rounded-lg bg-white px-2.5 py-1 text-[#0b1f33] ring-1 ring-slate-200">
            {s.phone}
          </a>
        )}
      </section>

      {catalogs.length > 0 && (
        <section className="mb-6" aria-labelledby="tedarikci-kataloglari">
          <h2 id="tedarikci-kataloglari" className="mb-2 text-base font-extrabold text-[#0b1f33]">
            Kataloglar
          </h2>
          <ul className="flex flex-wrap gap-2">
            {catalogs.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/magaza/kataloglar/${c.id}`}
                  className="inline-flex flex-col rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm transition hover:border-brand-200 hover:shadow"
                >
                  <span className="font-semibold text-brand-700">{c.title}</span>
                  <span className="text-xs text-slate-500">
                    {c._count.items} ürün{c.endsAt && ` · Son gün: ${fmtDate(c.endsAt)}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="mb-3 text-base font-extrabold text-[#0b1f33]">Ürünler</h2>
      <FilterBar accent>
        <FilterInput name="q" label="Ara" defaultValue={sp.q} placeholder="Ürün adı, marka veya barkod" />
        <div className="flex flex-col gap-1.5 pb-1">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
            <input type="checkbox" name="kampanya" value="1" defaultChecked={!!filter.kampanya} className="h-5 w-5 rounded border-slate-300 accent-brand-600" />
            Kampanyalı
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
            <input type="checkbox" name="stokta" value="1" defaultChecked={!!filter.stokta} className="h-5 w-5 rounded border-slate-300 accent-brand-600" />
            Yalnızca stokta olanlar
          </label>
        </div>
      </FilterBar>
      {data.items.length === 0 ? (
        <EmptyState title={filtered ? "Aramanıza uygun ürün bulunamadı." : "Bu tedarikçinin bölgenizde satışta ürünü yok."} />
      ) : (
        <ProductGrid products={data.items} />
      )}
      {data.total > 0 && <Pagination page={data.page} size={data.size} total={data.total} params={filter} />}
    </>
  );
}
