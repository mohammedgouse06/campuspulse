import { useEffect, useState } from "react";
import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "./firebase";

const categories = ["Electrical", "Plumbing", "Cleanliness", "Furniture", "Internet", "Other"];
const locations = [
  "Main Building (EEE Block)",
  "New Auditorium Building",
  "Platinum Jubilee Bhavan",
  "Mechanical Engineering Block",
  "Civil Engineering Block",
  "Central Library",
  "CSE, E&I, MCA Block",
  "Basic Science Block (PLH)",
];
const DUPLICATE_DAYS = 7;

function ComplaintForm({ user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState(locations[0]);
  const [duplicateCount, setDuplicateCount] = useState(0);

  // If the student changes location or category, check again on submit
  useEffect(() => {
    setDuplicateCount(0);
  }, [location, category]);

  const countRecentDuplicates = async () => {
    const since = Date.now() - DUPLICATE_DAYS * 24 * 60 * 60 * 1000;
    const q = query(
      collection(db, "public_issues"),
      where("location", "==", location),
      where("category", "==", category)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.filter((d) => {
      const time = d.data().createdAt;
      return time && time.toMillis() >= since;
    }).length;
  };

  const saveComplaint = async () => {
    await addDoc(collection(db, "complaints"), {
      title,
      description,
      category,
      location,
      status: "pending",
      priority: "medium",
      reporterId: user.uid,
      reporterEmail: user.email,
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, "public_issues"), {
      location,
      category,
      createdAt: serverTimestamp(),
    });
    setTitle("");
    setDescription("");
    setDuplicateCount(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (duplicateCount === 0) {
      const count = await countRecentDuplicates();
      if (count > 0) {
        setDuplicateCount(count);
        return;
      }
    }
    await saveComplaint();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 flex flex-col gap-4"
    >
      <h2 className="text-xl font-bold text-zinc-900">Report an issue</h2>

      <input
        type="text"
        placeholder="Title (e.g. Fan not working)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="border rounded-lg px-3 py-2"
        required
      />

      <textarea
        placeholder="Describe the problem"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="border rounded-lg px-3 py-2 h-24"
        required
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="border rounded-lg px-3 py-2"
      >
        {categories.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <select
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="border rounded-lg px-3 py-2"
      >
        {locations.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>

      {duplicateCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm">
          {duplicateCount} similar {duplicateCount === 1 ? "complaint" : "complaints"} about{" "}
          {category} at {location} {duplicateCount === 1 ? "was" : "were"} reported in the
          last {DUPLICATE_DAYS} days. If yours is the same issue, you can still submit it,
          or check the existing report first.
        </div>
      )}

      <button
        type="submit"
        className="bg-gradient-to-r from-black to-zinc-800 text-white rounded-lg py-2.5 font-semibold hover:opacity-90 transition"
      >
        {duplicateCount > 0 ? "Submit anyway" : "Submit complaint"}
      </button>
    </form>
  );
}

export default ComplaintForm;