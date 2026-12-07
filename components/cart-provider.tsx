"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { kitName, type WooCart, type CartItem } from "@/lib/cart-types";
import type { CartAction } from "@/lib/cart-validation";
import { CartDrawer } from "@/components/cart-drawer";
import { safeCheckoutDestination } from "@/lib/checkout-destination";
import { captureAttribution } from "@/lib/order-attribution";
import { ecommerceEvent, measuring } from "@/lib/storefront-analytics";

type PendingAction = CartAction | { action: "checkout" };

type CartContextValue = {
  pendingAction: PendingAction | null;
  cart: WooCart | null;
  busy: boolean;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  mutate: (action: CartAction) => Promise<boolean>;
  checkout: () => Promise<void>;
  openCart: () => void;
  removedItem: CartItem | null;
  undoRemove: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);
class CartRequestError extends Error {}

export function CartProvider({ children, checkoutUrl }: { children: React.ReactNode; checkoutUrl: string }) {
  const [cart, setCart] = useState<WooCart | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const cartTrigger = useRef<HTMLElement | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const busy = pendingAction !== null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removedItem, setRemovedItem] = useState<CartItem | null>(null);
  const operation = useRef(false);
  const requestVersion = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);

  const refresh = useCallback(async () => {
    if (operation.current) return;
    const version = ++requestVersion.current;
    setLoading(true);
    try {
      const response = await fetch("/api/cart/", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new CartRequestError(data.error);
      if (version === requestVersion.current) { setCart(data.cart); setError(""); }
    } catch (failure) {
      if (version === requestVersion.current) setError(failure instanceof CartRequestError ? failure.message : "Não foi possível carregar a sacola. Tente novamente em instantes.");
    } finally { if (version === requestVersion.current) setLoading(false); }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => { void refresh(); }, 0);
    const onFocus = () => { void refresh(); };
    window.addEventListener("focus", onFocus);
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) void refresh(); };
    window.addEventListener("pageshow", onPageShow);
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("ms-cart-updates");
      channel.current.onmessage = onFocus;
    }
    return () => { window.clearTimeout(initialLoad); window.removeEventListener("focus", onFocus); window.removeEventListener("pageshow", onPageShow); channel.current?.close(); };
  }, [refresh]);

  const mutate = useCallback(async (action: CartAction, openDrawer = true) => {
    if (operation.current) return false;
    const adding = action.action === "add" || action.action === "add-bundle" || action.action === "add-kit";
    if (adding && openDrawer) cartTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    operation.current = true;
    ++requestVersion.current;
    setPendingAction(action); setError("");
    try {
      const response = await fetch("/api/cart/", { method: "POST", headers: { "Content-Type": "application/json", ...(measuring() ? { "X-MS-Cart-Changes": "1" } : {}) }, body: JSON.stringify(action) });
      const data = await response.json();
      if (!response.ok) throw new CartRequestError(data.error);
      setCart(data.cart);
      for (const event of ["add_to_cart", "remove_from_cart"] as const) {
        const change = data.changes?.[event];
        if (change?.items.length) ecommerceEvent(event, change);
      }
      if (action.action === "remove") {
        const item = cart?.items.find(item => item.key === action.key);
        // Restoring by product ID would discard the kit price and its grouping.
        setRemovedItem(item && !kitName(item) ? item : null);
      }
      if (adding && openDrawer) setDrawerOpen(true);
      channel.current?.postMessage("updated");
      return true;
    } catch (failure) {
      setError(failure instanceof CartRequestError ? failure.message : "Não foi possível confirmar a alteração. Atualize a sacola antes de tentar novamente.");
      // A timed-out mutation may have succeeded upstream. Reconcile without
      // replaying the write, which could add the same product twice.
      try {
        const response = await fetch("/api/cart/", { cache: "no-store" });
        if (response.ok) setCart((await response.json()).cart);
      } catch { /* Keep last confirmed state and display the error. */ }
      return false;
    } finally { operation.current = false; setPendingAction(null); setLoading(false); }
  }, [cart]);

  const undoRemove = useCallback(async () => {
    if (!removedItem || operation.current) return;
    const item = removedItem;
    if (await mutate({ action: "restore-item", id: item.id, quantity: item.quantity, variation: item.variation }, false)) {
      setRemovedItem(null);
    }
  }, [removedItem, mutate]);

  const checkout = useCallback(async () => {
    if (operation.current) return;
    operation.current = true;
    ++requestVersion.current;
    setPendingAction({ action: "checkout" }); setError("");
    try {
      const visits = captureAttribution();
      const response = await fetch("/api/checkout/", {
        method: "POST",
        ...(visits ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visits }) } : {}),
      });
      const data = await response.json();
      if (!response.ok) throw new CartRequestError(data.error);
      window.location.assign(safeCheckoutDestination(data.url, checkoutUrl, {
        allowLocalHttp: process.env.NODE_ENV === "development",
      }));
    } catch (failure) { setError(failure instanceof CartRequestError ? failure.message : "Não foi possível abrir o pagamento. Tente novamente em instantes."); }
    finally { operation.current = false; setPendingAction(null); }
  }, [checkoutUrl]);

  return <CartContext.Provider value={{ cart, busy, pendingAction, loading, error, refresh, mutate, checkout, removedItem, undoRemove, openCart: () => { cartTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setDrawerOpen(true); } }}>{children}{drawerOpen ? <CartDrawer open={drawerOpen} trigger={cartTrigger} onClose={() => setDrawerOpen(false)} /> : null}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("CartProvider não encontrado.");
  return context;
}
