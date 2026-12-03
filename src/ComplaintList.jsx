import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

const statusStyles = {
  pending: "bg-amber-400/15 text-amber-300 border-amber-400/40",
  "in progress": "bg-neon/15 text-neon border-neon/40",
  resolved: "bg-green-400/15 text-green-300 border-green-400/40",
};

function ComplaintList({ user }) {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "complaints"),
      where("reporterId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComplaints(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, [user.uid]);

  return (
    <div className="bg-panel rounded-2xl shadow-2xl border border-neon/20 p-6">
      <h2 className="text-xl font-bold text-ink mb-4">My complaints</h2>

      {complaints.length === 0 && (
        <p className="text-muted">No complaints yet.</p>
      )}

      <ul className="flex flex-col gap-3">
        {complaints.map((c) => (
          <li
            key={c.id}
            className="bg-base/60 border border-muted/20 rounded-xl p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-ink">{c.title}</p>
              <span
                className={`text-xs px-2.5 py-1 rounded-full border capitalize whitespace-nowrap ${
                  statusStyles[c.status] || ""
                }`}
              >
                {c.status}
              </span>
            </div>
            <p className="text-sm text-muted mt-1">
              {c.location} · {c.category}
            </p>
            <p className="text-sm text-ink mt-2">{c.description}</p>
            {c.imageData && (
              <img
                src={c.imageData}
                alt="Complaint photo"
                className="rounded-lg mt-3 max-h-48 object-cover border border-muted/30"
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ComplaintList;