"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Check, User, House, Building2, Phone, Pencil, Star, Trash2, Plus, Loader2 } from "lucide-react";
import { useSession } from "@/lib/session";
import { addressLine, getProvince, useAddressBook, type SavedAddress } from "@/lib/data/checkout";
import Header from "@/components/Header";
import SignInGate from "@/components/SignInGate";
import { Badge, Button, EmptyState } from "@/components/ui";
import { ConfirmDialog, SkeletonList, useFakeLoad, useToast } from "@/components/commerce/kit";

/**
 * Port of Flutter `my_addresses_screen.dart` — the permanent address book
 * («عناوين الشحن»). Reached from the profile menu; checkout picks an address,
 * this screen manages them (edit · set default · delete).
 */
export default function MyAddressesScreen() {
  const { isGuest, mode } = useSession();
  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header title="عناوين الشحن" />
      {isGuest ? (
        <div className="scroll-area flex flex-1 flex-col">
          <SignInGate title="سجّل الدخول لإدارة عناوينك" body="عناوين الشحن محفوظة في حسابك، فتظهر جاهزة في كل طلب." />
        </div>
      ) : (
        <SignedIn key={mode} mode={mode} />
      )}
    </div>
  );
}

function SignedIn({ mode }: { mode: string }) {
  const router = useRouter();
  const book = useAddressBook(mode);
  const ready = useFakeLoad();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<SavedAddress | null>(null);

  const openForm = (a?: SavedAddress) => router.push(a ? `/addresses/new?edit=${a.id}` : "/addresses/new");

  const setDefault = (a: SavedAddress) => {
    setBusyId(a.id);
    setTimeout(() => {
      book.setDefault(a.id);
      setBusyId(null);
      toast.show("تم تحديث العنوان الافتراضي");
    }, 600);
  };

  const remove = (a: SavedAddress) => {
    setConfirm(null);
    setBusyId(a.id);
    setTimeout(() => {
      book.remove(a.id);
      setBusyId(null);
      toast.show("تم حذف العنوان بنجاح");
    }, 600);
  };

  return (
    <>
      {toast.node}
      <div className="scroll-area flex-1">
        {!ready ? (
          <SkeletonList count={3} itemHeight={120} />
        ) : book.addresses.length === 0 ? (
          <div>
            <EmptyState
              icon={<MapPin className="h-7 w-7" />}
              title="لا توجد عناوين محفوظة"
              body="أضف عنوان توصيل ليكون جاهزاً عند إتمام الطلب."
            />
            <div className="px-10">
              <Button onClick={() => openForm()} variant="primary" full>
                <Plus className="h-5 w-5" /> إضافة عنوان جديد
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 px-4 pb-8 pt-4">
            {book.addresses.map((a) => (
              <AddressCard
                key={a.id}
                address={a}
                busy={busyId === a.id}
                locked={busyId != null}
                onEdit={() => openForm(a)}
                onSetDefault={() => setDefault(a)}
                onDelete={() => setConfirm(a)}
              />
            ))}
            <div className="pt-1">
              <Button onClick={() => openForm()} variant="soft" full>
                <Plus className="h-5 w-5" /> إضافة عنوان جديد
              </Button>
            </div>
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          title="حذف العنوان"
          body="هل أنت متأكد من حذف هذا العنوان؟"
          confirmLabel="حذف"
          onCancel={() => setConfirm(null)}
          onConfirm={() => remove(confirm)}
        />
      )}
    </>
  );
}

function AddressCard({
  address: a,
  busy,
  locked,
  onEdit,
  onSetDefault,
  onDelete,
}: {
  address: SavedAddress;
  busy: boolean;
  locked: boolean;
  onEdit: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
}) {
  const province = getProvince(a.provinceId)?.name ?? "";
  return (
    <div className="rounded-xl2 bg-surface p-3.5 shadow-card">
      <div className="flex items-center gap-2">
        <MapPin className="h-[18px] w-[18px] shrink-0 text-brand" />
        <span className="truncate text-[14.5px] font-extrabold text-ink">{a.label?.trim() ? a.label : "عنوان الشحن"}</span>
        {a.isDefault && (
          <Badge tone="green">
            <Check className="h-3 w-3" /> افتراضي
          </Badge>
        )}
        <span className="flex-1" />
        {busy && <Loader2 className="h-4 w-4 animate-spin text-brand" />}
      </div>

      <div className="mt-2 space-y-1">
        {a.recipientName?.trim() && <Line icon={<User className="h-3.5 w-3.5" />} value={a.recipientName} />}
        <Line icon={<House className="h-3.5 w-3.5" />} value={addressLine(a)} />
        {province && <Line icon={<Building2 className="h-3.5 w-3.5" />} value={province} />}
        {a.phone?.trim() && <Line icon={<Phone className="h-3.5 w-3.5" />} value={a.phone} />}
      </div>

      <div className="mb-2.5 mt-3 h-px bg-line/5" />

      <div className="flex items-center gap-1.5">
        <Action icon={<Pencil className="h-[15px] w-[15px]" />} label="تعديل العنوان" disabled={locked} onClick={onEdit} />
        {/* Hidden on the default: the API has no route that demotes one. */}
        {!a.isDefault && (
          <Action icon={<Star className="h-[15px] w-[15px]" />} label="تعيين كعنوان افتراضي" disabled={locked} onClick={onSetDefault} />
        )}
        <span className="flex-1" />
        <Action icon={<Trash2 className="h-[15px] w-[15px]" />} label="حذف" danger disabled={locked} onClick={onDelete} />
      </div>
    </div>
  );
}

function Line({ icon, value }: { icon: React.ReactNode; value: string }) {
  if (!value.trim()) return null;
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 shrink-0 text-ink-faint">{icon}</span>
      <p className="min-w-0 flex-1 text-[12.5px] font-medium leading-[1.5] text-ink-soft">{value}</p>
    </div>
  );
}

function Action({
  icon,
  label,
  onClick,
  disabled,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`tap inline-flex items-center gap-[5px] px-1.5 py-1 text-[12.5px] font-bold disabled:opacity-40 ${
        danger ? "text-brand" : "text-ink-soft"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
