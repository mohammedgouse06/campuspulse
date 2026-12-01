import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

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
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-bold text-blue-700 mb-4">My complaints</h2>
      {complaints.length === 0 && (
        <p className="text-gray-500">No complaints yet.</p>
      )}
      <ul className="flex flex-col gap-3">
        {complaints.map((c) => (
          <li key={c.id} className="border rounded-lg p-4">
            <p className="font-semibold">{c.title}</p>
            <p className="text-sm text-gray-600">
              {c.location} · {c.category}
            </p>
            <p className="text-sm mt-1">{c.description}</p>
            <span className="inline-block mt-2 text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-800">
              {c.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ComplaintList;