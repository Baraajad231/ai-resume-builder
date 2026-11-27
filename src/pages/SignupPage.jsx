import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { SignupForm } from "../components/SignupForm";
import { useAuth } from "../context/AuthContext";

const extractSignupError = (err) => {
  const fieldErrors = err?.response?.data?.errors;

  if (fieldErrors && typeof fieldErrors === "object") {
    const firstFieldKey = Object.keys(fieldErrors)[0];
    const firstMessage = fieldErrors[firstFieldKey]?.[0];
    if (firstMessage) return firstMessage;
  }

  return (
    err?.response?.data?.message ||
    err?.message ||
    "تعذر إنشاء الحساب، تحقق من البيانات المدخلة."
  );
};

export const SignupPage = () => {
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async ({
    name,
    username,
    email,
    password,
    password_confirmation,
    passwordConfirmation,
  }) => {
    setError(null);
    setIsSubmitting(true);

    try {
      const resolvedPassword = password;
      const resolvedConfirmation =
        password_confirmation ?? passwordConfirmation ?? resolvedPassword;

      const result = await register({
        name: name ?? username,
        email,
        password: resolvedPassword,
        password_confirmation: resolvedConfirmation,
      });

      navigate("/");
      return result;
    } catch (err) {
      setError(extractSignupError(err));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-10">
      <SignupForm
        onSubmit={onSubmit}
        error={error}
        isSubmitting={isSubmitting}
      />
      <p className="text-sm text-black/50">
        هل تمتلك حسابا؟{" "}
        <Link to="/login" className="text-black font-semibold">
          تسجيل الدخول
        </Link>
      </p>
    </div>
  );
};
