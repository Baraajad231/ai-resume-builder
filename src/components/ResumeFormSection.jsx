import { useState } from "react";
import {
  Briefcase,
  // Github,
  // Linkedin,
  Mail,
  MapPin,
  Phone,
  Plus,
  User,
  X,
} from "lucide-react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export const ResumeFormSection = ({
  fullName,
  email,
  phone,
  jobTitle,
  location,
  linkedinUrl,
  githubUrl,
  professionalSummary,
  skills,
  onFullNameChange,
  onEmailChange,
  onPhoneChange,
  onJobTitleChange,
  onLocationChange,
  onLinkedinUrlChange,
  onGithubUrlChange,
  onProfessionalSummaryChange,
  onAddSkill,
  onRemoveSkill,
}) => {
  const [newSkill, setNewSkill] = useState("");

  const submitSkill = (e) => {
    e?.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    onAddSkill?.(trimmed);
    setNewSkill("");
  };

  return (
    <div className="flex flex-col gap-5 p-6 bg-surface border border-border-subtle rounded-2xl shadow-sm">
      <div className="flex flex-col gap-1.5 text-right">
        <h3 className="flex items-center gap-2 text-lg font-bold text-text-main">
          <User className="w-5 h-5 text-brand" />
          <span>3. بيانات السيرة (profile_draft)</span>
        </h3>
        <p className="text-sm text-text-muted">
          تُعبّأ بعد التحليل ويمكنك مراجعتها وتعديلها في الجلسة الحالية.
        </p>
      </div>

      <div className="flex flex-col gap-3.5">
        <Input
          label="الاسم الكامل"
          icon={User}
          value={fullName ?? ""}
          onChange={(e) => onFullNameChange?.(e.target.value)}
        />

        <Input
          label="المسمى الوظيفي"
          icon={Briefcase}
          value={jobTitle ?? ""}
          onChange={(e) => onJobTitleChange?.(e.target.value)}
        />

        <Input
          label="البريد الإلكتروني"
          type="email"
          icon={Mail}
          value={email ?? ""}
          onChange={(e) => onEmailChange?.(e.target.value)}
        />

        <Input
          label="رقم الهاتف"
          type="tel"
          icon={Phone}
          dir="ltr"
          className="text-right"
          value={phone ?? ""}
          onChange={(e) => onPhoneChange?.(e.target.value)}
        />

        <Input
          label="الموقع"
          icon={MapPin}
          value={location ?? ""}
          onChange={(e) => onLocationChange?.(e.target.value)}
        />

        <Input
          label="رابط LinkedIn"
          type="url"
          // icon={Linkedin}
          dir="ltr"
          className="text-right"
          value={linkedinUrl ?? ""}
          onChange={(e) => onLinkedinUrlChange?.(e.target.value)}
        />

        <Input
          label="رابط GitHub"
          type="url"
          // icon={Github}
          dir="ltr"
          className="text-right"
          value={githubUrl ?? ""}
          onChange={(e) => onGithubUrlChange?.(e.target.value)}
        />

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text-main text-right">
          <span>الملخص المهني</span>
          <textarea
            rows={3}
            value={professionalSummary ?? ""}
            onChange={(e) => onProfessionalSummaryChange?.(e.target.value)}
            placeholder="ملخص مختصر عن خبراتك ومهاراتك..."
            className="w-full p-3 text-sm rounded-xl border border-border-subtle bg-canvas focus:outline-none focus:border-brand leading-relaxed"
          />
        </label>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-text-main">
            <span>المهارات</span>
          </label>

          <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-border-subtle bg-canvas min-h-12">
            {(skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-soft text-brand border border-brand-border"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => onRemoveSkill?.(skill)}
                  aria-label={`حذف مهارة ${skill}`}
                  className="hover:text-brand-hover cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitSkill(e);
              }}
              placeholder="أضف مهارة جديدة..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-border-subtle bg-canvas focus:outline-none focus:border-brand"
            />
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={submitSkill}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
