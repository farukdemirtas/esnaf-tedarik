import { ShopShell } from "@/components/shop/shop-shell";
import { requirePanel } from "@/lib/auth/server";
import { MEMBER_NAV } from "@/lib/auth/member-page";
import { cartHeader } from "@/modules/shop/cart";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const auth = await requirePanel("member");
  const cart = await cartHeader(auth);
  return (
    <ShopShell auth={auth} nav={MEMBER_NAV} cartCount={cart.count} cartTotal={cart.total}>
      {children}
    </ShopShell>
  );
}
