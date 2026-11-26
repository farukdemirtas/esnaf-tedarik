import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/panel/ui";
import { DeliveryNotice } from "@/components/shop/product-card";
import { requireMemberPage } from "@/lib/auth/member-page";
import { fmtDate } from "@/lib/format";
import { listShopCatalogs } from "@/modules/revenue/catalogs";

export const metadata: Metadata = { title: "Dijital kataloglar" };

export default async function ShopCatalogsPage() {
  const { auth } = await requireMemberPage("memberSelf.shop");
  const { ctx, items } = await listShopCatalogs(auth);

  return (
    <>
      <PageHeader shop title="Kataloglar" />
      <DeliveryNotice ctx={ctx} />

      {items.length === 0 ? (
        ctx.address ? <EmptyState title="Şu an yayında katalog bulunmuyor." /> : null
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <li key={c.id} className="flex">
              <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
                <Link href={`/magaza/kataloglar/${c.id}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" tabIndex={-1} aria-hidden="true">
                  {c.coverPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={withBase(`/api/files/${c.coverPath}`)} alt="" loading="lazy" className="aspect-[4/3] w-full border-b border-slate-100 bg-white object-cover" />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center border-b border-slate-100 bg-brand-50 text-sm font-semibold text-brand-700">
                      Katalog
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {c.category && <Badge tone="slate">{c.category.name}</Badge>}
                    {c.filePath && <Badge tone="blue">PDF</Badge>}
                  </div>
                  <h2 className="mt-2 font-extrabold text-[#0b1f33]">
                    <Link href={`/magaza/kataloglar/${c.id}`} className="hover:text-orange-700">
                      {c.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{c.supplier.tradeName}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {c._count.items} ürün · {c.endsAt ? fmtDate(c.endsAt) : "Süresiz"}
                  </p>
                  <div className="mt-auto pt-4">
                    <span className="inline-flex rounded-xl bg-orange-500 px-3 py-2 text-sm font-extrabold text-white">Aç</span>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
