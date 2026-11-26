import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader } from "@/components/panel/ui";
import { DeliveryNotice, fmtDeliveryDays } from "@/components/shop/product-card";
import { requireMemberPage } from "@/lib/auth/member-page";
import { fmtMoney } from "@/lib/format";
import { listShopSuppliers } from "@/modules/shop/catalog";

export const metadata: Metadata = { title: "Tedarikçiler" };

export default async function ShopSuppliersPage() {
  const { auth } = await requireMemberPage("memberSelf.shop");
  const { ctx, suppliers } = await listShopSuppliers(auth);

  return (
    <>
      <PageHeader shop title="Tedarikçiler" />
      <DeliveryNotice ctx={ctx} />
      {suppliers.length === 0 ? (
        ctx.address ? <EmptyState title="Bölgenize hizmet veren tedarikçi bulunmuyor." /> : null
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((s) => {
            const minAmount = s.area?.minOrderAmount ?? s.minOrderAmount;
            return (
              <li key={s.id} className="flex">
                <Link
                  href={`/magaza/tedarikciler/${s.slug}`}
                  className="flex w-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    {s.logoPath ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={withBase(`/api/files/${s.logoPath}`)} alt="" className="h-12 w-12 shrink-0 rounded object-contain" />
                    ) : (
                      <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0b1f33] text-lg font-bold text-white">
                        {s.tradeName.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-extrabold text-[#0b1f33]">{s.tradeName}</h2>
                      <div className="text-sm font-bold text-orange-600">{s.offerCount} ürün</div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-700">{fmtDeliveryDays(s.area?.deliveryDays)}</span>
                    <span className="rounded-lg bg-[#0b1f33] px-2 py-1 text-white">{minAmount ? `Min. ${fmtMoney(minAmount)}` : "Min. yok"}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
