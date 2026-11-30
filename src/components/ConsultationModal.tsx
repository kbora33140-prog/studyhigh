"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import type { ConsultationPrefill } from "@/components/OpenConsultationButton";

const grades = [
  "초등",
  "중등",
  "고등",
  "초등 1학년",
  "초등 2학년",
  "초등 3학년",
  "초등 4학년",
  "초등 5학년",
  "초등 6학년",
  "중등 1학년",
  "중등 2학년",
  "중등 3학년",
  "고등 1학년",
  "고등 2학년",
  "고등 3학년",
  "검정고시",
];

const subjects = ["국어", "수학", "영어", "사회", "과학", "한국사", "전과목", "기타"];
const classTypes = ["방문과외", "화상과외", "상담 후 결정"];
const goals = ["내신대비", "수행평가", "정시대비", "검정고시", "학습관리", "기타"];

type SubmitState = "idle" | "submitting" | "success" | "error";

const requiredFields = ["이름", "연락처", "지역", "학년", "희망 과목"];
function hasRequiredFields(data: FormData) {
  return requiredFields.every((name) => String(data.get(name) ?? "").trim()) &&
    data.get("개인정보 수집 이용 동의") === "동의";
}

function RequiredMark() {
  return <span className="ml-1 text-xs font-bold text-red-700">필수</span>;
}

export function ConsultationModal() {
  const [canSubmit, setCanSubmit] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [prefill, setPrefill] = useState<ConsultationPrefill>({});

  useEffect(() => {
    const openModal = (event: Event) => {
      setPrefill((event as CustomEvent<ConsultationPrefill>).detail || {});
      setIsOpen(true);
      setSubmitState("idle");
      setCanSubmit(false);
      setMessage("");
    };

    window.addEventListener("studyhigh:open-consultation", openModal);
    if (process.env.NODE_ENV === "development" && new URLSearchParams(window.location.search).has("consultation-preview")) {
      openModal(new Event("studyhigh:open-consultation"));
    }

    return () => {
      window.removeEventListener("studyhigh:open-consultation", openModal);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    if (!hasRequiredFields(formData) || submitState === "submitting") return;
    if (process.env.NODE_ENV === "development" && new URLSearchParams(window.location.search).has("consultation-preview")) {
      setMessage("미리보기에서 필수 항목 검사를 통과했습니다. 신청 정보는 전송되지 않았습니다.");
      setSubmitState("success");
      return;
    }

    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;

    if (!scriptUrl) {
      setSubmitState("error");
      setMessage("Google Apps Script URL이 아직 설정되지 않았습니다.");
      return;
    }

    if (String(formData.get("website") || "").trim()) {
      return;
    }

    formData.append("신청일시", new Date().toLocaleString("ko-KR"));
    formData.append("유입페이지", window.location.href);

    const body = new URLSearchParams();
    formData.forEach((value, key) => {
      body.append(key, String(value));
    });

    setSubmitState("submitting");
    setMessage("");

    try {
      await fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        body,
      });

      form.reset();
      setCanSubmit(false);
      setSubmitState("success");
      setMessage("상담 요청을 전송했습니다. 실제 접수 여부는 담당자 연락으로 확인해 주세요.");
    } catch {
      setSubmitState("error");
      setMessage("전송 중 문제가 발생했습니다. 잠시 후 다시 신청해주세요.");
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/55 px-4 pb-4 pt-10 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
    >
      <button
        type="button"
        aria-label="상담 신청 창 닫기"
        className="absolute inset-0 cursor-default"
        onClick={() => setIsOpen(false)}
      />

      <div className="relative max-h-[calc(100vh-32px)] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl shadow-black/30 sm:p-8">
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#6736C8]">
              FREE CONSULT
            </p>
            <h2 id="consultation-modal-title" className="mt-3 text-3xl font-black text-black">
              무료 상담 신청
            </h2>
            <p className="mt-3 text-sm font-medium leading-6 text-black/55">
              학생 상황을 남겨주시면 맞춤 수업 방향을 안내드립니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f7f7fa] text-black transition hover:bg-black hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} onChange={(event) => setCanSubmit(hasRequiredFields(new FormData(event.currentTarget)))} className="mt-7 grid gap-4">
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="학생 이름" name="이름" placeholder="이름을 입력하세요" required />
            <FormInput label="연락처" name="연락처" placeholder="010-0000-0000" required />
            <FormInput label="지역" name="지역" placeholder="예: 대전 서구 둔산동" required defaultValue={prefill.region} />
            <FormInput label="학교명" name="학교명" placeholder="학교명을 입력하세요" />
            <FormSelect label="학년" name="학년" options={grades} required defaultValue={prefill.grade} />
            <FormSelect label="희망 과목" name="희망 과목" options={subjects} required defaultValue={prefill.subject} />
            <FormSelect label="수업 방식" name="수업 방식" options={classTypes} />
            <FormSelect label="요청 수업" name="요청 수업" options={goals} />
          </div>

          <label className="grid gap-2 text-sm font-bold text-black">
            상담 내용
            <textarea
              name="상담 내용"
              rows={5}
              placeholder="학생의 현재 상황, 희망 수업, 고민되는 부분을 적어주세요."
              className="resize-none rounded-2xl bg-[#f7f7fa] px-4 py-3 text-sm font-semibold text-black outline-none transition placeholder:text-black/35 focus:bg-white focus:ring-2 focus:ring-[#6736C8]"
            />
          </label>

          <label className="flex items-start gap-3 rounded-2xl border border-[#E7DDF8] bg-[#FBF9FF] p-4 text-sm font-semibold leading-6 text-[#403A48]">
            <input
              type="checkbox"
              name="개인정보 수집 이용 동의"
              value="동의"
              required
              className="mt-1 h-4 w-4 accent-[#6736C8]"
            />
            <span>상담 안내를 위한 개인정보 수집·이용에 동의합니다. 입력한 정보는 상담 목적으로만 사용됩니다. <RequiredMark /></span>
          </label>

          {message ? (
            <p
              className={`rounded-2xl px-4 py-3 text-sm font-bold ${
                submitState === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          ) : null}

          <p id="consultation-requirements" className="text-center text-sm font-bold text-[#403A48]">필수 항목을 모두 작성하고 개인정보 수집·이용에 동의해야 신청할 수 있습니다.</p>
          <button
            type="submit"
            aria-describedby="consultation-requirements"
            disabled={!canSubmit || submitState === "submitting"}
            className="mt-2 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#2b105f] px-7 text-base font-black text-white shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-black disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitState === "submitting" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : submitState === "success" ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : null}
            신청하기
          </button>
        </form>
      </div>
    </div>
  );
}

function FormInput({
  label,
  name,
  placeholder,
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-black">
      <span>{label}{required && <RequiredMark />}</span>
      <input
        name={name}
        placeholder={placeholder}
        required={required}
        defaultValue={defaultValue}
        className="h-12 rounded-2xl bg-[#f7f7fa] px-4 text-sm font-semibold text-black outline-none transition placeholder:text-black/35 focus:bg-white focus:ring-2 focus:ring-[#6736C8]"
      />
    </label>
  );
}

function FormSelect({
  label,
  name,
  options,
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  options: string[];
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-black">
      <span>{label}{required && <RequiredMark />}</span>
      <select
        name={name}
        required={required}
        defaultValue={defaultValue || ""}
        className="h-12 rounded-2xl bg-[#f7f7fa] px-4 text-sm font-semibold text-black outline-none transition focus:bg-white focus:ring-2 focus:ring-[#6736C8]"
      >
        <option value="" disabled>
          선택하세요
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
