import { useEffect, useState } from "react";
import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "./firebase";
import { compressImage } from "./compressImage";

const categories = ["Electrical", "Plumbing", "Cleanliness", "Furniture", "Internet", "Other"];

// Each block is mapped to the office that handles its complaints.
// Replace these placeholders with the real names.
const locationRouting = {
  "Main Building (EEE Block)": "HOD, EEE Department",
  "New Auditorium Building": "Principal's Office",
  "Platinum Jubilee Bhavan": "Administrative Office",
  "Mechanical Engineering Block": "HOD, Mechanical Engineering",
  "Civil Engineering Block": "HOD, Civil Engineering",
  "Central Library": "Librarian",
  "CSE, E&I, MCA Block": "HOD, CSE Department",
  "Basic Science Block (PLH)": "Head, Basic Science",
};

const locations = Object.keys(locationRouting);

// Rooms for each block. Blocks not listed here show no room dropdown.
const roomsByLocation = {
  "CSE, E&I, MCA Block": ["CS1", "CS2", "CS3", "Lab 1", "Lab 2", "Seminar Hall"],
  "Main Building (EEE Block)": ["EEE-101", "EEE-102", "EEE-201", "EEE-202"],
  "Central Library": ["Reading Hall", "Reference Section", "Digital Library"],
};

const DUPLICATE_DAYS = 7;
const MAX_IMAGE_CHARS = 900000; // keeps the complaint under Firestore's 1 MB limit

function ComplaintForm({ user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState(locations[0]);
  const [room, setRoom] = useState("");
  const [imageData, setImageData] = useState("");
  const [imageError, setImageError] = useState("");
  const [duplicateCount, setDuplicateCount] = useState(0);

  const rooms = roomsByLocation[location] || [];
  const assignedTo = locationRouting[location];

  // If the student changes location or category, check again on submit
  useEffect(() => {
    setDuplicateCount(0);
  }, [location, category]);

  const handleLocationChange = (value) => {
    setLocation(value);
    setRoom("");
  };

  const handleImage = async (e) => {
    const file = e.target.files[0];
    setImageError("");
    setImageData("");
    if (!file) return;

    try {
      const compressed = await compressImage(file);
      if (compressed.length > MAX_IMAGE_CHARS) {
        setImageError("This photo is still too large. Please choose a smaller one.");
        return;
      }
      setImageData(compressed);
    } catch {
      setImageError("Could not read this image. Try a JPG or PNG.");
    }
  };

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
      room: room || null,
      assignedTo,
      imageData: imageData || null,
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
    setRoom("");
    setImageData("");
    setDuplicateCount(0);
    document.getElementById("complaint-image").value = "";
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

  const fieldClass =
    "bg-base text-ink border border-muted/30 rounded-lg px-3 py-2 placeholder:text-muted focus:outline-none focus:border-neon";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-panel rounded-2xl shadow-2xl border border-neon/20 p-6 flex flex-col gap-4"
    >
      <h2 className="text-xl font-bold text-ink">Report an issue</h2>

      <input
        type="text"
        placeholder="Title (e.g. Fan not working)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={fieldClass}
        required
      />

      <textarea
        placeholder="Describe the problem"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className={`${fieldClass} h-24`}
        required
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className={fieldClass}
      >
        {categories.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <select
        value={location}
        onChange={(e) => handleLocationChange(e.target.value)}
        className={fieldClass}
      >
        {locations.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>

      {rooms.length > 0 && (
        <select
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          className={fieldClass}
          required
        >
          <option value="" disabled>
            Select room
          </option>
          {rooms.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="complaint-image" className="text-sm text-muted">
          Add a photo (optional)
        </label>
        <input
          id="complaint-image"
          type="file"
          accept="image/*"
          onChange={handleImage}
          className="text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-neon/15 file:px-3 file:py-1.5 file:text-neon hover:file:bg-neon/25"
        />
        {imageData && (
          <img
            src={imageData}
            alt="Preview"
            className="rounded-lg max-h-40 object-cover border border-muted/30"
          />
        )}
        {imageError && <p className="text-red-400 text-sm">{imageError}</p>}
      </div>

      <p className="text-sm text-muted">
        This complaint will be sent to: <span className="text-neon">{assignedTo}</span>
      </p>

      {duplicateCount > 0 && (
        <div className="bg-neon/10 border border-neon/40 text-ink rounded-lg p-3 text-sm">
          {duplicateCount} similar {duplicateCount === 1 ? "complaint" : "complaints"} about{" "}
          {category} at {location} {duplicateCount === 1 ? "was" : "were"} reported in the
          last {DUPLICATE_DAYS} days. If yours is the same issue, you can still submit it,
          or check the existing report first.
        </div>
      )}

      <button
        type="submit"
        className="bg-neon text-base font-bold rounded-lg py-2.5 hover:opacity-90 transition"
      >
        {duplicateCount > 0 ? "Submit anyway" : "Submit complaint"}
      </button>
    </form>
  );
}

export default ComplaintForm;