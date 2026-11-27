import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Link2, X } from "lucide-react";
import { Button } from "./ui/Button";

const formatExpiryText = (expiresAt) => {
  if (!expiresAt) {
    return "الرابط بدون تاريخ انتهاء";
  }
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) {
    return `ينتهي في: ${expiresAt}`;
  }
  return `ينتهي في: ${date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })}`;
};

export const ShareModal = ({
  isOpen,
  onClose,
  shareUrl = "",
  expiresAt = null,
  description = "أي شخص لديه هذا الرابط يستطيع رؤية سيرتك الذاتية.",
  onOpenLink,
  onGoToResume,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOpenExternal = () => {
    if (!shareUrl) return;
    if (onOpenLink) {
      onOpenLink(shareUrl);
      return;
    }
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl border border-border-subtle space-y-5 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-text-main">
            رابط المشاركة جاهز
          </h2>
          <p className="text-sm text-text-muted">{description}</p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas p-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleCopy}
            className="shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ الرابط</span>
              </>
            )}
          </Button>

          <input
            type="text"
            readOnly
            value={shareUrl}
            dir="ltr"
            onFocus={(e) => e.target.select()}
            className="w-full bg-transparent px-2 text-xs text-text-main focus:outline-none truncate"
          />

          <Link2 className="w-4 h-4 text-text-muted shrink-0 ml-1" />
        </div>

        <p className="text-xs text-text-muted">{formatExpiryText(expiresAt)}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={!onGoToResume}
            onClick={() => {
              onClose?.();
              onGoToResume?.();
            }}
            className="w-full"
          >
            <span>إلى سيرتي الذاتية</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={!shareUrl}
            onClick={handleOpenExternal}
            className="w-full"
          >
            <ExternalLink className="w-4 h-4" />
            <span>فتح الرابط</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
