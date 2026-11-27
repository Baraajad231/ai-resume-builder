export const Input = ({
  label,
  icon: Icon,
  required = false,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {/* التسمية العلوية (Label) */}
      {label && (
        <label className="text-sm font-semibold text-text-main flex items-center gap-1">
          <span>{label}</span>
          {required && (
            <span className="text-red-500 text-base leading-none">*</span>
          )}
        </label>
      )}

      {/* حاوية الحقل والأيقونة */}
      <div className="relative group">
        {Icon && (
          <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-text-muted group-focus-within:text-brand transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        )}

        <input
          required={required}
          className={`
            w-full rounded-xl border border-border-subtle bg-canvas
            py-2.5 text-sm text-text-main placeholder:text-slate-400
            outline-none transition-all duration-200
            focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15
            disabled:opacity-50 disabled:cursor-not-allowed
            ${Icon ? "pr-10 pl-3.5" : "px-3.5"}
            ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}
          `}
          {...props}
        />
      </div>

      {/* رسالة الخطأ الاختيارية */}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};
