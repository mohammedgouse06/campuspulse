import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import ComplaintForm from "./ComplaintForm";
import ComplaintList from "./ComplaintList";
import Admin from "./Admin";

const ADMIN_EMAILS = ["error404057@gmail.com"];

function Dashboard({ user }) {
  const isAdmin = ADMIN_EMAILS.includes(user.email);
  const initial = user.email.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-base">
      <header className="bg-panel border-b border-neon/20 shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-neon text-base flex items-center justify-center font-bold">
              {initial}
            </div>
            <div>
              <h1 className="text-xl font-bold text-neon">CampusPulse</h1>
              <p className="text-sm text-muted">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <span className="text-xs bg-neon/15 text-neon border border-neon/40 px-3 py-1 rounded-full font-semibold">
                ADMIN
              </span>
            )}
            <button
              onClick={() => signOut(auth)}
              className="border border-neon text-neon rounded-lg px-4 py-2 text-sm font-semibold hover:bg-neon hover:text-base transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 grid gap-8 md:grid-cols-2">
        <ComplaintForm user={user} />
        <ComplaintList user={user} />
        {isAdmin && (
          <div className="md:col-span-2">
            <Admin />
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;