"use client";

import { useState } from "react";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut, type Auth, type UserCredential } from "firebase/auth";
import { Loader2, Lock } from "lucide-react";
import { clientAuth } from "@/lib/firebase/client";

const INPUT =
  "w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-[#FF6B2C] focus:ring-2 focus:ring-orange-100 outline-none transition-all text-gray-900 bg-gray-50";

export default function FirebaseLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signIn = async (authenticate: (auth: Auth) => Promise<UserCredential>) => {
    setLoading(true);
    setError("");
    try {
      const auth = clientAuth();
      const { user } = await authenticate(auth);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken() }),
      });
      await signOut(auth);
      if (response.ok) {
        window.location.assign("/admin");
        return;
      }
      setError((await response.json().catch(() => null))?.error ?? "Sign-in failed.");
    } catch (failure) {
      const code = (failure as { code?: string }).code;
      setError(
        code === "auth/popup-closed-by-user" ? "Google sign-in was cancelled."
          : code === "auth/too-many-requests" ? "Too many attempts. Please try again later."
          : code === "auth/network-request-failed" ? "Network problem. Please try again."
          : "Invalid credentials"
      );
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B1220] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8 pb-6 text-center border-b border-gray-100">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-orange-100 mb-4">
            <Lock className="w-6 h-6 text-[#FF6B2C]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Access</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in with your administrator account</p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            signIn((auth) => signInWithEmailAndPassword(auth, String(form.get("email")), String(form.get("password"))));
          }}
          className="p-8 space-y-4"
        >
          <div>
            <label htmlFor="email" className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" className={INPUT} />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className={INPUT} />
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-[#0B1220] hover:bg-black text-white font-bold py-3 rounded-xl transition-all shadow-lg disabled:opacity-70 flex items-center justify-center gap-2 mt-2">
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In"}
          </button>
          <button type="button" disabled={loading} onClick={() => signIn((auth) => signInWithPopup(auth, new GoogleAuthProvider()))} className="w-full border border-gray-200 hover:bg-gray-50 text-gray-800 font-bold py-3 rounded-xl transition-all disabled:opacity-70">
            Sign in with Google
          </button>
        </form>
      </div>
    </div>
  );
}
