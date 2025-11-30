import { useEffect, useState } from "react";

export default function DebugStorage() {
  const [snapshot, setSnapshot] = useState({});

  const refresh = () => {
    setSnapshot({
      conferences: JSON.parse(localStorage.getItem("academic_conferences") || "[]"),
      submissions: JSON.parse(localStorage.getItem("academic_submissions") || "[]"),
      reviews: JSON.parse(localStorage.getItem("academic_reviews") || "[]"),
      user: localStorage.getItem("academic_current_user") || null,
      bytesUsed: new Blob(Object.values(localStorage)).size,
    });
  };

  useEffect(() => {
    refresh();
  }, []);

  const mb = (snapshot.bytesUsed || 0) / (1024 * 1024);

  return (
    <div className="mb-4 rounded-lg border p-3 text-sm">
      <div className="flex items-center justify-between">
        <strong>LocalStorage Debug</strong>
        <button className="underline" onClick={refresh}>Refresh</button>
      </div>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        <div>Conferences: {snapshot.conferences?.length ?? 0}</div>
        <div>Submissions: {snapshot.submissions?.length ?? 0}</div>
        <div>User: {snapshot.user || "(none)"}</div>
      </div>
      <div className="mt-1 opacity-70">
        Approx used: {mb.toFixed(3)} MB
      </div>
    </div>
  );
}
