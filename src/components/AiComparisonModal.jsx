import { memo, useEffect } from "react";
import {
  ArrowDown,
  Check,
  Cpu,
  FileText,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "./ui/Button";

export const AiComparisonModal = memo(function AiComparisonModal({
  isOpen,
  onClose,
  title = "اقتراحات الذكاء الاصطناعي",
  subtitle = "قارن بين وصفك الحالي والوصف المقترح من الذكاء الاصطناعي",
  currentText,
  suggestedText,
  onAccept,
  onRegenerate,
  isRegenerating = false,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isRegenerating) {
        onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isRegenerating, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      onClick={() => {
        if (!isRegenerating) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-surface rounded-2xl shadow-2xl border border-border-subtle overflow-hidden"
      >
        {/* رأس النافذة */}
        <div className="relative p-6 pb-4 bg-linear-to-b from-brand-soft/80 to-surface text-center">
          <button
            type="button"
            onClick={onClose}
            disabled={isRegenerating}
            aria-label="إغلاق"
            className="absolute top-4 left-4 p-2 rounded-lg text-text-muted hover:text-text-main hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>

          <h2
            id="ai-modal-title"
            className="flex items-center justify-center gap-2 text-2xl font-bold text-text-main"
          >
            <Sparkles className="w-6 h-6 text-brand" />
            <span>{title}</span>
          </h2>
          <p className="text-sm text-text-muted mt-1">{subtitle}</p>
        </div>

        {/* محتوى المقارنة */}
        <div className="p-6 pt-2 flex flex-col gap-3">
          {/* الصندوق الأول: النص الحالي */}
          <div className="p-4 rounded-xl border border-border-subtle bg-canvas/60 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-text-main text-base">
                <span className="w-7 h-7 rounded-lg bg-slate-200/70 flex items-center justify-center text-text-muted">
                  <FileText className="w-4 h-4" />
                </span>
                <span>وصفك الحالي</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/70 text-text-muted">
                الحالي
              </span>
            </div>

            <p className="text-sm text-text-main leading-relaxed text-right whitespace-pre-line">
              {currentText || "لا يوجد نص حالي."}
            </p>
          </div>

          {/* السهم الفاصل */}
          <div className="flex justify-center -my-1">
            <div className="w-8 h-8 rounded-full bg-brand-soft border border-brand-border flex items-center justify-center text-brand">
              <ArrowDown className="w-4 h-4" />
            </div>
          </div>

          {/* الصندوق الثاني: الوصف المقترح من AI */}
          <div className="p-4 rounded-xl border-2 border-brand-border bg-brand-soft/30 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-text-main text-base">
                <span className="w-7 h-7 rounded-lg bg-brand-soft flex items-center justify-center text-brand">
                  <Cpu className="w-4 h-4" />
                </span>
                <span>الوصف المقترح من AI</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-soft text-brand">
                <Sparkles className="w-3 h-3" />
                <span>محسّن</span>
              </span>
            </div>

            {isRegenerating ? (
              <div className="space-y-2 py-2">
                <div className="h-4 w-full rounded bg-brand-soft/80 animate-pulse" />
                <div className="h-4 w-4/5 rounded bg-brand-soft/80 animate-pulse" />
              </div>
            ) : (
              <p className="text-sm text-text-main font-medium leading-relaxed text-right whitespace-pre-line">
                {suggestedText}
              </p>
            )}
          </div>
        </div>

        {/* تذييل النافذة والأزرار */}
        <div className="px-6 py-4 bg-canvas border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              disabled={isRegenerating || !suggestedText}
              onClick={() => onAccept?.(suggestedText)}
            >
              <Check className="w-4 h-4" />
              <span>اعتماد الوصف</span>
            </Button>

            {onRegenerate && (
              <Button
                variant="outline"
                size="md"
                disabled={isRegenerating}
                onClick={onRegenerate}
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRegenerating ? "animate-spin" : ""}`}
                />
                <span>
                  {isRegenerating ? "جاري التوليد..." : "إعادة التوليد"}
                </span>
              </Button>
            )}
          </div>

          <p className="flex items-center gap-1.5 text-xs text-text-muted">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            <span>تم تحسين الصياغة لتكون أكثر احترافية ووضوحًا.</span>
          </p>
        </div>
      </div>
    </div>
  );
});
