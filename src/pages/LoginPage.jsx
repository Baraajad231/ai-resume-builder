import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { LoginForm } from "../components/LoginForm";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";
import { ResetPasswordForm } from "../components/ResetPasswordForm";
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

export const LoginPage = () => {
  const { login, forgotPassword, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "forgot" | "reset"
  const [error, setError] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");

  const switchMode = (nextMode) => {
    setError(null);
    setInfoMessage(null);
    setMode(nextMode);
  };

  const handleLoginSubmit = async ({ email, username, password }) => {
    setError(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      const result = await login({ email: email ?? username, password });
      navigate("/");
      return result;
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر تسجيل الدخول، تحقق من بياناتك."));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      const res = await forgotPassword(resetEmail.trim());
      setInfoMessage(
        res?.message ||
          "إذا كان البريد الإلكتروني مسجلاً لدينا، فقد تم إرسال رمز إعادة تعيين كلمة المرور.",
      );
      setMode("reset");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر إرسال طلب استعادة كلمة المرور."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (newPassword !== newPasswordConfirmation) {
      setError("تأكيد كلمة المرور غير متطابق مع كلمة المرور الجديدة.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await resetPassword({
        email: resetEmail.trim(),
        token: resetToken.trim(),
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      });

      setResetToken("");
      setNewPassword("");
      setNewPasswordConfirmation("");
      setMode("login");
      setInfoMessage(
        res?.message ||
          "تمت إعادة تعيين كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.",
      );
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          "تعذر إعادة تعيين كلمة المرور، تحقق من الرمز وصلاحيته.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-4">
      {infoMessage && (
        <div className="max-w-100 w-full rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {infoMessage}
        </div>
      )}

      {mode === "login" && (
        <>
          <LoginForm
            onSubmit={handleLoginSubmit}
            error={error}
            isSubmitting={isSubmitting}
          />
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className="text-sm text-slate-600 hover:text-black underline underline-offset-4 cursor-pointer"
          >
            هل نسيت كلمة المرور؟
          </button>
          <p className="text-sm text-black/50">
            هل تريد انشاء حساب؟{" "}
            <Link to="/signup" className="text-black font-semibold">
              انشاء حساب
            </Link>
          </p>
        </>
      )}

      {mode === "forgot" && (
        <ForgotPasswordForm
          email={resetEmail}
          onEmailChange={setResetEmail}
          onSubmit={handleForgotSubmit}
          onBackToLogin={() => switchMode("login")}
          onGoToReset={() => switchMode("reset")}
          error={error}
          isSubmitting={isSubmitting}
        />
      )}

      {mode === "reset" && (
        <ResetPasswordForm
          email={resetEmail}
          token={resetToken}
          password={newPassword}
          passwordConfirmation={newPasswordConfirmation}
          onEmailChange={setResetEmail}
          onTokenChange={setResetToken}
          onPasswordChange={setNewPassword}
          onPasswordConfirmationChange={setNewPasswordConfirmation}
          onSubmit={handleResetSubmit}
          onResendCode={() => switchMode("forgot")}
          onBackToLogin={() => switchMode("login")}
          error={error}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};
