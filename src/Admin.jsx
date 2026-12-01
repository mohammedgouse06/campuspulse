import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

const statuses = ["pending", "in progress", "resolved"];
const priorities = ["low", "medium", "high"];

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
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-bold text-blue-700 mb-4">
        Admin: all complaints ({complaints.length})
      </h2>

      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-100 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold">{complaints.length}</p>
          <p className="text-sm text-gray-600">Total</p>
        </div>
        <div className="bg-yellow-100 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold">{countFor("pending")}</p>
          <p className="text-sm text-gray-600">Pending</p>
        </div>
        <div className="bg-blue-100 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold">{countFor("in progress")}</p>
          <p className="text-sm text-gray-600">In progress</p>
        </div>
        <div className="bg-green-100 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold">{countFor("resolved")}</p>
          <p className="text-sm text-gray-600">Resolved</p>
        </div>
      </div>

      {complaints.length === 0 && (
        <p className="text-gray-500">No complaints yet.</p>
      )}
      <ul className="flex flex-col gap-3">
        {sortedComplaints.map((c) => (
          <li key={c.id} className="border rounded-lg p-4">
            <p className="font-semibold">{c.title}</p>
            <p className="text-sm text-gray-600">
              {c.location} · {c.category} · {c.reporterEmail}
            </p>
            <p className="text-sm mt-1">{c.description}</p>
            <div className="flex gap-3 mt-3">
              <select
                value={c.status}
                onChange={(e) => changeField(c.id, "status", e.target.value)}
                className="border rounded-lg px-3 py-1"
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                value={c.priority}
                onChange={(e) => changeField(c.id, "priority", e.target.value)}
                className="border rounded-lg px-3 py-1"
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