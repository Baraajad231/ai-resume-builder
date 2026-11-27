import {
  ChevronDown,
  FileText,
  House,
  Layers,
  UserRound,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import { Link, NavLink, useNavigate } from "react-router-dom";

import { Button } from "./../ui/Button";
import { useAuth } from "../../context/AuthContext";

export const Header = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.name || user?.email || "الطالب";
  const displayImage = user?.image || user?.avatar || "";

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
  };

  return (
    <header className="flex justify-between items-center px-6 py-4 border-b bg-white shadow-sm">
      {/* الشعار */}
      <Link
        to="/"
        className="flex gap-2 text-brand font-bold text-2xl items-center"
      >
        <div className="w-10 h-10 rounded-lg bg-brand/10 flex justify-center items-center">
          <FileText className="w-8 h-8 text-brand" />
        </div>

        <span>AI Resume Builder</span>
      </Link>

      {/* روابط التنقل */}
      <nav>
        <ul className="flex items-center gap-4 text-slate-600 font-medium">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl py-3 px-5 transition-colors hover:text-brand ${
                  isActive ? "bg-brand/10 text-brand" : ""
                }`
              }
            >
              <House className="w-5 h-5" />
              الرئيسية
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/my-resumes"
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl py-3 px-5 transition-colors hover:text-brand ${
                  isActive ? "bg-brand/10 text-brand" : ""
                }`
              }
            >
              <Layers className="w-5 h-5" />
              السير الذاتية الخاصة بي
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* حالة تسجيل الدخول */}
      <div>
        {isLoading ? (
          <div className="h-10 w-28 rounded-xl bg-slate-100 animate-pulse" />
        ) : isAuthenticated ? (
          <div className="relative flex items-center gap-2 font-medium text-slate-700 hover:text-primary group cursor-pointer py-2">
            <span>{displayName}</span>

            <div className="flex items-center justify-center rounded-full p-2 size-10 bg-amber-200 overflow-hidden">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt={displayName}
                  className="size-full rounded-full object-cover"
                />
              ) : (
                <UserRound className="size-6 text-slate-700" />
              )}
            </div>

            <ChevronDown className="w-5 h-5 transition-transform duration-200 group-hover:rotate-180" />

            {/* القائمة المنسدلة المحسنة بانميشن سلس */}
            <ul className="absolute top-12 left-0 mt-2 bg-white shadow-xl border border-slate-100 rounded-xl w-52 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50">
              <li>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-brand transition-colors"
                >
                  <User className="w-4 h-4" />
                  الملف الشخصي
                </Link>
              </li>

              <li>
                <Link
                  to="/settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-brand transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  الإعدادات
                </Link>
              </li>

              <div className="h-px bg-slate-100 my-1"></div>

              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center w-full gap-3 px-4 py-2.5 text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <Link to="/login">
            <Button variant="outline">تسجيل الدخول</Button>
          </Link>
        )}
      </div>
    </header>
  );
};
