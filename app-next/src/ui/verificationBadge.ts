import type { VerificationStatus } from "@/domain/content/types";

export function verificationBadge(status: VerificationStatus) {
  if (status === "published") {
    return {
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
      text: "Опубликовано",
    };
  }

  if (status === "reviewed") {
    return {
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
      text: "Проверено",
    };
  }

  return {
    className: "border-red-200 bg-red-50 text-red-800",
    text: "Ожидает проверки",
  };
}
