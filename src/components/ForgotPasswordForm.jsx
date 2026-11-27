import { Button } from "./ui/Button";

export const ForgotPasswordForm = ({
  email,
  onEmailChange,
  onSubmit,
  onBackToLogin,
  onGoToReset,
  error,
  isSubmitting = false,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="max-w-100 w-full rounded-lg bg-surface p-8 shadow-md space-y-5"
    >
      <div>
        <h1 className="text-xl font-bold">استعادة كلمة المرور</h1>
        <p className="text-sm text-black/60 mt-1">
          أدخل بريدك الإلكتروني لإرسال رمز إعادة التعيين.
        </p>
      </div>

      <label className="flex flex-col gap-2 font-semibold text-sm">
        البريد الإلكتروني
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          autoComplete="email"
          required
          placeholder="ادخل البريد الالكتروني"
          className="p-3.5 rounded-lg border border-brand-border focus:border-black font-normal"
        />
      </label>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <Button size="lg" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "جاري الإرسال..." : "إرسال رمز الاستعادة"}
      </Button>

      <div className="flex items-center justify-between text-sm pt-1">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-black/60 hover:text-black cursor-pointer"
        >
          العودة لتسجيل الدخول
        </button>
        <button
          type="button"
          onClick={onGoToReset}
          className="text-black font-semibold cursor-pointer"
        >
          لديّ الرمز بالفعل
        </button>
      </div>
    </form>
  );
};
