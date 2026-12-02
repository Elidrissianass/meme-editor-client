import { Link, NavLink, Outlet } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSessionStore } from "@/store/sessionStore";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg border px-3 py-1 text-sm transition-colors ${
    isActive
      ? "border-primary bg-primary text-primary-foreground"
      : "hover:bg-muted"
  }`;

export default function AppLayout() {
  const session = useSessionStore((state) => state.session);
  const clearSession = useSessionStore((state) => state.clearSession);

  return (
    <div className="min-h-screen bg-primary-">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link to="/editor" className="font-bold">
              Meme Generator
            </Link>
            <NavLink to="/editor" className={navClass}>
              Editor
            </NavLink>
            <NavLink to="/gallery" className={navClass}>
              Gallery
            </NavLink>
          </nav>

          {session ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {session.user.email}
              </span>
              <Button variant="outline" size="sm" onClick={clearSession}>
                Log out
              </Button>
            </div>
          ) : (
            <Link
              to="/login"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Log in
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4">
        <Outlet />
      </main>
    </div>
  );
}
