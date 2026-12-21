"use client";

import { MessageCircle, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { openConsultationModal } from "@/components/OpenConsultationButton";

export function FloatingConsultButton() {
  return (
    <div role="group" aria-label="스터디하이 상담 방법" className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] right-2 z-40 flex items-center gap-1.5 rounded-full bg-white p-1.5 shadow-xl ring-1 ring-black/10 sm:right-6 sm:gap-2 lg:right-8">
      <motion.button
        type="button"
        onClick={() => openConsultationModal()}
        whileHover={{ scale: 1.035 }}
        whileTap={{ scale: 0.97 }}
        className="h-11 whitespace-nowrap rounded-full bg-[#2b105f] px-3 text-xs font-bold text-white transition-colors hover:bg-[#3b176f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6736C8] focus-visible:ring-offset-2 sm:px-5 sm:text-sm"
        aria-label="무료 상담 신청 창 열기"
      >
        무료 상담 신청
      </motion.button>

        <motion.a
          href="https://pf.kakao.com/_xcvMin/chat"
          target="_blank"
          rel="noreferrer"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full bg-[#fee500] px-3 text-xs font-bold text-black transition hover:bg-[#f4dc00] sm:text-sm"
          aria-label="카카오 상담"
        >
          <MessageCircle aria-hidden="true" className="size-4" />
          카카오 상담
        </motion.a>
        <motion.a
          href="tel:01025189245"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full bg-[#f2ebfc] px-3 text-xs font-bold text-[#2b105f] transition hover:bg-violet-100 sm:text-sm"
          aria-label="전화 상담 010-2518-9245"
        >
          <Phone aria-hidden="true" className="size-4" />
          전화 상담
        </motion.a>
    </div>
  );
}
