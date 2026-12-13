// ─────────────────────────────────────────────────────────────────────────────
// Slice B — store & catalog. Everything the Flutter store/catalog screens read
// that the shared `mock.ts` does not carry: a product's subject/stage facets,
// its variants and gallery, the booklet sample (PDF), a teacher's socials, the
// cart's delivery preview — plus the app's Arabic copy for these screens,
// verbatim from assets/translations/ar.json.
// ─────────────────────────────────────────────────────────────────────────────

import {
  categories,
  courses,
  deliveryFee,
  freeDeliveryOver,
  getCategory,
  getTeacher,
  products,
  stages,
  subjects,
  teachers,
  type Id,
  type Product,
  type Stage,
  type Subject,
  type Teacher,
} from "@/lib/mock";

// ── Copy (ar.json) ───────────────────────────────────────────────────────────
export const copy = {
  store: "المتجر",
  storeSubtitle: "ملازم وقرطاسية بين يديك",
  all: "الكل",
  allSubjects: "كل المواد",
  allStages: "كل المراحل",
  storeFilter: "تصفية",
  storeSort: "ترتيب",
  filterTeacher: "المدرس",
  searchPlaceholder: "ابحث عن ملزمة أو منتج...",
  noProducts: "لا توجد منتجات",
  noProductsBody: "جرّب كلمات أخرى أو أزل الفلتر.",
  resultsCount: (n: number) => `${n} نتيجة`,
  clearFilters: "مسح الفلاتر",
  categories: "الفئات",
  featuredOffers: "عروض مميزة",
  allProducts: "كل المنتجات",
  freeDeliveryNote: "توصيل مجاني للطلبات فوق 50,000 د.ع",
  filterTitle: "تصفية النتائج",
  filterPriceRange: "نطاق السعر",
  filterPriceMin: "من",
  filterPriceMax: "إلى",
  filterInStock: "المتوفر بالمخزون فقط",
  filterReset: "إعادة ضبط",
  filterApply: "تطبيق",
  sortTitle: "ترتيب حسب",
  teacherPickerTitle: "اختر المدرس",
  teacherPickerSearch: "ابحث عن مدرس...",
  teacherPickerEmpty: "لا يوجد مدرسون",
  allTeachers: "كل المدرسين",
  outOfStock: "غير متوفر",
  inStock: "متوفر",
  featured: "مميز",
  priceOnRequest: "السعر عند الطلب",
  products: "المنتجات",
  reviewsCount: (n: number) => `${n} تقييم`,
  authorOfBooklet: "مؤلف الملزمة",
  deliveryDaysNote: "توصيل خلال 2–3 أيام",
  codNote: "الدفع عند الاستلام",
  options: "الخيارات",
  description: "الوصف",
  relatedProducts: "منتجات ذات صلة",
  discountPercent: (n: number) => `خصم ${n}%`,
  addedShort: "تمت الإضافة",
  addToCartPrice: (price: string) => `أضف للسلة · ${price}`,
  addToCart: "أضف إلى السلة",
  freeDeliveryBadge: "توصيل مجاني",
  wishlist: "المفضلة",
  emptyWishlist: "قائمة المفضلة فارغة",
  cartTitle: "سلة التسوق",
  productCount: (n: number) => `${n} منتج`,
  emptyCart: "سلتك فارغة",
  emptyCartBody: "تصفّح المتجر وأضف منتجاتك.",
  browseStore: "تصفّح المتجر",
  subtotal: "المجموع الفرعي",
  checkout: "إتمام الشراء",
  deliveryAtCheckout: "سيتم حساب رسوم التوصيل عند إتمام الطلب",
  deliveryFee: "رسوم التوصيل",
  freeDeliveryAmountHint: (amount: string) => `أضف ${amount} للحصول على توصيل مجاني`,
  teachers: "المعلمون",
  teacherRole: "مدرس",
  stagesTitle: "المراحل الدراسية",
  stagesSubtitle: "اختر مرحلتك وشوف كل الملازم والكورسات",
  stageLevel: {
    primary: "المرحلة الابتدائية",
    middle: "المرحلة المتوسطة",
    prep: "المرحلة الإعدادية",
  } as Record<Stage["level"], string>,
  subjectsTitle: "المواد الدراسية",
  subjectsSubtitle: "تصفّح كل المواد، واعثر على ملازم وكورسات كل مادة",
  noSubjects: "لا توجد مواد بعد",
  noSubjectsBody: "لم تُنشر أي مادة دراسية حتى الآن.",
  subjectProductsHeading: "الملازم والمستلزمات",
  subjectCoursesHeading: "الكورسات",
  subjectViewAllProducts: "كل الملازم",
  subjectViewAllCourses: "كل الكورسات",
  subjectEmpty: "لا يوجد محتوى تحت هذه المادة",
  subjectEmptyBody: "لم يُنشر أي ملزمة أو كورس تحت هذه المادة بعد.",
  subjectEyebrow: "مادة دراسية",
  tryAgain: "إعادة المحاولة",
  documentPreview: "معاينة الملزمة",
  documentSampleBadge: "عينة مجانية",
  documentHint: "اضغط لتصفّح صفحات من الملزمة قبل الشراء",
  documentUnavailable: "المعاينة غير متاحة",
  option: "خيار",
  somethingWentWrong: "حدث خطأ ما",
};

/** easy_localization's Arabic plural buckets — `teacher_editions` / `stage_editions`. */
export function editionsLabel(n: number): string {
  if (n === 0) return "لا إصدارات";
  if (n === 1) return "إصدار واحد";
  if (n === 2) return `${n} إصدارات`;
  const mod = n % 100;
  if (mod >= 3 && mod <= 10) return `${n} إصدارات`;
  if (mod >= 11 && mod <= 99) return `${n} إصداراً`;
  return `${n} إصدار`;
}

// ── Sort / filter ────────────────────────────────────────────────────────────
export type StoreSort = "newest" | "popular" | "priceAsc" | "priceDesc";
export const sortOptions: { id: StoreSort; label: string }[] = [
  { id: "newest", label: "الأحدث" },
  { id: "popular", label: "الأكثر رواجاً" },
  { id: "priceAsc", label: "السعر: من الأقل" },
  { id: "priceDesc", label: "السعر: من الأعلى" },
];

export interface StoreFilter {
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
}
export const emptyFilter: StoreFilter = { inStock: false };
export const filterIsEmpty = (f: StoreFilter) => f.minPrice == null && f.maxPrice == null && !f.inStock;

export interface ProductQuery {
  query?: string;
  categoryId?: Id | null;
  subjectId?: Id | null;
  stageId?: Id | null;
  teacherId?: Id | null;
  filter?: StoreFilter;
  sort?: StoreSort;
}

// ── Per-product facets the shared data does not carry ────────────────────────
export interface Variant {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

interface ProductExtra {
  /** Extra gallery shots after the cover — the thumbnail strip shows at 2+. */
  gallery?: string[];
  variants?: Variant[];
  /** Overrides `stock` — a sold-out product to demo the veil. */
  stock?: number;
  freeDelivery?: boolean;
  /** No booklet sample (PDF) — the section renders nothing. */
  noDocument?: boolean;
}

const extras: Record<Id, ProductExtra> = {
  "pr-math-kanz": {
    gallery: ["/images/banners/inqath-square.png", "/images/banners/since-1985.png"],
    variants: [
      { id: "v-kanz-1", name: "الجزء الأول", price: 14000, compareAtPrice: 16000, stock: 40 },
      { id: "v-kanz-2", name: "الجزء الثاني", price: 15000, compareAtPrice: 17000, stock: 22 },
      { id: "v-kanz-3", name: "الجزءان معاً", price: 27000, compareAtPrice: 33000, stock: 0 },
    ],
    freeDelivery: true,
  },
  "pr-eng-munqidh": { freeDelivery: true },
  "pr-ara-taj": { stock: 0 },
  "pr-bio-mutammima": { stock: 0 },
};

const nameStage: [RegExp, Id][] = [
  [/السادس (العلمي|الإعدادي)/, "st-6s"],
  [/الثالث المتوسط/, "st-m3"],
];
const nameSubject: [RegExp, Id][] = [
  [/الأحياء/, "s-bio"],
  [/الإنكليزية/, "s-eng"],
  [/العربية|الإنشاء/, "s-ara"],
  [/الإسلامية/, "s-isl"],
  [/الكيمياء/, "s-chem"],
  [/الفيزياء/, "s-phys"],
  [/الرياضيات/, "s-math"],
];

export function subjectOf(p: Product): Id | undefined {
  const fromTeacher = p.teacherId ? getTeacher(p.teacherId)?.subjectId : undefined;
  return fromTeacher ?? nameSubject.find(([re]) => re.test(p.name))?.[1];
}
export function stageOf(p: Product): Id | undefined {
  return nameStage.find(([re]) => re.test(p.name))?.[1];
}
export const stockOf = (p: Product) => extras[p.id]?.stock ?? p.stock;
export const isSoldOut = (p: Product) => stockOf(p) <= 0;
export const isFreeDelivery = (p: Product) => !!extras[p.id]?.freeDelivery;
export const variantsOf = (p: Product) => extras[p.id]?.variants ?? [];
export const galleryOf = (p: Product): string[] =>
  p.image ? [p.image, ...(extras[p.id]?.gallery ?? [])] : [];
/** Booklets carry a sample PDF; stationery does not. */
export const hasDocument = (p: Product) => p.categoryId === "cat-mlz" && !extras[p.id]?.noDocument;
export const categoryName = (p: Product) => getCategory(p.categoryId)?.name;

/** Same category, never the product itself — the backend's `related` cap of 12. */
export const relatedProducts = (p: Product) =>
  products.filter((x) => x.id !== p.id && x.categoryId === p.categoryId).slice(0, 12);

export const featuredProducts = () => products.filter((p) => p.featured);

/** The "newest" order is the catalog's own; `popular` is by review volume. */
export function queryProducts(q: ProductQuery): Product[] {
  const text = (q.query ?? "").trim();
  const f = q.filter ?? emptyFilter;
  let list = products.filter((p) => {
    if (text && !p.name.includes(text) && !p.description.includes(text)) return false;
    if (q.categoryId && p.categoryId !== q.categoryId) return false;
    if (q.subjectId && subjectOf(p) !== q.subjectId) return false;
    if (q.stageId && stageOf(p) !== q.stageId) return false;
    if (q.teacherId && p.teacherId !== q.teacherId) return false;
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (f.inStock && isSoldOut(p)) return false;
    return true;
  });
  switch (q.sort) {
    case "popular":
      list = [...list].sort((a, b) => b.reviews - a.reviews);
      break;
    case "priceAsc":
      list = [...list].sort((a, b) => a.price - b.price);
      break;
    case "priceDesc":
      list = [...list].sort((a, b) => b.price - a.price);
      break;
  }
  return list;
}

// ── Store filter facets ──────────────────────────────────────────────────────
/** Categories carry no icon on the backend; the store cycles this set by position. */
export const categoryIconCycle = ["BookOpen", "Pencil", "Backpack", "Ruler", "Palette", "NotebookPen"];
export const storeCategories = categories;
export const storeSubjects = subjects;
export const storeStages = stages;

// ── Teachers ─────────────────────────────────────────────────────────────────
interface TeacherSocials {
  instagram?: string;
  telegram?: string;
  youTube?: string;
  facebook?: string;
}
const socials: Record<Id, TeacherSocials> = {
  "t-muammal": {
    instagram: "https://instagram.com/",
    telegram: "https://t.me/",
    youTube: "https://youtube.com/",
  },
  "t-hussein": { telegram: "https://t.me/", youTube: "https://youtube.com/" },
  "t-obaidi": { instagram: "https://instagram.com/", facebook: "https://facebook.com/" },
};
export const teacherSocials = (teacher: Teacher) => socials[teacher.id] ?? {};
export const teacherProductCount = (teacher: Teacher) => products.filter((p) => p.teacherId === teacher.id).length;
export const allTeachers = teachers;

// ── Stages ───────────────────────────────────────────────────────────────────
export const stageProducts = (stage: Stage) => products.filter((p) => stageOf(p) === stage.id);
export const stageProductCount = (stage: Stage) => stageProducts(stage).length;
const stageDescriptions: Partial<Record<Id, string>> = {
  "st-6s": "مرحلة الوزاري — كل ملازم السادس العلمي في مكان واحد.",
  "st-m3": "ملازم الثالث المتوسط بشرح مبسّط وأسئلة وزارية محلولة.",
};
export const stageDescription = (stage: Stage) => stageDescriptions[stage.id];

// ── Subjects ─────────────────────────────────────────────────────────────────
const subjectDescriptions: Partial<Record<Id, string>> = {
  "s-math": "تفاضل، تكامل وجبر",
  "s-phys": "ميكانيك وكهربائية",
  "s-chem": "عضوية ولا عضوية",
  "s-bio": "الخلية والوراثة",
  "s-eng": "قواعد ومحادثة",
  "s-ara": "قواعد وأدب ونصوص",
};
export const subjectDescription = (s: Subject) => subjectDescriptions[s.id];
export const subjectProducts = (s: Subject) => products.filter((p) => subjectOf(p) === s.id);
export const subjectCourses = (s: Subject) => courses.filter((c) => c.subjectId === s.id);

// ── Cart delivery preview (`delivery-preview`) ───────────────────────────────
// Free-delivery mode is "CartAmount" with the 50,000 threshold the store's
// delivery strip advertises.
export function deliveryPreview(subtotal: number) {
  const remaining = Math.max(0, freeDeliveryOver - subtotal);
  return {
    isFree: remaining === 0,
    fee: remaining === 0 ? 0 : deliveryFee,
    defaultFee: deliveryFee,
    remaining,
  };
}

// ── The booklet sample (PDF) — fake pages ────────────────────────────────────
export const DOCUMENT_PAGES = 6;
