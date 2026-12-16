"use client";

export default function LoadMore({ cursor, onClick, loading }: { cursor: string | null; onClick: () => void; loading: boolean }) {
  if (!cursor) return null;
  return (
    <div className="flex justify-center py-4">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {loading ? "Loading..." : "Load more"}
      </button>
    </div>
  );
}
