import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

const extractErrorMessage = (err, fallback) => {
  const fieldErrors = err?.response?.data?.errors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const firstKey = Object.keys(fieldErrors)[0];
    const firstMsg = fieldErrors[firstKey]?.[0];
    if (firstMsg) return firstMsg;
  }
  return err?.response?.data?.message || err?.message || fallback;
};

export const ProfilePage = () => {
  const { user, isLoading, updateProfile, changePassword } = useAuth();

  // حالة تحديث البيانات الشخصية
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);

  // حالة تغيير كلمة المرور
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(user.name ?? "");
      setEmail(user.email ?? "");
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage(null);
    setProfileError(null);
    setProfileSaving(true);

    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });
      setProfileMessage("تم تحديث بيانات الملف الشخصي بنجاح.");
    } catch (err) {
      setProfileError(
        extractErrorMessage(err, "تعذر تحديث بيانات الملف الشخصي."),
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (password !== passwordConfirmation) {
      setPasswordError("تأكيد كلمة المرور غير متطابق مع كلمة المرور الجديدة.");
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await changePassword({
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      });

      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
      setPasswordMessage(
        res?.message || "تم تغيير كلمة المرور وتحديث الجلسة بنجاح.",
      );
    } catch (err) {
      setPasswordError(
        extractErrorMessage(err, "تعذر تغيير كلمة المرور، تحقق من الحالية."),
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <div className="h-48 rounded-xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">الملف الشخصي</h1>
        <p className="text-sm text-slate-500 mt-1">
          إدارة معلومات حسابك وتحديث كلمة المرور الحالية.
        </p>
      </div>

      {/* قسم بيانات الحساب */}
      <section className="rounded-xl bg-surface p-6 shadow-sm border border-brand-border">
        <h2 className="text-lg font-semibold mb-4">المعلومات الأساسية</h2>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <label className="flex flex-col gap-2 text-sm font-medium">
            الاسم الكامل
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            البريد الإلكتروني
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black"
            />
          </label>

          {profileError && (
            <p className="text-sm text-rose-600">{profileError}</p>
          )}
          {profileMessage && (
            <p className="text-sm text-emerald-600">{profileMessage}</p>
          )}

          <Button type="submit" disabled={profileSaving}>
            {profileSaving ? "جاري الحفظ..." : "حفظ التغييرات"}
          </Button>
        </form>
      </section>

      {/* قسم تغيير كلمة المرور */}
      <section className="rounded-xl bg-surface p-6 shadow-sm border border-brand-border">
        <h2 className="text-lg font-semibold mb-4">تغيير كلمة المرور</h2>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <label className="flex flex-col gap-2 text-sm font-medium">
            كلمة المرور الحالية
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            كلمة المرور الجديدة
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            تأكيد كلمة المرور الجديدة
            <input
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              autoComplete="new-password"
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black"
            />
          </label>

          {passwordError && (
            <p className="text-sm text-rose-600">{passwordError}</p>
          )}
          {passwordMessage && (
            <p className="text-sm text-emerald-600">{passwordMessage}</p>
          )}

          <Button type="submit" disabled={passwordSaving}>
            {passwordSaving ? "جاري التحديث..." : "تحديث كلمة المرور"}
          </Button>
        </form>
      </section>
    </div>
  );
};
