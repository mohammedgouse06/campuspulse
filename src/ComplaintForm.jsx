import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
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

function ComplaintForm({ user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState(locations[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
    setTitle("");
    setDescription("");
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 flex flex-col gap-4">
      <h2 className="text-xl font-bold text-blue-700">Report an issue</h2>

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

      <button
        type="submit"
        className="bg-blue-600 text-white rounded-lg py-2 font-semibold hover:bg-blue-700"
      >
        Submit complaint
      </button>
    </form>
  );
}

export default ComplaintForm;