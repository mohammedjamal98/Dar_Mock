"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Info, Building2, X, BadgeCheck, Check, Loader2 } from "lucide-react";
import { useSession } from "@/lib/session";
import { provinces, getProvince, profileProvinceId, useAddressBook, type SavedAddress } from "@/lib/data/checkout";
import Header from "@/components/Header";
import { Button } from "@/components/ui";
import { FooterBar, useToast } from "@/components/commerce/kit";

/**
 * Port of Flutter `add_address_screen.dart` — add **or edit** a delivery address.
 *
 * Creating seeds recipient, phone and governorate from the account (with a notice
 * saying so). Editing (`?edit=<id>`) seeds from the row and skips the profile
 * prefill. Building/floor/apartment are deliberately absent. The governorate is an
 * autocomplete over the eighteen provinces.
 */
export default function AddAddressPage() {
  return (
    <Suspense fallback={null}>
      <AddAddressScreen />
    </Suspense>
  );
}

function AddAddressScreen() {
  const params = useSearchParams();
  const { mode, profile } = useSession();
  const book = useAddressBook(mode);
  const editing = book.get(params.get("edit"));
  // Remount once the store hydrates so an edit seeds from the right row.
  return <Form key={editing?.id ?? "new"} editing={editing} mode={mode} profile={profile} save={book.save} />;
}

function Form({
  editing,
  profile,
  save,
}: {
  editing?: SavedAddress;
  mode: string;
  profile: { name: string; phone: string } | null;
  save: ReturnType<typeof useAddressBook>["save"];
}) {
  const router = useRouter();
  const toast = useToast();

  // Profile prefill only when creating — never over a saved row.
  const seedProvince = editing ? getProvince(editing.provinceId) : profile ? getProvince(profileProvinceId) : undefined;
  const [label, setLabel] = useState(editing?.label ?? "");
  const [recipient, setRecipient] = useState(editing?.recipientName ?? profile?.name ?? "");
  const [phone, setPhone] = useState(editing?.phone ?? profile?.phone ?? "");
  const [street, setStreet] = useState(editing?.street ?? "");
  const [region, setRegion] = useState(editing?.region ?? "");
  const [city, setCity] = useState(seedProvince?.name ?? "");
  const [provinceId, setProvinceId] = useState<string | null>(seedProvince?.id ?? null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [isDefault, setIsDefault] = useState(editing?.isDefault ?? true);
  const [submitting, setSubmitting] = useState(false);
  const prefilled = !editing && !!profile;

  const suggestions = useMemo(() => {
    const q = city.trim();
    if (!q || provinces.some((p) => p.name === q)) return [];
    return provinces.filter((p) => p.name.includes(q)).map((p) => p.name);
  }, [city]);

  const onCityChange = (v: string) => {
    setCity(v);
    setProvinceId(provinces.find((p) => p.name === v.trim())?.id ?? null);
    setSuggestOpen(true);
  };

  const submit = () => {
    if (!label.trim() || !recipient.trim() || !phone.trim() || !street.trim() || !region.trim() || !provinceId) {
      toast.show("يرجى ملء جميع الحقول", true);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      save({
        id: editing?.id,
        label: label.trim(),
        recipientName: recipient.trim(),
        phone: phone.trim(),
        street: street.trim(),
        line2: editing?.line2,
        region: region.trim(),
        provinceId,
        isDefault,
      });
      toast.show(editing ? "تم تحديث العنوان بنجاح" : "تمت إضافة العنوان");
      setTimeout(() => router.back(), 700);
    }, 600);
  };

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title={editing ? "تعديل العنوان" : "إضافة عنوان"} />
      {toast.node}

      <div className="scroll-area flex-1">
        <div className="px-4 pb-6 pt-3">
          {prefilled && (
            <div className="mb-3.5 flex items-start gap-2 rounded-xl border border-line/5 bg-surface-muted px-3 py-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" />
              <p className="text-[12.5px] font-medium text-ink-soft">
                تمت تعبئة اسمك ورقم هاتفك ومحافظتك من بيانات حسابك، ويمكنك تعديلها.
              </p>
            </div>
          )}

          <Field label="اسم العنوان" value={label} onChange={setLabel} />
          <Field label="اسم المستلم" value={recipient} onChange={setRecipient} />
          <Field label="رقم الهاتف" value={phone} onChange={setPhone} type="tel" />
          <Field label="الشارع" value={street} onChange={setStreet} />
          <Field label="المنطقة" value={region} onChange={setRegion} />

          <p className="text-[13.5px] font-semibold text-ink">المحافظة</p>
          <div className="relative mt-1.5">
            <label className={inputBox}>
              <Building2 className="h-[18px] w-[18px] shrink-0 text-ink-faint" />
              <input
                value={city}
                onChange={(e) => onCityChange(e.target.value)}
                onFocus={() => setSuggestOpen(true)}
                onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
                placeholder="ابحث عن محافظة"
                className={inputText}
              />
              {city && (
                <button aria-label="مسح" onClick={() => onCityChange("")} className="tap text-ink-faint">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            {suggestOpen && suggestions.length > 0 && (
              <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-xl border border-line/5 bg-surface p-1 shadow-card no-scrollbar">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onCityChange(s);
                      setSuggestOpen(false);
                    }}
                    className="tap block w-full rounded-lg px-3 py-2 text-start text-[13.5px] font-medium text-ink hover:bg-surface-muted"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4">
            {editing?.isDefault ? (
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-[18px] w-[18px] shrink-0 text-success" />
                <p className="text-[12.5px] font-medium leading-[1.5] text-ink-soft">
                  هذا هو عنوانك الافتراضي. لتغييره، اختر «تعيين كعنوان افتراضي» على عنوان آخر.
                </p>
              </div>
            ) : (
              <button onClick={() => setIsDefault((v) => !v)} className="tap flex items-center gap-2.5">
                <span
                  className={`flex h-[22px] w-[22px] items-center justify-center rounded-md border ${
                    isDefault ? "border-brand-500 bg-brand-500 text-white" : "border-line/10 bg-surface"
                  }`}
                >
                  {isDefault && <Check className="h-[15px] w-[15px]" strokeWidth={3} />}
                </span>
                <span className="text-[13.5px] font-medium text-ink">تعيين كعنوان افتراضي</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <FooterBar>
        <Button onClick={submit} variant="primary" full disabled={submitting}>
          {submitting && <Loader2 className="h-5 w-5 animate-spin" />} حفظ العنوان
        </Button>
      </FooterBar>
    </div>
  );
}

const inputBox =
  "flex h-11 items-center gap-2 rounded-xl border border-line/10 bg-surface px-3 focus-within:border-brand";
const inputText =
  "min-w-0 flex-1 bg-transparent text-[14px] font-medium text-ink outline-none placeholder:text-[13.5px] placeholder:text-ink-faint";

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="mb-3.5">
      <p className="text-[13.5px] font-semibold text-ink">{label}</p>
      <label className={`${inputBox} mt-1.5`}>
        <input
          type={type}
          dir={type === "tel" ? "ltr" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={label}
          className={`${inputText} ${type === "tel" ? "text-end" : ""}`}
        />
      </label>
    </div>
  );
}
