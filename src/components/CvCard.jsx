import { Eye, FileText, Pencil, Share2, Trash2 } from "lucide-react";
import { Button } from "./ui/Button";

export const CvCard = ({
  cv,
  isDeleting = false,
  onEdit,
  onView,
  onShare,
  onDelete,
}) => {
  const title = cv?.title || cv?.original_name || "سيرة ذاتية بدون عنوان";
  const subtitle =
    cv?.original_name && cv?.original_name !== title
      ? cv.original_name
      : cv?.file_size_human || "";

  return (
    <article className="rounded-2xl bg-surface border border-border-subtle p-5 shadow-sm flex flex-col justify-between gap-4 text-right">
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-text-main line-clamp-1">
            {title}
          </h3>
          <span className="w-9 h-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </span>
        </div>
        {subtitle && (
          <p className="text-xs text-text-muted line-clamp-1" dir="auto">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-subtle">
        <Button type="button" variant="primary" size="sm" onClick={onEdit}>
          <Pencil className="w-3.5 h-3.5" />
          <span>تعديل الـ CV</span>
        </Button>

        <Button type="button" variant="outline" size="sm" onClick={onView}>
          <Eye className="w-3.5 h-3.5" />
          <span>عرض الملف</span>
        </Button>

        <Button type="button" variant="outline" size="sm" onClick={onShare}>
          <Share2 className="w-3.5 h-3.5" />
          <span>مشاركة</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDeleting}
          onClick={onDelete}
          className="text-rose-600 border-rose-200 hover:bg-rose-50 mr-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{isDeleting ? "جاري الحذف..." : "حذف"}</span>
        </Button>
      </div>
    </article>
  );
};
