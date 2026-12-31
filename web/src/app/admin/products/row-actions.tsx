"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteProduct, setProductPublished } from "./actions";

const btn = "rounded px-2.5 py-1 text-xs font-medium disabled:opacity-50";

export function ProductRowActions({
  id,
  slug,
  name,
  published,
}: {
  id: number;
  slug: string;
  name: string;
  published: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/admin/products/${id}`}
        className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200`}
      >
        Edit
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            await setProductPublished(id, !published);
            router.refresh();
          })
        }
        className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200`}
      >
        {published ? "Hide" : "Publish"}
      </button>
      {published && (
        <a
          href={`/products/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200`}
        >
          View
        </a>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete “${name}” with its photos? This cannot be undone. To take it off the website for now, use Hide instead.`)) return;
          start(async () => {
            await deleteProduct(id);
            router.refresh();
          });
        }}
        className={`${btn} bg-red-50 text-red-600 hover:bg-red-100`}
      >
        Delete
      </button>
    </div>
  );
}
