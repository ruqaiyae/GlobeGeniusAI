"use client";

import { useState } from "react";
import {
  useSignInWithEmailAndPassword,
  useSignInWithGoogle,
} from "react-firebase-hooks/auth";
import Image from "next/image";
import Link from "next/link";
import { signInAnonymously } from "firebase/auth";
import { auth } from "@/firebase/config";
import { useRouter } from "next/navigation";
import { safeNextPath } from "@/lib/safe-next";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  const [signInWithEmailAndPassword] = useSignInWithEmailAndPassword(auth);
  async function handleSignIn() {
    try {
      setError("");
      const res = await signInWithEmailAndPassword(email, password);
      if (!res || !res.user) throw new Error("User sign in failed");
      router.push(safeNextPath());
    } catch (err) {
      console.error("Sign in failed. Please try again", err);
      setError("Sign in failed. Please check your email and password and try again.");
    }
  }

  // Google sign-in
  const [signInWithGoogle] = useSignInWithGoogle(auth);
  async function handleGoogleLogin() {
    try {
      setError("");
      const res = await signInWithGoogle();
      if (!res || !res.user) {
        throw new Error("Google sign-in failed. Please try again");
      }
      router.push(safeNextPath());
    } catch (err) {
      console.error("Google sign-in error", err);
      setError("Google sign-in didn't finish. Please try again.");
    }
  }

  // Guest sign-in: look around without an account. Guests can plan trips,
  // but saving favorites needs a free account.
  async function handleGuestLogin() {
    setError("");
    setBusy(true);
    try {
      await signInAnonymously(auth);
      router.push(safeNextPath());
    } catch (err) {
      console.error("Guest sign-in failed", err);
      const code = (err as { code?: string })?.code;
      setError(
        code === "auth/operation-not-allowed"
          ? "Guest sign-in isn't switched on yet. Please sign in or create an account."
          : "Guest sign-in failed. Please try again.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center text-[#000746]">
      <div>
        <h1 className="font-montserrat text-3xl text-center">Sign in</h1>

        <div className="relative m-5 border border-dashed rounded-md md:w-150 text-center">
          <Image
            src="/airplane.svg"
            alt="airplane"
            width={70}
            height={70}
            className="absolute bottom-5 left-[-35.5px]"
          />
          <Image
            src="/airplane.svg"
            alt="airplane"
            width={70}
            height={70}
            className="rotate-180 absolute top-5 right-[-35.5px]"
          />
          <div className="text-end mt-10 w-[80%] mx-auto">
            <label htmlFor="email">
              Email:
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className=" md:w-90 md:h-10 rounded border border-[#000746] ml-2 md:ml-5 mb-5"
              />
            </label>
            <label htmlFor="password">
              Password:
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="md:w-90 md:h-10 rounded border border-[#000746] ml-2 md:ml-5 mb-5"
              />
            </label>
          </div>
          <button
            onClick={handleSignIn}
            className="w-35 md:w-50 text-sm md:text-base bg-[#000746] text-white p-3 rounded-full mb-10 cursor-pointer"
          >
            Sign In
          </button>
          {/* OR section */}
          <div className="flex items-center justify-center">
            <div className="basis-[40%] h-0 border border-[#000746]" />
            <p className="basis-[10%]"> OR </p>
            <div className="basis-[40%] h-0 border border-[#000746]" />
          </div>

          {/* SignUp with Google */}
          <div className="w-fit mx-auto">
            <button
              onClick={handleGoogleLogin}
              className="flex items-center m-5 p-3 cursor-pointer border rounded-full border-[#747775] bg-[#ffffff]"
            >
              <Image
                src="/Google_Logo.png"
                alt="Continue with Google"
                width={20}
                height={20}
              />
              <p className="ml-3">Continue with Google</p>
            </button>
          </div>
          {/* Continue as Guest (same as on the sign-up page) */}
          <div>
            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={busy}
              className="w-35 md:w-50 text-sm md:text-base bg-[#000746] text-white p-3 rounded-full my-5 cursor-pointer disabled:opacity-60"
            >
              {busy ? "Signing in..." : "Continue as Guest"}
            </button>
          </div>

          <p role="alert" className="mx-auto mb-4 w-[80%] text-red-700 empty:hidden">
            {error}
          </p>

          <p className="mb-10">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
