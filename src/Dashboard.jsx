import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import ComplaintForm from "./ComplaintForm";
import ComplaintList from "./ComplaintList";
import Admin from "./Admin";

const ADMIN_EMAILS = ["error404057@gmail.com"];
function Dashboard({ user }) {
  const isAdmin = ADMIN_EMAILS.includes(user.email);

  return (
    <div className="min-h-screen bg-blue-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6">
        <h1 className="text-2xl font-bold text-blue-700 mb-2">
          Welcome to CampusPulse
        </h1>
        <p className="text-gray-600 mb-6">Signed in as {user.email}</p>
        <button
          onClick={() => signOut(auth)}
          className="bg-red-500 text-white rounded-lg px-4 py-2 font-semibold hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      <div className="max-w-2xl mx-auto mt-6">
        <ComplaintForm user={user} />
      </div>
      <div className="max-w-2xl mx-auto mt-6">
        <ComplaintList user={user} />
      </div>
      {isAdmin && (
        <div className="max-w-2xl mx-auto mt-6">
          <Admin />
        </div>
      )}
    </div>
  );
}

export default Dashboard;