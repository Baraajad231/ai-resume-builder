import { Button } from "./ui/Button";

export const ResetPasswordForm = ({
  email,
  token,
  password,
  passwordConfirmation,
  onEmailChange,
  onTokenChange,
  onPasswordChange,
  onPasswordConfirmationChange,
  onSubmit,
  onResendCode,
  onBackToLogin,
  error,
  isSubmitting = false,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="max-w-100 w-full rounded-lg bg-surface p-8 shadow-md space-y-4"
    >
      <div>
        <h1 className="text-xl font-bold">تعيين كلمة مرور جديدة</h1>
        <p className="text-sm text-black/60 mt-1">
          أدخل الرمز الذي وصلك عبر البريد الإلكتروني مع كلمة المرور الجديدة.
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
          className="p-3 rounded-lg border border-brand-border focus:border-black font-normal"
        />
      </label>

      <label className="flex flex-col gap-2 font-semibold text-sm">
        رمز الاستعادة (Token)
        <input
          type="text"
          value={token}
          onChange={(e) => onTokenChange(e.target.value)}
          required
          placeholder="الصق الرمز المرسل إلى بريدك"
          className="p-3 rounded-lg border border-brand-border focus:border-black font-normal"
        />
      </label>

      <label className="flex flex-col gap-2 font-semibold text-sm">
        كلمة المرور الجديدة
        <input
          type="password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          autoComplete="new-password"
          required
          placeholder="ادخل كلمة المرور الجديدة"
          className="p-3 rounded-lg border border-brand-border focus:border-black font-normal"
        />
      </label>

      <label className="flex flex-col gap-2 font-semibold text-sm">
        تأكيد كلمة المرور الجديدة
        <input
          type="password"
          value={passwordConfirmation}
          onChange={(e) => onPasswordConfirmationChange(e.target.value)}
          autoComplete="new-password"
          required
          placeholder="أعد إدخال كلمة المرور الجديدة"
          className="p-3 rounded-lg border border-brand-border focus:border-black font-normal"
        />
      </label>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <Button size="lg" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "جاري التعيين..." : "تعيين كلمة المرور"}
      </Button>

      <div className="flex items-center justify-between text-sm pt-1">
        <button
          type="button"
          onClick={onResendCode}
          className="text-black/60 hover:text-black cursor-pointer"
        >
          إعادة إرسال الرمز
        </button>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-black font-semibold cursor-pointer"
        >
          تسجيل الدخول
        </button>
      </div>
    </form>
  );
};
