import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "@/api/client";
import { listMemes, memeImageUrl } from "@/api/memes";
import type { Meme } from "@/api/memes";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 12;

const messageOf = (err: unknown) =>
  err instanceof ApiError ? err.message : "Something went wrong.";

export default function Gallery() {
  const [items, setItems] = useState<Meme[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    listMemes(null, PAGE_SIZE)
      .then((page) => {
        if (ignore) return;
        setItems(page.items);
        setNextCursor(page.nextCursor);
      })
      .catch((err) => {
        if (!ignore) setError(messageOf(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      const page = await listMemes(nextCursor, PAGE_SIZE);
      setItems((current) => [...current, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    if (items.length > 0) return loadMore();
    setError(null);
    setLoading(true);
    setAttempt((count) => count + 1);
  }

  if (items.length === 0) {
    if (loading) return <p>Loading…</p>;
    if (error) {
      return (
        <div className="grid max-w-sm gap-3">
          <p role="alert" className="text-destructive">
            {error}
          </p>
          <Button onClick={retry}>Retry</Button>
        </div>
      );
    }
    return (
      <div className="grid gap-2">
        <p>No memes yet.</p>
        <Link to="/editor" className="underline">
          Make the first one
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((meme) => (
          <li key={meme.id} className="grid gap-1">
            <Link
              to={`/meme/${meme.id}`}
              className="block overflow-hidden rounded-xl border bg-muted"
            >
              <img
                src={memeImageUrl(meme.id)}
                alt="Meme"
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform hover:scale-105"
              />
            </Link>
            <time
              dateTime={meme.createdAt}
              className="text-xs text-muted-foreground"
            >
              {new Date(meme.createdAt).toLocaleDateString()}
            </time>
          </li>
        ))}
      </ul>

      {error && (
        <div className="flex items-center gap-3">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={retry}>
            Retry
          </Button>
        </div>
      )}

      {nextCursor && (
        <Button variant="outline" disabled={loading} onClick={loadMore}>
          {loading ? "Loading…" : "Load more"}
        </Button>
      )}
    </div>
  );
}
