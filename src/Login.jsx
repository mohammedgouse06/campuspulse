import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-100 px-4">
      <div className="bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-800 p-8 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center mb-1">CampusPulse</h1>
        <p className="text-center text-zinc-400 text-sm mb-6">
          {isRegister ? "Create your student account" : "Sign in to report issues"}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="College email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
            required
          />
          <button
            type="submit"
            className="bg-gradient-to-r from-black to-zinc-700 border border-zinc-600 text-white rounded-lg py-2.5 font-semibold hover:opacity-90 transition"
          >
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

        <p className="text-sm text-center mt-6 text-zinc-400">
          {isRegister ? "Already have an account?" : "New student?"}{" "}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-white underline hover:text-zinc-300"
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;