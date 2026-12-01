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

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-bold text-blue-700 mb-4">
        Admin: all complaints ({complaints.length})
      </h2>
      {complaints.length === 0 && (
        <p className="text-gray-500">No complaints yet.</p>
      )}
      <ul className="flex flex-col gap-3">
        {complaints.map((c) => (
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