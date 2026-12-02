import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid justify-items-center gap-4 py-24 text-center">
      <h1 className="text-4xl font-bold">404 - Page Not Found</h1>
      <Link to="/editor" className={buttonVariants({ variant: "outline" })}>
        Go to the editor
      </Link>
    </div>
  );
}
