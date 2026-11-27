import { CheckCircle2, Lightbulb, Plus, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";

const extractImprovementsList = (recommendations) => {
  if (!recommendations) return [];
  if (Array.isArray(recommendations?.improvements)) {
    return recommendations.improvements;
  }
  if (Array.isArray(recommendations)) {
    return recommendations;
  }
  return [];
};

const extractRecommendedSkillsList = (recommendations) => {
  if (!recommendations) return [];
  const raw =
    recommendations?.recommended_skills || recommendations?.skills || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) =>
      typeof item === "string"
        ? item.trim()
        : (item?.name || item?.title || item?.skill || "").toString().trim(),
    )
    .filter(Boolean);
};

export const AiSuggestionsSection = ({
  targetRole = "",
  onTargetRoleChange,
  hasUploadedResume = false,
  isAnalyzed = false,
  isAnalyzing = false,
  isLoadingRecommendations = false,
  onAnalyze,
  onRequestRecommendations,
  recommendations = null,
  onApplyRecommendation,
}) => {
  const improvements = extractImprovementsList(recommendations);
  const recommendedSkills = extractRecommendedSkillsList(recommendations);

  return (
    <section className="rounded-2xl bg-surface border border-border-subtle p-6 shadow-sm space-y-5 text-right">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-brand-soft text-brand flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </span>
          <h2 className="text-lg font-bold text-text-main">
            2. التحليل والتوصيات (AI)
          </h2>
        </div>

        {isAnalyzed && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>تم التحليل</span>
          </span>
        )}
      </div>

      <p className="text-xs text-text-muted leading-relaxed">
        ارفع ملف السيرة الذاتية ثم اضغط على &quot;تحليل الـ CV&quot; لاستخراج
        البيانات وتوليد التوصيات والمهارات المقترحة تلقائياً.
      </p>

      <Button
        type="button"
        variant="primary"
        size="md"
        className="w-full"
        disabled={!hasUploadedResume || isAnalyzing}
        onClick={onAnalyze}
      >
        <Sparkles className="w-4 h-4" />
        <span>{isAnalyzing ? "جاري التحليل..." : "تحليل الـ CV"}</span>
      </Button>

      <div className="pt-3 border-t border-border-subtle space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="target-role"
            className="block text-xs font-semibold text-text-main"
          >
            الدور الوظيفي المستهدف (اختياري)
          </label>
          <input
            id="target-role"
            type="text"
            placeholder="مثال: Frontend Engineer (React)"
            value={targetRole}
            onChange={(e) => onTargetRoleChange?.(e.target.value)}
            className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-text-main focus:outline-none focus:border-brand"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          className="w-full"
          disabled={!hasUploadedResume || isLoadingRecommendations}
          onClick={onRequestRecommendations}
        >
          <Lightbulb className="w-4 h-4" />
          <span>
            {isLoadingRecommendations
              ? "جاري توليد التوصيات..."
              : "توليد التوصيات"}
          </span>
        </Button>
      </div>

      {improvements.length > 0 && (
        <div className="pt-3 border-t border-border-subtle space-y-2.5">
          <h3 className="text-sm font-bold text-text-main">
            تحسينات مقترحة للسيرة
          </h3>
          <div className="space-y-2.5">
            {improvements.map((item, idx) => {
              const section = item?.section || "summary";
              const title = item?.title || "تحسين مقترح";
              const text =
                item?.suggestion || item?.text || item?.description || "";
              return (
                <div
                  key={`${title}-${idx}`}
                  className="rounded-xl border border-border-subtle bg-canvas p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-text-main">
                      {title}
                    </span>
                    {text && onApplyRecommendation && (
                      <button
                        type="button"
                        onClick={() => onApplyRecommendation(section, text)}
                        className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                      >
                        تطبيق
                      </button>
                    )}
                  </div>
                  {text && (
                    <p className="text-xs text-text-muted leading-relaxed whitespace-pre-line">
                      {text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {recommendedSkills.length > 0 && (
        <div className="pt-3 border-t border-border-subtle space-y-2.5">
          <h3 className="text-sm font-bold text-text-main">
            مهارات مقترحة للإضافة
          </h3>
          <div className="flex flex-wrap gap-2">
            {recommendedSkills.map((skill, idx) => (
              <button
                key={`${skill}-${idx}`}
                type="button"
                onClick={() => onApplyRecommendation?.("skills", skill)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-brand-soft text-brand border border-brand-border hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{skill}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
