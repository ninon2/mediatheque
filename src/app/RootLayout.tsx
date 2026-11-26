import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { cn } from "@/shared/lib/utils";
import { Spinner } from "@/shared/ui/Spinner";

const navLink = ({ isActive }: { isActive: boolean }) =>
  cn("underline-offset-4 hover:underline", isActive && "font-semibold underline");

export default function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <>
      {navigation.state === "loading" && <div className="h-0.5 bg-primary" />}
      <header className="flex flex-wrap items-center gap-6 border-b px-6 py-3">
        <Link to="/" className="text-lg font-bold">
          Médiathèque
        </Link>
        <nav className="flex flex-1 items-center gap-4">
          <NavLink to="/catalogue" className={navLink}>
            Catalogue
          </NavLink>
          {user && (
            <NavLink to="/emprunts" className={navLink}>
              Mes emprunts <LoanCount userId={user.id} />
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={navLink}>
              Administration
            </NavLink>
          )}
        </nav>
        <ThemeToggle />
        <UserMenu />
      </header>
      <main className="mx-auto max-w-6xl p-6">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
