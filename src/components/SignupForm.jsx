import { Button } from "./ui/Button";

export const SignupForm = ({ onSubmit, error }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = formData.get("username");
    const password = formData.get("password");

    onSubmit?.({
      username,
      email: username,
      name: username?.split("@")[0] || "Student",
      password,
      password_confirmation: password,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-100 w-full rounded-lg bg-surface p-10 shadow-md"
    >
      <div className="flex flex-col gap-10 mb-10">
        <label className="flex flex-col gap-3 font-black/50 font-semibold">
          البريد الالكتروني
          <input
            type="text"
            name="username"
            autoComplete="username"
            placeholder="ادخل البريد الالكتروني"
            className="p-4 rounded-lg border border-brand-border focus:border-black  font-normal"
          />
        </label>
        <label className="flex flex-col gap-3 font-black/50  font-semibold">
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

      <Button size="lg">انشاء حساب</Button>

      {error && <span>{error}</span>}
    </form>
  );
};
