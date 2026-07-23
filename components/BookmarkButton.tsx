"use client";

import { useState, useTransition } from "react";
import { toggleBookmarkAction } from "@/lib/actions";

export default function BookmarkButton({
  lessonSlug,
  initialBookmarked,
}: {
  lessonSlug: string;
  initialBookmarked: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const prev = bookmarked;
    setBookmarked(!prev);
    startTransition(async () => {
      const res = await toggleBookmarkAction(lessonSlug);
      if (!res.ok) setBookmarked(prev);
      else setBookmarked(res.bookmarked);
    });
  }

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={toggle}
      disabled={pending}
      title={bookmarked ? "Remover dos favoritos" : "Favoritar aula"}
      aria-pressed={bookmarked}
    >
      {bookmarked ? "★ Favorito" : "☆ Favoritar"}
    </button>
  );
}
