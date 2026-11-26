import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toggleFavoriteAction } from "@/actions/member";
import { Alert } from "@/components/brand";
import { ActionForm, SubmitButton } from "@/components/form";
import { Badge, DL, EmptyState, PageHeader, Section } from "@/components/panel/ui";
import { AddToCart } from "@/components/shop/add-to-cart";
import { DeliveryNotice, fmtDeliveryDays, packLabel, ProductImage, StockBadge, unitLabel } from "@/components/shop/product-card";
import { requireMemberPage } from "@/lib/auth/member-page";
import { NotFoundError } from "@/lib/errors";
import { fmtMoney, fmtNumber, PACK_TYPE, UNIT_TYPE } from "@/lib/format";
import { getShopProduct } from "@/modules/shop/catalog";

export const metadata: Metadata = { title: "Ürün" };

export default async function ShopProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { auth, can } = await requireMemberPage("memberSelf.shop");
  const { id } = await params;
  const { ctx, product: p, offers, cheapestId, isFavorite } = await getShopProduct(auth, id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const canCart = can("memberSelf.cart");
  const unit = unitLabel(p.unitType);
  const [mainImage, ...moreImages] = p.images;
  const dues = auth.member!.dues;

  return (
    <>
      <PageHeader
        title={p.name}
        description={p.brand.name}
        back={{ href: "/magaza/urunler", label: "Ürünler" }}
        actions={
          <ActionForm action={toggleFavoriteAction} compact>
            <input type="hidden" name="productId" value={p.id} />
            <SubmitButton variant="secondary" className="px-3 py-1.5 text-sm">
              {isFavorite ? "★ Favorilerden çıkar" : "☆ Favorilere ekle"}
            </SubmitButton>
          </ActionForm>
        }
      />
      <DeliveryNotice ctx={ctx} />
      {dues.orderingBlocked && (
        <div className="mb-4">
          <Alert tone="warning">Vadesi geçmiş aidat kaydınız bulunduğu için sipariş verme geçici olarak kapalıdır. Ürünleri sepete ekleyebilirsiniz.</Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div>
          <ProductImage path={mainImage?.path ?? null} alt={p.name} className="aspect-square w-full rounded-2xl border border-slate-200 bg-slate-50 object-contain" />
          {moreImages.length > 0 && (
            <ul className="mt-2 grid grid-cols-4 gap-2">
              {moreImages.map((img) => (
                <li key={img.id}>
                  <a href={withBase(`/api/files/${img.path}`)} target="_blank" rel="noopener noreferrer" aria-label="Görseli büyük aç">
                    <ProductImage path={img.path} alt="" className="aspect-square w-full rounded-lg border border-slate-200" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Section title="Ürün bilgileri">
          <DL
            items={[
              ["Marka", p.brand.name],
              [
                "Kategori",
                <nav key="cat" aria-label="Kategori" className="flex flex-wrap items-center gap-1">
                  {p.category.parent && (
                    <>
                      <Link href={`/magaza/urunler?kategori=${p.category.parent.id}`} className="text-brand-600 hover:underline">
                        {p.category.parent.name}
                      </Link>
                      <span className="text-slate-400" aria-hidden="true">
                        ›
                      </span>
                    </>
                  )}
                  <Link href={`/magaza/urunler?kategori=${p.category.id}`} className="text-brand-600 hover:underline">
                    {p.category.name}
                  </Link>
                </nav>,
              ],
              ["Barkod", p.barcode ? <span className="font-mono">{p.barcode}</span> : "—"],
              ["Birim", `${UNIT_TYPE[p.unitType] ?? p.unitType}${p.unitAmount ? ` · ${fmtNumber(p.unitAmount)}` : ""}`],
            ]}
          />
          {p.description && <p className="mt-4 whitespace-pre-line text-sm text-slate-700">{p.description}</p>}
        </Section>
      </div>

      <h2 className="mt-8 mb-1 text-lg font-extrabold text-slate-900">Odaya özel tedarikçi fiyatları</h2>
      <p className="mb-3 text-sm text-slate-600">
        Fiyatlar asgari sipariş miktarı içindir ve birim fiyata göre ucuzdan pahalıya sıralıdır.
      </p>
      {offers.length === 0 ? (
        <EmptyState title="Bu ürün bölgenizde şu an satışta değil.">Teslimat ilçenize hizmet veren tedarikçi bu ürünü sunmuyor.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {offers.map((o) => {
            const cheapest = o.offerId === cheapestId;
            const discounted = o.finalPackPrice.lt(o.listPackPrice);
            const pack = packLabel(o.packType);
            return (
              <li key={o.offerId} className={`rounded-2xl border bg-white p-4 shadow-sm ${cheapest ? "border-orange-300" : "border-slate-200"}`}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/magaza/tedarikciler/${o.supplier.slug}`} className="text-sm font-extrabold text-[#0b1f33] hover:text-orange-700">
                        {o.supplier.name}
                      </Link>
                      {cheapest && <Badge tone="green">En uygun</Badge>}
                      {o.campaignTitle && <Badge tone="amber">{o.campaignTitle}</Badge>}
                      <StockBadge state={o.stock} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {PACK_TYPE[o.packType] ?? o.packType}
                      {o.unitsPerPack > 1 ? ` × ${o.unitsPerPack} ${unit}` : ""}
                      {o.sku ? ` · Kod: ${o.sku}` : ""}
                      {" · "}Sevkiyat: {fmtDeliveryDays(o.deliveryDays)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      En az {fmtNumber(o.minOrderQty)} {pack}
                      {!o.orderStep.eq(1) ? ` · ${fmtNumber(o.orderStep)} ${pack} artışla` : ""}
                      {o.supplierMinAmount ? ` · Min. sipariş ${fmtMoney(o.supplierMinAmount)}` : ""}
                    </p>
                    {o.tiers.length > 0 && (
                      <ul className="mt-2 space-y-0.5 text-xs text-amber-900" aria-label="Kademeli fiyatlar (KDV hariç)">
                        {o.tiers.map((t, i) => (
                          <li key={i}>
                            {fmtNumber(t.minQty)}+ {pack}: {fmtMoney(t.packPrice)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="shrink-0 text-left tabular-nums lg:text-right">
                    <div className="text-xs text-slate-500">
                      Piyasa fiyatı <span className={discounted ? "line-through" : ""}>{fmtMoney(o.listPackPrice)}</span>
                    </div>
                    <div className="text-[11px] font-bold text-[#0b1f33]">Odaya özel koli fiyatı</div>
                    <div className="text-2xl font-extrabold text-orange-600">{fmtMoney(o.finalPackPrice)}</div>
                    <div className="text-xs text-slate-500">
                      KDV dahil {fmtMoney(o.finalPackPriceVat)} · {fmtMoney(o.unitPrice)} / {unit}
                    </div>
                  </div>
                </div>
                <div className="mt-4 max-w-md">
                  {canCart && (
                    <AddToCart
                      offerId={o.offerId}
                      minOrderQty={o.minOrderQty.toString()}
                      orderStep={o.orderStep.toString()}
                      packLabel={pack}
                      outOfStock={o.stock === "out"}
                      label={`${p.name} — ${o.supplier.name}`}
                    />
                  )}
                  {o.inCart && (
                    <div className="mt-2 text-xs font-semibold text-emerald-700">
                      Sepette: {fmtNumber(o.inCart)} {pack}{" "}
                      <Link href="/magaza/sepet" className="text-orange-700 hover:underline">
                        Sepete git
                      </Link>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
