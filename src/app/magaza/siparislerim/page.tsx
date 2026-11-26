import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader, Pagination, StatusBadge } from "@/components/panel/ui";
import { requireMemberPage } from "@/lib/auth/member-page";
import { fmtDateTime, fmtMoney, ORDER_STATUS } from "@/lib/format";
import { listMyOrders } from "@/modules/orders/member";

export const metadata: Metadata = { title: "Siparişlerim" };

type SP = { durum?: string; sayfa?: string };

const TABS: { value: string; label: string }[] = [
  { value: "", label: "Tümü" },
  { value: "acik", label: "Devam eden" },
  { value: "PENDING", label: ORDER_STATUS.PENDING.label },
  { value: "CONFIRMED", label: ORDER_STATUS.CONFIRMED.label },
  { value: "PREPARING", label: ORDER_STATUS.PREPARING.label },
  { value: "SHIPPED", label: ORDER_STATUS.SHIPPED.label },
  { value: "DELIVERED", label: ORDER_STATUS.DELIVERED.label },
  { value: "REJECTED", label: ORDER_STATUS.REJECTED.label },
  { value: "CANCELLED", label: ORDER_STATUS.CANCELLED.label },
];

export default async function MyOrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { auth } = await requireMemberPage("memberSelf.orders.view");
  const sp = await searchParams;
  const r = await listMyOrders(auth, { durum: sp.durum, sayfa: sp.sayfa });
  const active = TABS.some((t) => t.value === sp.durum) ? (sp.durum ?? "") : "";

  return (
    <>
      <PageHeader
        shop
        title="Siparişlerim"
        actions={
          <Link href="/magaza/sepet" className="rounded-xl bg-orange-500 px-3 py-2 text-sm font-extrabold text-white hover:bg-orange-600">
            Sepet
          </Link>
        }
      />

      <nav aria-label="Sipariş durumları" className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const isActive = active === t.value;
          return (
            <Link
              key={t.value || "all"}
              href={t.value ? `?durum=${t.value}` : "/magaza/siparislerim"}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-sm font-bold transition ${
                isActive ? "border-[#0b1f33] bg-[#0b1f33] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-700"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {r.items.length === 0 ? (
        active ? (
          <EmptyState title="Bu durumda sipariş bulunamadı.">Farklı bir durum seçin.</EmptyState>
        ) : (
          <EmptyState title="Henüz siparişiniz yok.">
            <Link href="/magaza/urunler" className="font-bold text-orange-600 hover:underline">
              Ürünlere bak
            </Link>
          </EmptyState>
        )
      ) : (
        <ul className="space-y-3">
          {r.items.map((o) => (
            <li key={o.id}>
              <Link href={`/magaza/siparislerim/${o.id}`} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-300">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-[#0b1f33]">{o.orderNumber}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{fmtDateTime(o.createdAt)}</div>
                  </div>
                  <div className="text-lg font-extrabold text-orange-600 tabular-nums">{fmtMoney(o.grandTotal)}</div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {o.supplierOrders.map((so) => (
                    <li key={so.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-slate-800">{so.supplier.tradeName}</span>
                      <StatusBadge map={ORDER_STATUS} value={so.status} />
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={r.page} size={r.size} total={r.total} params={{ durum: active || undefined }} />
    </>
  );
}
