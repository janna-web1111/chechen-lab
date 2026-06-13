import type { VerificationStatus } from "@/domain/content/types";
import { verificationBadge } from "@/ui/verificationBadge";

export function ContentStatusNote({ status }: { status: VerificationStatus }) {
  const badge = verificationBadge(status);

  if (status === "needs_native_review") {
    return (
      <p className="mt-4 border-l-4 border-red-700 pl-3 text-stone-600">
        Чеченские слова пока не опубликованы: материал ожидает проверки носителем или ответственным проверяющим.
      </p>
    );
  }

  return (
    <p className="mt-4 border-l-4 border-emerald-700 pl-3 text-stone-600">
      Чеченский контент проверен ответственным проверяющим. Статус: {badge.text}.
    </p>
  );
}
