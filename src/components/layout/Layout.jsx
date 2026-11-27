import { Outlet } from "react-router";
import { Header } from "./Header";
export const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen gap-10">
      <Header />
      <main className="px-10">
        <Outlet />
      </main>
    </div>
  );
};
