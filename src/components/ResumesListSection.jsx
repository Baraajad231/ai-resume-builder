import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/Button";
import { CvCard } from "./CvCard";

export const ResumesListSection = ({
  resumes,
  paginationMeta,
  isLoading,
  error,
  deletingId,
  onRetry,
  onOpenUpload,
  onEdit,
  onView,
  onShare,
  onDelete,
  onPageChange,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-56 rounded-2xl bg-slate-100 animate-pulse border border-border-subtle"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center space-y-3">
        <p className="text-rose-700 font-medium">{error}</p>
        <Button type="button" variant="outline" onClick={onRetry}>
          إعادة المحاولة
        </Button>
      </div>
    );
  }

  if (!resumes || resumes.length === 0) {
    return (
      <div className="rounded-2xl bg-surface border border-border-subtle p-10 text-center space-y-4">
        <p className="text-lg font-semibold text-text-main">
          لا توجد سير ذاتية مرفوعة حتى الآن
        </p>
        <p className="text-sm text-text-muted">
          ابدأ برفع ملف سيرتك الذاتية ليقوم النظام بتحليله وتنظيمه.
        </p>
        <Button type="button" onClick={onOpenUpload}>
          + رفع أول سيرة ذاتية
        </Button>
      </div>
    );
  }

  const currentPage = paginationMeta?.current_page ?? 1;
  const lastPage = paginationMeta?.last_page ?? 1;
  const total = paginationMeta?.total;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resumes.map((cv, idx) => (
          <CvCard
            key={cv.id}
            cv={cv}
            isDeleting={deletingId === cv.id}
            onEdit={() => onEdit?.(cv)}
            onView={() => onView?.(cv)}
            onShare={() => onShare?.(cv)}
            onDelete={() => onDelete?.(cv)}
          />
        ))}
      </div>

      {lastPage > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border-subtle">
          <p className="text-xs text-text-muted">
            صفحة <span className="font-bold text-text-main">{currentPage}</span>{" "}
            من <span className="font-bold text-text-main">{lastPage}</span>
            {typeof total === "number" ? ` (الإجمالي: ${total})` : ""}
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage >= lastPage}
              onClick={() => onPageChange?.(currentPage + 1)}
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
