/**
 * Slice F — account, auth, notifications and support chat.
 *
 * Shapes mirror the Flutter models (lib/features/auth, profile,
 * learning/notifications, learning/chat) and the copy is lifted verbatim from
 * assets/translations/ar.json.
 */
import { stages } from "@/lib/mock";

// ── Demo phone numbers ───────────────────────────────────────────────────────
/** The seeded member's number. Any other number is "new" in the OTP flow. */
export const DEMO_PHONE_LOCAL = "07701234567";
export const PHONE_PREFIX = "+964";

/** Matches the Flutter `normalizeIraqiPhone`. */
export function normalizeIraqiPhone(input: string): string {
  let digits = input.trim().replace(/[\s\-.()]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("964")) return `+${digits}`;
  digits = digits.replace(/^0+/, "");
  return `${PHONE_PREFIX}${digits}`;
}

/** Matches the Flutter `localIraqiPhone` — the `07…` form. */
export function localIraqiPhone(input: string): string {
  let digits = input.trim().replace(/[\s\-.()]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("964")) digits = digits.slice(3);
  digits = digits.replace(/^0+/, "");
  return digits ? `0${digits}` : "";
}

export const isDemoMember = (phone: string) => localIraqiPhone(phone) === DEMO_PHONE_LOCAL;

/**
 * Demo triggers for the states the backend decides:
 * - OTP code `111111` / password `wrong` → the server refuses the credential
 * - OTP code `999999` / password `limit` → the device policy refuses (device-limit flow)
 */
export const DEMO_BAD_CODE = "111111";
export const DEMO_LIMIT_CODE = "999999";
export const DEMO_BAD_PASSWORD = "wrong";
export const DEMO_LIMIT_PASSWORD = "limit";

/** The server's localized device-limit refusal (rendered verbatim by the app). */
export const DEVICE_LIMIT_MESSAGE =
  "لقد وصلت إلى الحد الأقصى لعدد الأجهزة المسموح بها لهذا الحساب. سجّل الخروج من الجهاز الآخر أو استخدم رمز التحقق أدناه.";

// ── Educational stages (stage picker) ────────────────────────────────────────
export interface StageOption {
  id: string;
  name: string;
}
export const stageOptions: StageOption[] = stages.map((s) => ({ id: s.id, name: s.name }));
export const getStageOption = (id?: string | null) => stageOptions.find((s) => s.id === id);

// ── Customer profile (CustomerProfileModel) ──────────────────────────────────
export type Gender = "male" | "female" | null;

export interface AccountProfile {
  fullName: string;
  phone: string;
  email: string;
  gender: Gender;
  /** yyyy-MM-dd, or "" when unset. */
  dateOfBirth: string;
  pushNotificationsEnabled: boolean;
  educationalStageId: string | null;
  provinceName: string;
}

export const seedAccount: AccountProfile = {
  fullName: "مصطفى العبيدي",
  phone: "+9647701234567",
  email: "",
  gender: "male",
  dateOfBirth: "2007-03-14",
  pushNotificationsEnabled: true,
  educationalStageId: "st-6s",
  provinceName: "بغداد",
};

/** A freshly registered account — name and governorate only. */
export const newAccount: AccountProfile = {
  ...seedAccount,
  email: "",
  gender: null,
  dateOfBirth: "",
  educationalStageId: null,
};

// ── Devices (UserSessionModel) ───────────────────────────────────────────────
export interface DeviceSession {
  id: string;
  deviceLabel: string | null;
  deviceClass: "mobile" | "web";
  platform: string | null;
  appVersion: string | null;
  isCurrent: boolean;
  /** Minutes since last activity, for the relative-time label. */
  lastSeenMinutesAgo: number;
}

export const seedDevices: DeviceSession[] = [
  {
    id: "ses-1",
    deviceLabel: "iPhone 14",
    deviceClass: "mobile",
    platform: "iOS 18.1",
    appVersion: "1.4.0",
    isCurrent: true,
    lastSeenMinutesAgo: 0,
  },
  {
    id: "ses-2",
    deviceLabel: "Chrome على Windows",
    deviceClass: "web",
    platform: "Windows",
    appVersion: null,
    isCurrent: false,
    lastSeenMinutesAgo: 180,
  },
  {
    id: "ses-3",
    deviceLabel: null,
    deviceClass: "mobile",
    platform: "Android 14",
    appVersion: "1.3.2",
    isCurrent: false,
    lastSeenMinutesAgo: 60 * 24 * 3,
  },
];

/** relativeTimeLabel from lib/features/learning/notifications/presentation/relative_time.dart */
export function relativeTimeLabel(minutesAgo: number): string {
  if (minutesAgo < 1) return "الآن";
  if (minutesAgo < 60) return `قبل ${minutesAgo} دقيقة`;
  const hours = Math.floor(minutesAgo / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `قبل ${days} يوم`;
  const d = new Date(Date.now() - minutesAgo * 60_000);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

// ── Notifications ────────────────────────────────────────────────────────────
export type NotificationTrigger =
  | "orderCreated"
  | "orderCancelled"
  | "orderStatusChanged"
  | "newChatMessage"
  | "subscriptionExpired"
  | "subscriptionExpiringSoon"
  | "assessmentPublished"
  | "submissionReceived"
  | "assessmentGraded"
  | "gradeUpdated"
  | "questionBankPublished"
  | "studySessionReminder"
  | "studyScheduleAdopted"
  | "subscriptionActivated"
  | "newLessonPublished"
  | "announcementPublished";

/** Order of the backend enum — the preferences screen lists them in this order. */
export const notificationTriggers: NotificationTrigger[] = [
  "orderCreated",
  "orderCancelled",
  "orderStatusChanged",
  "newChatMessage",
  "subscriptionExpired",
  "subscriptionExpiringSoon",
  "assessmentPublished",
  "submissionReceived",
  "assessmentGraded",
  "gradeUpdated",
  "questionBankPublished",
  "studySessionReminder",
  "studyScheduleAdopted",
  "subscriptionActivated",
  "newLessonPublished",
  "announcementPublished",
];

export const triggerLabels: Record<NotificationTrigger, string> = {
  orderCreated: "طلب جديد",
  orderCancelled: "إلغاء الطلب",
  orderStatusChanged: "تغيّر حالة الطلب",
  newChatMessage: "رسائل الدعم",
  subscriptionExpired: "انتهاء الاشتراك",
  subscriptionExpiringSoon: "قرب انتهاء الاشتراك",
  assessmentPublished: "واجب جديد",
  submissionReceived: "استلام التسليم",
  assessmentGraded: "تصحيح الواجب",
  gradeUpdated: "تعديل الدرجة",
  questionBankPublished: "بنك أسئلة جديد",
  studySessionReminder: "تذكير بجلسة الدراسة",
  studyScheduleAdopted: "تفعيل خطة الدراسة",
  subscriptionActivated: "تفعيل الاشتراك",
  newLessonPublished: "درس جديد",
  announcementPublished: "إعلان جديد",
};

export type NotificationKind = "grade" | "announcement" | "reminder" | "system";

export function kindOf(trigger: NotificationTrigger): NotificationKind {
  switch (trigger) {
    case "assessmentPublished":
    case "submissionReceived":
    case "assessmentGraded":
    case "gradeUpdated":
      return "grade";
    case "announcementPublished":
    case "newLessonPublished":
    case "questionBankPublished":
      return "announcement";
    case "studySessionReminder":
    case "studyScheduleAdopted":
    case "subscriptionExpiringSoon":
    case "subscriptionExpired":
      return "reminder";
    default:
      return "system";
  }
}

export interface InboxNotification {
  id: string;
  trigger: NotificationTrigger;
  title: string;
  body: string;
  /** Storefront-style deep link, e.g. `/orders/10432` or `/account/messages`. */
  deepLink: string | null;
  minutesAgo: number;
  isRead: boolean;
}

export const seedInbox: InboxNotification[] = [
  {
    id: "n-1",
    trigger: "assessmentGraded",
    title: "تم تصحيح واجبك",
    body: "حصلت على 18 من 20 في واجب «المشتقات — التمارين 1 إلى 10».",
    deepLink: "/account/assignments",
    minutesAgo: 12,
    isRead: false,
  },
  {
    id: "n-2",
    trigger: "orderStatusChanged",
    title: "طلبك بالطريق",
    body: "الطلب رقم 10432 خرج للتوصيل وراح يوصلك اليوم.",
    deepLink: "/account/orders/10432",
    minutesAgo: 95,
    isRead: false,
  },
  {
    id: "n-3",
    trigger: "newLessonPublished",
    title: "درس جديد بكورس التفاضل والتكامل",
    body: "تمت إضافة درس «قواعد الاشتقاق المتقدمة».",
    deepLink: "/courses/c-math-calc",
    minutesAgo: 60 * 5,
    isRead: false,
  },
  {
    id: "n-4",
    trigger: "newChatMessage",
    title: "رد جديد من الدعم الفني",
    body: "تم تفعيل الكود على حسابك، تكدر تبدأ الكورس هسه.",
    deepLink: "/account/messages?conversation=cv-1",
    minutesAgo: 60 * 26,
    isRead: true,
  },
  {
    id: "n-5",
    trigger: "subscriptionExpiringSoon",
    title: "اشتراكك قرب ينتهي",
    body: "اشتراك «الفيزياء — الميكانيك» ينتهي بعد 5 أيام.",
    deepLink: null,
    minutesAgo: 60 * 24 * 2,
    isRead: true,
  },
  {
    id: "n-6",
    trigger: "studySessionReminder",
    title: "تذكير بجلسة المذاكرة",
    body: "جلستك «مراجعة المشتقات» تبدأ الساعة 5:00 م.",
    deepLink: null,
    minutesAgo: 60 * 24 * 3,
    isRead: true,
  },
  {
    id: "n-7",
    trigger: "announcementPublished",
    title: "إعلان جديد من الإدارة",
    body: "مواعيد الامتحانات الوزارية للسادس الإعدادي صارت متوفرة.",
    deepLink: null,
    minutesAgo: 60 * 24 * 9,
    isRead: true,
  },
];

export type AnnouncementPriority = "normal" | "important" | "urgent";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  isPinned: boolean;
  targetLabel: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  minutesAgo: number;
  isRead: boolean;
}

export const seedAnnouncements: Announcement[] = [
  {
    id: "a-1",
    title: "جدول الامتحانات الوزارية للسادس الإعدادي",
    body: "صدر جدول الامتحانات الوزارية للعام الدراسي الحالي. راجع خطتك الدراسية وابدأ المراجعة من هسه.",
    priority: "urgent",
    isPinned: true,
    targetLabel: "السادس العلمي",
    imageUrl: null,
    linkUrl: "https://example.com/exams",
    minutesAgo: 60 * 3,
    isRead: false,
  },
  {
    id: "a-2",
    title: "ملازم الفصل الثاني متوفرة بالمتجر",
    body: "نزلت ملازم الفصل الثاني لكل المواد. اطلبها هسه والتوصيل لكل المحافظات.",
    priority: "important",
    isPinned: false,
    targetLabel: null,
    imageUrl: "/images/banners/latest-releases.jpg",
    linkUrl: null,
    minutesAgo: 60 * 24 * 2,
    isRead: true,
  },
  {
    id: "a-3",
    title: "تحديث جديد للتطبيق",
    body: "أضفنا بنك الأسئلة الوزارية مع الأجوبة النموذجية.",
    priority: "normal",
    isPinned: false,
    targetLabel: null,
    imageUrl: null,
    linkUrl: null,
    minutesAgo: 60 * 24 * 12,
    isRead: true,
  },
];

// ── Support chat ─────────────────────────────────────────────────────────────
export type ConversationStatus = "open" | "assigned" | "closed";

export interface Conversation {
  id: string;
  status: ConversationStatus;
  assignedToUserName: string | null;
  lastMessagePreview: string | null;
  /** yyyy/MM/dd */
  lastMessageDate: string | null;
}

export interface ChatMsg {
  id: string;
  /** "me" | "agent" | "system" */
  sender: "me" | "agent" | "system";
  senderName: string | null;
  senderUserId: string | null;
  body: string;
  /** HH:mm */
  time: string;
  /** 0 = today, 1 = yesterday, n = n days ago. */
  dayOffset: number;
  edited?: boolean;
  deleted?: boolean;
  attachments?: { fileName: string; image?: string }[];
}

export const seedConversations: Conversation[] = [
  {
    id: "cv-1",
    status: "assigned",
    assignedToUserName: "سارة — الدعم الفني",
    lastMessagePreview: "تم تفعيل الكود على حسابك، تكدر تبدأ الكورس هسه.",
    lastMessageDate: "2026/12/11",
  },
  {
    id: "cv-0",
    status: "closed",
    assignedToUserName: "علي — الدعم الفني",
    lastMessagePreview: "شكراً لتواصلك، تم حل المشكلة.",
    lastMessageDate: "2026/11/02",
  },
];

export const seedThreads: Record<string, ChatMsg[]> = {
  "cv-1": [
    {
      id: "m-1",
      sender: "me",
      senderName: null,
      senderUserId: "me",
      body: "السلام عليكم، اشتريت ملزمة الرياضيات وفعّلت الكود بس الكورس بعده مقفل.",
      time: "18:02",
      dayOffset: 1,
    },
    {
      id: "m-2",
      sender: "system",
      senderName: null,
      senderUserId: null,
      body: "انضمت سارة إلى المحادثة",
      time: "18:05",
      dayOffset: 1,
    },
    {
      id: "m-3",
      sender: "agent",
      senderName: "سارة — الدعم الفني",
      senderUserId: "agent-sara",
      body: "وعليكم السلام، ممكن ترسل صورة الكود المخدوش؟",
      time: "18:06",
      dayOffset: 1,
    },
    {
      id: "m-4",
      sender: "me",
      senderName: null,
      senderUserId: "me",
      body: "",
      time: "18:08",
      dayOffset: 1,
      attachments: [{ fileName: "code.jpg", image: "/images/products/chem-asrar.png" }],
    },
    {
      id: "m-5",
      sender: "agent",
      senderName: "سارة — الدعم الفني",
      senderUserId: "agent-sara",
      body: "تم تفعيل الكود على حسابك، تكدر تبدأ الكورس هسه.",
      time: "09:14",
      dayOffset: 0,
    },
  ],
  "cv-0": [
    {
      id: "m-0a",
      sender: "me",
      senderName: null,
      senderUserId: "me",
      body: "طلبي تأخر، شنو السبب؟",
      time: "11:20",
      dayOffset: 40,
    },
    {
      id: "m-0b",
      sender: "agent",
      senderName: "علي — الدعم الفني",
      senderUserId: "agent-ali",
      body: "شكراً لتواصلك، تم حل المشكلة.",
      time: "12:03",
      dayOffset: 40,
    },
    {
      id: "m-0c",
      sender: "system",
      senderName: null,
      senderUserId: null,
      body: "تم إغلاق المحادثة",
      time: "12:04",
      dayOffset: 40,
    },
  ],
};

// ── Contact ──────────────────────────────────────────────────────────────────
export const contactInfo = {
  phone: "07719171995",
  email: "Alaarajigroup@gmail.com",
  whatsAppNumber: "9647719171995",
  addresses: [
    { label: "شارع النضال", value: "بغداد - شارع النضال", lat: 33.3235626, lng: 44.4198761 },
    { label: "زيونة", value: "بغداد - زيونة، دار الأعرجي", lat: 33.3208427, lng: 44.4666824 },
  ],
};

export const whatsAppHref = `https://wa.me/${contactInfo.whatsAppNumber}`;
export const mapsHref = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
