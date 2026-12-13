import { LogIn, UserPlus } from "lucide-react";
import { Button } from "./ui";

/**
 * Shown in place of personal content while browsing as a guest.
 * `inline` drops the full-height centering for use inside a section.
 */
export default function SignInGate({
  title = "سجّل دخولك للمتابعة",
  body = "سوّي حساب أو سجّل دخولك حتى تتابع كورساتك وطلباتك وتقدمك.",
  inline = false,
}: {
  title?: string;
  body?: string;
  inline?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center px-8 text-center ${inline ? "py-8" : "flex-1 justify-center py-12"}`}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand">
        <UserPlus className="h-[30px] w-[30px]" strokeWidth={1.9} />
      </div>
      <p className="text-[16px] font-extrabold text-ink">{title}</p>
      <p className="mt-1.5 text-[13px] font-medium leading-[1.65] text-ink-soft">{body}</p>
      <div className="mt-5 w-full max-w-[240px]">
        <Button href="/login" variant="primary" full>
          <LogIn className="h-[18px] w-[18px]" /> تسجيل الدخول
        </Button>
      </div>
    </div>
  );
}
