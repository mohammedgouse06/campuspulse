import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

const statuses = ["pending", "in progress", "resolved"];
const priorities = ["low", "medium", "high"];

const statusStyles = {
  pending: "bg-yellow-400/20 text-yellow-300 border-yellow-400/40",
  "in progress": "bg-blue-400/20 text-blue-300 border-blue-400/40",
  resolved: "bg-green-400/20 text-green-300 border-green-400/40",
};

const priorityStyles = {
  low: "text-zinc-400",
  medium: "text-orange-300",
  high: "text-red-400 font-semibold",
};

function Admin() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "complaints"), (snapshot) => {
      setComplaints(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  const changeField = (id, field, value) => {
    updateDoc(doc(db, "complaints", id), { [field]: value });
  };

  const countFor = (status) =>
    complaints.filter((c) => c.status === status).length;

  // Sort: pending first, then in progress, then resolved.
  // Inside each group, newest complaints come first.
  const sortedComplaints = [...complaints].sort((a, b) => {
    const orderDiff = statuses.indexOf(a.status) - statuses.indexOf(b.status);
    if (orderDiff !== 0) return orderDiff;
    const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });

  return (
    <div className="bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-800 p-6">
      <h2 className="text-xl font-bold text-white mb-5">
        Admin: all complaints ({complaints.length})
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-zinc-800 rounded-xl p-4 text-center border border-zinc-700">
          <p className="text-3xl font-bold">{complaints.length}</p>
          <p className="text-xs uppercase tracking-wide text-zinc-400 mt-1">Total</p>
        </div>
        <div className="bg-yellow-400/10 rounded-xl p-4 text-center border border-yellow-400/30">
          <p className="text-3xl font-bold text-yellow-300">{countFor("pending")}</p>
          <p className="text-xs uppercase tracking-wide text-yellow-200/70 mt-1">Pending</p>
        </div>
        <div className="bg-blue-400/10 rounded-xl p-4 text-center border border-blue-400/30">
          <p className="text-3xl font-bold text-blue-300">{countFor("in progress")}</p>
          <p className="text-xs uppercase tracking-wide text-blue-200/70 mt-1">In progress</p>
        </div>
        <div className="bg-green-400/10 rounded-xl p-4 text-center border border-green-400/30">
          <p className="text-3xl font-bold text-green-300">{countFor("resolved")}</p>
          <p className="text-xs uppercase tracking-wide text-green-200/70 mt-1">Resolved</p>
        </div>
      </div>

      {complaints.length === 0 && (
        <p className="text-zinc-500">No complaints yet.</p>
      )}

      <ul className="flex flex-col gap-3">
        {sortedComplaints.map((c) => (
          <li
            key={c.id}
            className="bg-zinc-800/60 hover:bg-zinc-800 transition rounded-xl p-4 border border-zinc-700"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-white">{c.title}</p>
              <span
                className={`text-xs px-2.5 py-1 rounded-full border capitalize whitespace-nowrap ${
                  statusStyles[c.status] || ""
                }`}
              >
                {c.status}
              </span>
            </div>

            <p className="text-sm text-zinc-400 mt-1">
              {c.location} · {c.category} · {c.reporterEmail}
            </p>
            <p className="text-sm text-zinc-200 mt-2">{c.description}</p>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <select
                value={c.status}
                onChange={(e) => changeField(c.id, "status", e.target.value)}
                className="bg-zinc-900 border border-zinc-600 rounded-lg px-3 py-1.5 text-sm"
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              <select
                value={c.priority}
                onChange={(e) => changeField(c.id, "priority", e.target.value)}
                className={`bg-zinc-900 border border-zinc-600 rounded-lg px-3 py-1.5 text-sm capitalize ${
                  priorityStyles[c.priority] || ""
                }`}
              >
                {priorities.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Admin;