import { Link, NavLink, Outlet } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSessionStore } from "@/store/sessionStore";

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "font-semibold text-foreground"
    : "text-muted-foreground hover:text-foreground";

export default function AppLayout() {
  const session = useSessionStore((state) => state.session);
  const clearSession = useSessionStore((state) => state.clearSession);

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <nav className="flex items-center gap-6">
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
            <span className="text-sm text-muted-foreground">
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
      </header>

      <Outlet />
    </div>
  );
}
