"use client";

import { addToCartAction } from "@/actions/member";
import { ActionForm, SubmitButton } from "@/components/form";
import { useState } from "react";

function stepQty(current: string, step: string, min: string, dir: 1 | -1) {
  const n = Number(current);
  const s = Number(step);
  const floor = Number(min);
  if (!Number.isFinite(n) || !Number.isFinite(s) || s <= 0) return current;
  const next = Math.round((n + dir * s) * 1000) / 1000;
  if (Number.isFinite(floor) && next < floor) return min;
  return String(next);
}

/**
 * Kompakt sepete ekle formu. Miktar sipariş birimi (koli/adet/kg/paket) cinsindendir;
 * asgari miktar ve artış kuralı tarayıcıda da, sunucuda da kontrol edilir.
 */
export function AddToCart({
  offerId,
  minOrderQty,
  orderStep,
  packLabel,
  outOfStock,
  label,
}: {
  offerId: string;
  minOrderQty: string;
  orderStep: string;
  /** "koli", "adet" … */
  packLabel: string;
  outOfStock?: boolean;
  /** Ekran okuyucu için ürün/tedarikçi bilgisi */
  label?: string;
}) {
  const [qty, setQty] = useState(minOrderQty);
  if (outOfStock)
    return (
      <button type="button" disabled className="h-10 w-full rounded-xl bg-slate-200 text-sm font-bold text-slate-500" aria-label={label ? `${label}: stokta yok` : undefined}>
        Stokta yok
      </button>
    );
  return (
    <ActionForm action={addToCartAction} compact>
      <input type="hidden" name="supplierProductId" value={offerId} />
      <div className="flex items-center gap-2">
        <div className="flex h-10 shrink-0 items-center rounded-xl border border-slate-300 bg-slate-50">
          <button
            type="button"
            className="grid h-full w-9 place-items-center rounded-l-xl text-lg font-bold text-slate-700 hover:bg-slate-200"
            aria-label="Adet azalt"
            onClick={() => setQty((q) => stepQty(q, orderStep, minOrderQty, -1))}
          >
            −
          </button>
          <label className="sr-only" htmlFor={`qty-${offerId}`}>
            {label ? `${label} — miktar (${packLabel})` : `Miktar (${packLabel})`}
          </label>
          <input
            id={`qty-${offerId}`}
            type="number"
            name="quantity"
            inputMode="decimal"
            required
            min={minOrderQty}
            step={orderStep}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-12 border-0 bg-transparent text-center text-sm font-bold text-slate-900 tabular-nums outline-none"
          />
          <button
            type="button"
            className="grid h-full w-9 place-items-center rounded-r-xl text-lg font-bold text-slate-700 hover:bg-slate-200"
            aria-label="Adet artır"
            onClick={() => setQty((q) => stepQty(q, orderStep, minOrderQty, 1))}
          >
            +
          </button>
        </div>
        <SubmitButton variant="orange" className="h-10 min-w-0 flex-1 px-3 text-xs sm:text-sm">
          Sepete ekle
        </SubmitButton>
      </div>
      <span className="sr-only">{packLabel}</span>
    </ActionForm>
  );
}
