"use client";

import { useEffect, useState, type FormEvent } from "react";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthField from "@/components/AuthField";
import GuestButton from "@/components/GuestButton";
import { auth } from "@/firebase/config";
import { describeAuthError } from "@/lib/auth-errors";
import { safeNextPath } from "@/lib/safe-next";

type Problems = { email?: string; password?: string };

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [signUpHref, setSignUpHref] = useState("/sign-up");

  // Remember the page the visitor came from when they switch to "Sign up".
  useEffect(() => setSignUpHref(`/sign-up${window.location.search}`), []);

  /** Runs one way of signing in, showing progress and any problem. */
  async function signIn(way: "email" | "google", start: () => Promise<unknown>) {
    if (busy) return;
    setError("");
    setBusy(way);
    try {
      await start();
      router.push(safeNextPath());
    } catch (err) {
      console.error("Sign in failed", err);
      setError(describeAuthError(err));
      setBusy(null);
    }
  }

  function handleSignIn(e: FormEvent) {
    e.preventDefault();
    const found: Problems = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "Please enter your email address.";
    if (!password) found.password = "Please enter your password.";
    setProblems(found);
    if (found.email || found.password) {
      setError("");
      document.getElementById(found.email ? "email" : "password")?.focus();
      return;
    }
    void signIn("email", () => signInWithEmailAndPassword(auth, email.trim(), password));
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center overflow-x-clip py-10 text-navy">
      <div className="w-full max-w-[calc(37.5rem+2.5rem)]">
        <h1 className="text-center font-montserrat text-3xl">Sign in</h1>

        <div className="relative m-5 rounded-md border border-dashed text-center">
          <Image
            src="/airplane.svg"
            alt=""
            width={70}
            height={70}
            className="absolute bottom-5 left-[-35.5px] max-sm:hidden"
          />
          <Image
            src="/airplane.svg"
            alt=""
            width={70}
            height={70}
            className="absolute right-[-35.5px] top-5 rotate-180 max-sm:hidden"
          />

          {/* A real form, so the Enter key works. noValidate: we show our own messages */}
          <form onSubmit={handleSignIn} noValidate className="px-5 pt-10 sm:px-12">
            <AuthField
              id="email"
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              problem={problems.email}
              onChange={(v) => {
                setEmail(v);
                setProblems((p) => ({ ...p, email: undefined }));
              }}
            />
            <AuthField
              id="password"
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              problem={problems.password}
              onChange={(v) => {
                setPassword(v);
                setProblems((p) => ({ ...p, password: undefined }));
              }}
            />
            <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-800 empty:hidden">
              {error}
            </p>
            <button
              type="submit"
              disabled={busy !== null}
              className="mb-10 cursor-pointer rounded-full bg-ocean px-8 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === "email" ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* OR section */}
          <div className="flex items-center justify-center">
            <div className="h-0 basis-[40%] border border-navy" />
            <p className="basis-[10%]"> OR </p>
            <div className="h-0 basis-[40%] border border-navy" />
          </div>

          {/* Sign in with Google */}
          <div className="mx-auto w-fit">
            <button
              type="button"
              onClick={() => void signIn("google", () => signInWithPopup(auth, new GoogleAuthProvider()))}
              disabled={busy !== null}
              className="m-5 flex cursor-pointer items-center rounded-full border border-[#747775] bg-white p-3 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Image src="/Google_Logo.png" alt="" width={20} height={20} />
              <span className="ml-3">{busy === "google" ? "Waiting for Google..." : "Continue with Google"}</span>
            </button>
          </div>

          {/* Continue as Guest: the shared demo account */}
          <GuestButton />

          <p className="mb-10">
            Don&apos;t have an account?{" "}
            <Link href={signUpHref} className="underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
