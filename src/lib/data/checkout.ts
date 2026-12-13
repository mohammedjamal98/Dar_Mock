"use client";

/**
 * Slice C — checkout, addresses and orders.
 *
 * Mirrors the Flutter app's `lib/features/checkout/**`:
 * - Addresses follow `AddressModel` (label, recipient, phone, street = addressLine1,
 *   region = state, governorate = geographic location). `displayLine` joins them the
 *   way the app does: street، line2، region، governorate.
 * - Orders follow `OrderModel` with the backend's numeric `OrderStatus`
 *   (0 Pending … 6 Refunded).
 * - Delivery is the storefront's `delivery-preview` (CartAmount threshold mode).
 * - Coupons are validated client-side against a fake table; refusals use the app's
 *   own copy (`checkout_coupon_error_copy.dart`).
 *
 * The address book and placed orders live in a tiny external store (persisted in
 * sessionStorage) so `/addresses/new` → back to `/checkout` keeps what was saved.
 * It is keyed by demo mode: "new" starts empty, "active" starts seeded.
 */

import { useSyncExternalStore } from "react";
import { deliveryFee as DEFAULT_FEE, freeDeliveryOver, getProduct, type OrderLine } from "@/lib/mock";

import { provinces, getProvince } from "./provinces";
export { provinces, getProvince };
export type { Province } from "./provinces";

// ── Addresses ────────────────────────────────────────────────────────────────
export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  /** addressLine1 */
  street: string;
  /** addressLine2 — composed building/floor by the storefront; never edited here. */
  line2?: string;
  /** state */
  region: string;
  provinceId: string;
  isDefault: boolean;
}

/** `AddressModel.displayLine` — street، line2، region، governorate. */
export const addressLine = (a: SavedAddress) =>
  [a.street, a.line2, a.region, getProvince(a.provinceId)?.name].filter((e) => e && e.trim()).join("، ");

const seedAddresses: SavedAddress[] = [
  {
    id: "addr-1",
    label: "المنزل",
    recipientName: "مصطفى العبيدي",
    phone: "0770 123 4567",
    street: "شارع الأميرات، قرب جامع المنصور",
    line2: "عمارة 12، الطابق الثاني",
    region: "المنصور",
    provinceId: "pv-baghdad",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "المدرسة",
    recipientName: "مصطفى العبيدي",
    phone: "0770 123 4567",
    street: "إعدادية اليرموك للبنين",
    region: "اليرموك",
    provinceId: "pv-baghdad",
    isDefault: false,
  },
];

/** The account's own governorate — what a first address is seeded with. */
export const profileProvinceId = "pv-baghdad";

// ── Orders ───────────────────────────────────────────────────────────────────
export interface SliceOrderItem {
  productId: string;
  quantity: number;
  /** Line total, IQD. */
  total: number;
}

export interface SliceOrder {
  id: string;
  orderNumber: string;
  /** Backend `OrderStatus`: 0 Pending · 1 Confirmed · 2 Processing · 3 Shipped · 4 Delivered · 5 Cancelled · 6 Refunded */
  status: number;
  creationTime: string;
  items: SliceOrderItem[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  total: number;
  customerName?: string;
  customerPhone?: string;
  shippingLine?: string;
  notes?: string;
}

type Tone = "brand" | "green" | "amber" | "gray";

/** `orderStatusLabelTone` — label + badge tone per status code. */
export function orderStatusLabelTone(status: number): [string, Tone] {
  switch (status) {
    case 0:
      return ["قيد المراجعة", "amber"];
    case 1:
      return ["تم التأكيد", "brand"];
    case 2:
      return ["قيد التجهيز", "brand"];
    case 3:
      return ["قيد التوصيل", "brand"];
    case 4:
      return ["تم التسليم", "green"];
    case 5:
      return ["ملغى", "gray"];
    case 6:
      return ["مسترجع", "gray"];
    default:
      return ["قيد المراجعة", "gray"];
  }
}

function lineItems(lines: OrderLine[]): SliceOrderItem[] {
  return lines.map((l) => ({
    productId: l.productId,
    quantity: l.qty,
    total: (getProduct(l.productId)?.price ?? 0) * l.qty,
  }));
}

function makeOrder(
  o: Omit<SliceOrder, "items" | "subtotal" | "total"> & { lines: OrderLine[] },
): SliceOrder {
  const items = lineItems(o.lines);
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const { lines: _lines, ...rest } = o; // eslint-disable-line @typescript-eslint/no-unused-vars
  return { ...rest, items, subtotal, total: Math.max(0, subtotal + o.shippingCost - o.discountAmount) };
}

const shipHome = "شارع الأميرات، قرب جامع المنصور، عمارة 12، الطابق الثاني، المنصور، بغداد";

export const seedOrders: SliceOrder[] = [
  makeOrder({
    id: "10432",
    orderNumber: "ORD-2025-10432",
    status: 3,
    creationTime: "2025-12-10",
    lines: [
      { productId: "pr-math-kanz", qty: 1 },
      { productId: "pr-pen", qty: 2 },
    ],
    shippingCost: DEFAULT_FEE,
    discountAmount: 0,
    customerName: "مصطفى العبيدي",
    customerPhone: "0770 123 4567",
    shippingLine: shipHome,
    notes: "يرجى الاتصال قبل التوصيل",
  }),
  makeOrder({
    id: "10425",
    orderNumber: "ORD-2025-10425",
    status: 0,
    creationTime: "2025-12-09",
    lines: [{ productId: "pr-phys-kalamiyat", qty: 1 }],
    shippingCost: DEFAULT_FEE,
    discountAmount: 0,
    customerName: "مصطفى العبيدي",
    customerPhone: "0770 123 4567",
    shippingLine: shipHome,
  }),
  makeOrder({
    id: "10419",
    orderNumber: "ORD-2025-10419",
    status: 4,
    creationTime: "2025-12-07",
    lines: [{ productId: "pr-bag", qty: 1 }],
    shippingCost: DEFAULT_FEE,
    discountAmount: 2500,
    customerName: "مصطفى العبيدي",
    customerPhone: "0770 123 4567",
    shippingLine: shipHome,
  }),
  makeOrder({
    id: "10388",
    orderNumber: "ORD-2025-10388",
    status: 5,
    creationTime: "2025-11-30",
    lines: [
      { productId: "pr-eng-munqidh", qty: 1 },
      { productId: "pr-note", qty: 1 },
    ],
    shippingCost: DEFAULT_FEE,
    discountAmount: 0,
    customerName: "مصطفى العبيدي",
    customerPhone: "0770 123 4567",
    shippingLine: "إعدادية اليرموك للبنين، اليرموك، بغداد",
  }),
];

// ── Delivery preview ─────────────────────────────────────────────────────────
export interface DeliveryPreview {
  fee: number;
  isFree: boolean;
  defaultFee: number;
  freeMode: "CartAmount" | "ItemCount" | "Disabled";
  remaining: number;
}

export function deliveryPreview(subtotal: number): DeliveryPreview {
  const isFree = subtotal >= freeDeliveryOver;
  return {
    fee: isFree ? 0 : DEFAULT_FEE,
    isFree,
    defaultFee: DEFAULT_FEE,
    freeMode: "CartAmount",
    remaining: Math.max(0, freeDeliveryOver - subtotal),
  };
}

// ── Coupons (coupon/validate-with-cart) ──────────────────────────────────────
export const couponErrors = {
  notFound: "ما لگينا هذا الكود. تأكد من الحروف والأرقام وحاول مرة ثانية.",
  invalid: "هذا الكود مو فعّال. إذا نسختك جديدة، راجع الوكيل اللي اشتريت منه.",
  expired: "انتهت صلاحية هذا الكود.",
  usageLimit: "هذا الكود مستهلك — انستخدم من قبل ووصل حده.",
  alreadyUsed: "فعّلت هذا الكود من قبل على حسابك. شوف اشتراكاتك.",
  minOrder: "مجموع طلبك ما يوصل للحد الأدنى المطلوب لهذا الكود. زيد على السلة وجرّب مرة ثانية.",
  notDiscount: "هذا الكود مو كود خصم للمتجر. إذا هو كود وصول لكورس، فعّله من صفحة الكورس.",
  unknown: "ما گدرنا نفعّل الكود هسه. جرّب مرة ثانية بعد شوية.",
};

export type CouponResult =
  | { ok: true; code: string; discount: number; freeShipping: boolean }
  | { ok: false; error: string };

/**
 * Demo codes: STUDENT10 (10%), SAVE5000 (fixed), FREESHIP (free delivery),
 * BIG100 (min order 100,000), OLD2024 (expired), USED1 (already used),
 * MATH2025 (a course access code — not a store discount).
 */
export function validateCoupon(raw: string, subtotal: number): CouponResult {
  const code = raw.trim().toUpperCase();
  switch (code) {
    case "STUDENT10":
      return { ok: true, code, discount: Math.round(subtotal * 0.1), freeShipping: false };
    case "SAVE5000":
      return { ok: true, code, discount: Math.min(5000, subtotal), freeShipping: false };
    case "FREESHIP":
      return { ok: true, code, discount: 0, freeShipping: true };
    case "BIG100":
      return subtotal >= 100000
        ? { ok: true, code, discount: 15000, freeShipping: false }
        : { ok: false, error: couponErrors.minOrder };
    case "OLD2024":
      return { ok: false, error: couponErrors.expired };
    case "USED1":
      return { ok: false, error: couponErrors.alreadyUsed };
    case "MATH2025":
    case "PHYS2025":
    case "CHEM2025":
    case "BIO2025":
    case "ARAJI2025":
      return { ok: false, error: couponErrors.notDiscount };
    default:
      return { ok: false, error: couponErrors.notFound };
  }
}

// ── External store ───────────────────────────────────────────────────────────
type ModeKey = "new" | "active";

interface StoreState {
  addresses: Record<ModeKey, SavedAddress[]>;
  placed: Record<ModeKey, SliceOrder[]>;
}

const STORAGE_KEY = "daralaraji-mock-commerce";

const initial = (): StoreState => ({
  addresses: { new: [], active: seedAddresses },
  placed: { new: [], active: [] },
});

let state: StoreState = initial();
let hydrated = false;
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...initial(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
}

function set(next: StoreState) {
  state = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  hydrate();
  listeners.add(l);
  return () => listeners.delete(l);
}

const serverSnapshot = initial();

function useStore(): StoreState {
  return useSyncExternalStore(
    subscribe,
    () => {
      hydrate();
      return state;
    },
    () => serverSnapshot,
  );
}

const keyOf = (mode: string): ModeKey => (mode === "new" ? "new" : "active");

/** The address book for the current demo mode, plus its mutations. */
export function useAddressBook(mode: string) {
  const s = useStore();
  const k = keyOf(mode);
  const list = s.addresses[k];

  const write = (next: SavedAddress[]) => set({ ...state, addresses: { ...state.addresses, [k]: next } });

  return {
    addresses: list,
    get: (id?: string | null) => list.find((a) => a.id === id),
    save: (input: Omit<SavedAddress, "id"> & { id?: string }) => {
      const cur = state.addresses[k];
      // First address is always the default; promoting one demotes the rest.
      const makeDefault = input.isDefault || cur.length === 0 || (input.id ? cur.find((a) => a.id === input.id)?.isDefault : false);
      let next: SavedAddress[];
      if (input.id) {
        next = cur.map((a) => (a.id === input.id ? { ...a, ...input, id: a.id, isDefault: !!makeDefault } : a));
      } else {
        next = [...cur, { ...input, id: `addr-${Date.now()}`, isDefault: !!makeDefault }];
      }
      if (makeDefault) {
        const targetId = input.id ?? next[next.length - 1].id;
        next = next.map((a) => ({ ...a, isDefault: a.id === targetId }));
      }
      write(next);
    },
    setDefault: (id: string) => write(state.addresses[k].map((a) => ({ ...a, isDefault: a.id === id }))),
    remove: (id: string) => {
      const cur = state.addresses[k];
      const wasDefault = cur.find((a) => a.id === id)?.isDefault;
      let next = cur.filter((a) => a.id !== id);
      if (wasDefault && next.length) next = next.map((a, i) => ({ ...a, isDefault: i === 0 }));
      write(next);
    },
  };
}

/** Orders for the current demo mode — placed-in-this-session first, then history. */
export function useOrders(mode: string) {
  const s = useStore();
  const k = keyOf(mode);
  const history = k === "active" ? seedOrders : [];
  const all = [...s.placed[k], ...history];
  return {
    orders: mode === "guest" ? [] : all,
    get: (id: string) => all.find((o) => o.id === id),
    place: (order: SliceOrder) => set({ ...state, placed: { ...state.placed, [k]: [order, ...state.placed[k]] } }),
  };
}
