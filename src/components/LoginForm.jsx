import { Button } from "./ui/Button";

export const LoginForm = ({ onSubmit, error }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit?.({
      username: formData.get("username"),
      password: formData.get("password"),
    });
    console.log(formData);
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-100 w-full rounded-lg bg-surface p-10 shadow-md"
    >
      <div className="flex flex-col gap-10 mb-10">
        <label className="flex flex-col gap-3 font-black/50 font-semibold">
          البريد الالكتروني / اسم المستخدم
          <input
            type="text"
            name="username"
            autoComplete="username"
            placeholder="ادخل البريد الالكتروني / اسم المستخدم"
            className="p-4 rounded-lg border border-brand-border focus:border-black font-normal"
          />
        </label>
        <label className="flex flex-col gap-3 font-black/50 font-semibold">
          كلمة المرور
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="ادخل كلمة المرور"
            className="p-4 rounded-lg border border-brand-border focus:border-black font-normal"
          />
        </label>
      </div>

      <Button size="lg">تسجيل الدخول</Button>

      {error && <span>{error}</span>}
    </form>
  );
};
