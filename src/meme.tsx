import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import { Input } from "@/components/ui/input";

import { ApiError } from "@/api/client";
import { getMeme, memeImageUrl } from "@/api/memes";
import type { Meme as MemeData } from "@/api/memes";
import { Button, buttonVariants } from "@/components/ui/button";
import NotFound from "@/notFound";
import { downloadBlob } from "@/utils/download";
import { shareLinks } from "@/utils/shareLinks";

const SHARE_TEXT = "Check out this meme!";

export default function Meme() {
  const { id } = useParams();
  const [meme, setMeme] = useState<MemeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let ignore = false;
    getMeme(id)
      .then((data) => {
        if (!ignore) setMeme(data);
      })
      .catch((err) => {
        if (ignore) return;
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else
          setError(
            err instanceof ApiError ? err.message : "Something went wrong.",
          );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  function retry() {
    setError(null);
    setLoading(true);
    setAttempt((count) => count + 1);
  }

  async function download() {
    if (!meme) return;
    setActionError(null);
    try {
      const res = await fetch(memeImageUrl(meme.id));
      if (!res.ok) throw new Error("Download failed.");
      downloadBlob(await res.blob(), `meme-${meme.id}.webp`);
    } catch {
      setActionError("Download failed.");
    }
  }

  async function copyLink() {
    setActionError(null);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError("Could not copy the link.");
    }
  }

  async function nativeShare() {
    setActionError(null);
    try {
      await navigator.share({
        title: "Meme",
        text: SHARE_TEXT,
        url: window.location.href,
      });
    } catch (err) {
      if ((err as Error).name !== "AbortError")
        setActionError("Sharing failed.");
    }
  }

  if (notFound) return <NotFound />;
  if (loading) return <p>Loading…</p>;

  if (error || !meme) {
    return (
      <div className="grid max-w-sm gap-3">
        <p role="alert" className="text-destructive">
          {error ?? "Something went wrong."}
        </p>
        <Button onClick={retry}>Retry</Button>
      </div>
    );
  }

  const links = shareLinks(window.location.href, SHARE_TEXT);
  const linkClass = buttonVariants({ variant: "outline" });

  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      <div className="flex justify-center rounded-xl border bg-muted/40 p-2">
        <img
          src={memeImageUrl(meme.id)}
          width={meme.width}
          height={meme.height}
          alt="Meme"
          className="max-h-[70vh] w-auto max-w-full rounded-lg"
        />
      </div>

      <div className="flex gap-2">
        <Input
          readOnly
          value={window.location.href}
          onFocus={(e) => e.target.select()}
        />
        <Button onClick={copyLink}>{copied ? "Copied!" : "Copy"}</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={download}>Download</Button>
        {typeof navigator.share === "function" && (
          <Button variant="secondary" onClick={nativeShare}>
            Share
          </Button>
        )}
        <a
          href={links.x}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          X
        </a>
        <a
          href={links.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Facebook
        </a>
        <a
          href={links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          WhatsApp
        </a>
        <Link to="/editor" className={linkClass}>
          Make your own
        </Link>
      </div>

      {actionError && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}
    </div>
  );
}
