"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ConsultationPrefill = {
  region?: string;
  grade?: string;
  subject?: string;
};

export function openConsultationModal(prefill?: ConsultationPrefill) {
  window.dispatchEvent(
    new CustomEvent("studyhigh:open-consultation", { detail: prefill || {} }),
  );
}

export function OpenConsultationButton({
  children = "무료 상담 신청",
  className,
  prefill,
}: {
  children?: ReactNode;
  className?: string;
  prefill?: ConsultationPrefill;
}) {
  return (
    <button type="button" onClick={() => openConsultationModal(prefill)} className={cn(className)}>
      {children}
    </button>
  );
}
