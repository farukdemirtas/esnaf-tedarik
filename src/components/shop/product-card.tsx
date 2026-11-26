import { withBase } from "@/lib/base-path";
import Link from "next/link";
import { Alert } from "@/components/brand";
import { Badge } from "@/components/panel/ui";
import { fmtMoney, PACK_TYPE, UNIT_TYPE } from "@/lib/format";
import type { ProductSummary, StockState } from "@/modules/shop/catalog";
import type { ShopContext } from "@/modules/shop/context";
import { AddToCart } from "./add-to-cart";

/** 1 = Pazartesi … 7 = Pazar */
const DAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function fmtDeliveryDays(days: number[] | null | undefined): string {
  if (!days || days.length === 0) return "Belirtilmemiş";
  return [...days]
    .sort((a, b) => a - b)
    .map((d) => DAY_SHORT[d - 1] ?? String(d))
    .join(", ");
}

const STOCK: Record<StockState, { label: string; tone: "green" | "amber" | "red" }> = {
  in: { label: "Stokta", tone: "green" },
  low: { label: "Az kaldı", tone: "amber" },
  out: { label: "Stokta yok", tone: "red" },
};

export function StockBadge({ state }: { state: StockState }) {
  const s = STOCK[state];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/** Paket adı küçük harfle ("koli", "adet") */
export function packLabel(packType: string): string {
  return (PACK_TYPE[packType] ?? packType).toLocaleLowerCase("tr");
}

export function unitLabel(unitType: string): string {
  return (UNIT_TYPE[unitType] ?? unitType).toLocaleLowerCase("tr");
}

/** Adres yoksa uyarı, varsa geçerli teslimat ilçesi */
export function DeliveryNotice({ ctx }: { ctx: ShopContext }) {
  if (!ctx.address)
    return (
      <div className="mb-4">
        <Alert tone="warning">
          Ürünleri ve fiyatları görebilmek için bir teslimat adresi eklemeniz gerekiyor. Tedarikçiler yalnızca hizmet verdikleri ilçelerde
          satış yapar.{" "}
          <Link href="/magaza/hesabim" className="font-semibold underline">
            Hesabım sayfasından adres ekleyin
          </Link>
          .
        </Alert>
      </div>
    );
  return (
    <p className="mb-4 text-sm text-slate-600">
      Teslimat ilçesi: <strong className="text-slate-900">{ctx.address.districtName}</strong>
      <span className="text-slate-500"> ({ctx.address.title})</span> ·{" "}
      <Link href="/magaza/hesabim" className="text-brand-600 hover:underline">
        Değiştir
      </Link>
    </p>
  );
}

export function ProductImage({ path, alt, className = "" }: { path: string | null; alt: string; className?: string }) {
  if (!path)
    return (
      <div className={`flex items-center justify-center bg-slate-100 text-xs font-medium text-slate-400 ${className}`} aria-hidden="true">
        Görsel yok
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={withBase(`/api/files/${path}`)} alt={alt} loading="lazy" className={`bg-white object-contain ${className}`} />;
}

/** 12'li, 4'lü, 6'lı gibi koli adedi. */
function packCountLabel(units: number, pack: string) {
  const ones = units % 10;
  const tens = Math.floor(units / 10) % 10;
  const vowel =
    ones === 0
      ? ({ 1: "u", 2: "i", 3: "u", 4: "ı", 5: "i", 6: "ı", 7: "i", 8: "i", 9: "a" } as Record<number, string>)[tens] ?? "i"
      : ({ 1: "i", 2: "i", 3: "ü", 4: "ü", 5: "i", 6: "ı", 7: "i", 8: "i", 9: "u" } as Record<number, string>)[ones] ?? "i";
  return `${units}'l${vowel} ${pack}`;
}

function offPercent(list: { toString(): string }, final: { toString(): string }) {
  const base = Number(list);
  const price = Number(final);
  if (!base || price >= base) return 0;
  return Math.round((1 - price / base) * 100);
}

export function ProductCard({ product: p, ribbon }: { product: ProductSummary; ribbon?: string }) {
  const best = p.best;
  const discounted = !!best && best.finalPackPrice.lt(best.listPackPrice);
  const off = best && discounted ? offPercent(best.listPackPrice, best.finalPackPrice) : 0;
  const packKind = best ? (PACK_TYPE[best.packType] ?? best.packType).toLocaleLowerCase("tr") : "";
  const pack = best ? packCountLabel(Math.max(1, best.unitsPerPack), packKind) : "";
  const days = best ? fmtDeliveryDays(best.deliveryDays) : "";
  const tag = ribbon || best?.campaignTitle || (best?.stock === "low" ? "Az kaldı" : null);
  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-slate-100 bg-slate-50">
        <Link href={`/magaza/urun/${p.id}`} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
          <ProductImage path={p.imagePath} alt={p.name} className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
        </Link>
        {(off > 0 || tag) && (
          <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between gap-2">
            {off > 0 ? (
              <span className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-red-600 px-2 text-white shadow-md">
                <span className="text-sm font-extrabold leading-none tabular-nums">%{off}</span>
                <span className="text-[10px] font-bold leading-none tracking-wide">İNDİRİM</span>
              </span>
            ) : (
              <span />
            )}
            {tag ? (
              <span className="inline-flex h-7 max-w-[58%] items-center truncate rounded-lg bg-orange-500 px-2 text-[11px] font-extrabold leading-none text-white shadow-sm">
                {tag}
              </span>
            ) : null}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
        <div>
          {best && (
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[#0b1f33]">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span className="truncate">{best.supplier.name}</span>
            </p>
          )}
          <h3>
            <Link href={`/magaza/urun/${p.id}`} className="line-clamp-2 min-h-10 text-sm font-bold leading-snug text-slate-900 hover:text-orange-700">
              {p.name}
            </Link>
          </h3>
          {pack && (
            <p className="mt-2 inline-flex items-center rounded-lg bg-[#0b1f33] px-2.5 py-1 text-sm font-extrabold tracking-tight text-white">
              {pack}
            </p>
          )}
          <p className="mt-1.5 truncate text-[11px] text-slate-500">
            {p.brand.name}
            {p.offerCount > 1 ? ` · ${p.offerCount} tedarikçi` : ""}
          </p>
          {days && days !== "Belirtilmemiş" && (
            <p className="mt-2 inline-flex rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
              Sevkiyat: {days}
            </p>
          )}
        </div>
        {best ? (
          <div className="border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>Piyasa fiyatı</span>
              <span className={discounted ? "font-medium line-through" : "font-medium"}>{fmtMoney(best.listPackPrice)}</span>
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-[11px] font-bold text-[#0b1f33]">Odaya özel koli fiyatı</span>
              <span className="text-lg font-extrabold text-orange-600">{fmtMoney(best.finalPackPrice)}</span>
            </div>
            <p className="mt-0.5 text-right text-[11px] text-slate-500 tabular-nums">
              KDV dahil {fmtMoney(best.finalPackPriceVat)} · {fmtMoney(best.unitPrice)} / {unitLabel(p.unitType)}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <StockBadge state={best.stock} />
            </div>
            <div className="mt-3">
              <AddToCart
                offerId={best.offerId}
                minOrderQty={best.minOrderQty.toString()}
                orderStep={best.orderStep.toString()}
                packLabel={packLabel(best.packType)}
                outOfStock={best.stock === "out"}
                label={`${p.name} — ${best.supplier.name}`}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Bölgenizde teklif yok</p>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
