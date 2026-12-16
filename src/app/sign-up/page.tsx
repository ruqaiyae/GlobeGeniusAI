"use client";

import { useEffect, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import { auth } from "@/firebase/config";
import { describeAuthError } from "@/lib/auth-errors";
import { safeNextPath } from "@/lib/safe-next";
import GuestButton from "@/components/GuestButton";

const MIN_PASSWORD = 8;

const EMPTY = { firstName: "", lastName: "", username: "", email: "", password: "", confirm: "" };
type FieldName = keyof typeof EMPTY;
type Problems = Partial<Record<FieldName, string>>;

/** Checks the form before anything is sent. Returns one message per field with a problem. */
function findProblems(v: typeof EMPTY): Problems {
  const problems: Problems = {};
  if (!v.username.trim()) problems.username = "Please choose a username.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) problems.email = "Please enter a valid email address.";
  if (v.password.length < MIN_PASSWORD) problems.password = `Please use at least ${MIN_PASSWORD} characters.`;
  if (!v.confirm) problems.confirm = "Please type your password again.";
  else if (v.confirm !== v.password) problems.confirm = "The passwords don't match.";
  return problems;
}

// Figma SignUpPage-1 to 3
export default function SignUp() {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY);
  const [problems, setProblems] = useState<Problems>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [signInHref, setSignInHref] = useState("/sign-in");

  // Remember the page the visitor came from when they switch to "Log In".
  useEffect(() => setSignInHref(`/sign-in${window.location.search}`), []);

  function set(name: FieldName, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setProblems((p) => ({ ...p, [name]: undefined }));
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    const found = findProblems(values);
    setProblems(found);
    const first = (Object.keys(EMPTY) as FieldName[]).find((name) => found[name]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setBusy("email");
    try {
      const { user } = await createUserWithEmailAndPassword(auth, values.email.trim(), values.password);
      // Firebase keeps one name per account: the person's name if given, or else the username.
      const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
      // The account exists by now, so a problem with the name shouldn't stop anyone.
      await updateProfile(user, { displayName: fullName || values.username.trim() }).catch((err) =>
        console.error("Couldn't save the display name", err),
      );
      router.push(safeNextPath());
    } catch (err) {
      console.error("Sign up failed", err);
      setError(describeAuthError(err));
      setBusy(null);
    }
  }

  async function handleGoogleLogin() {
    if (busy) return;
    setError("");
    setBusy("google");
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      router.push(safeNextPath());
    } catch (err) {
      console.error("Google sign-in error", err);
      setError(describeAuthError(err));
      setBusy(null);
    }
  }

  const input = (name: FieldName) => ({
    id: name,
    value: values[name],
    problem: problems[name],
    onChange: (value: string) => set(name, value),
  });
  const eye = (
    <button
      type="button"
      onClick={() => setShowPassword((s) => !s)}
      aria-pressed={showPassword}
      className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded"
    >
      {showPassword ? (
        <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
      ) : (
        <EyeIcon className="h-5 w-5" aria-hidden="true" />
      )}
      <span className="sr-only">Show passwords</span>
    </button>
  );
  const matches = values.confirm === values.password;

  return (
    <main className="flex min-h-screen items-center justify-center overflow-x-clip py-10 text-[#000746]">
      <div className="w-full max-w-[calc(37.5rem+2.5rem)]">
        <h1 className="text-center font-montserrat text-3xl">Sign up</h1>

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

          {/* noValidate: our own messages show next to each box instead of the browser's */}
          <form onSubmit={handleSignUp} noValidate className="px-5 pt-10 sm:px-12">
            <Field label="First Name" optional autoComplete="given-name" maxLength={50} {...input("firstName")} />
            <Field label="Last Name" optional autoComplete="family-name" maxLength={50} {...input("lastName")} />
            <Field
              label="Username"
              required
              autoComplete="username"
              maxLength={50}
              hint="Shown in your account menu, unless you add your name."
              {...input("username")}
            />
            <Field label="Email" required type="email" autoComplete="email" {...input("email")} />
            <Field
              label="Password"
              required
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              hint={`At least ${MIN_PASSWORD} characters.`}
              {...input("password")}
            >
              {eye}
            </Field>
            <Field
              label="Confirm Password"
              required
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              {...input("confirm")}
            >
              {values.confirm && (
                <span className="absolute inset-y-0 right-3 flex items-center">
                  {matches ? (
                    <CheckCircleIcon className="h-6 w-6 text-green-700" aria-hidden="true" />
                  ) : (
                    <XCircleIcon className="h-6 w-6 text-red-700" aria-hidden="true" />
                  )}
                  <span className="sr-only">{matches ? "Passwords match" : "Passwords don't match yet"}</span>
                </span>
              )}
            </Field>

            <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-800 empty:hidden">
              {error}
            </p>
            <button
              type="submit"
              disabled={busy !== null}
              className="mb-10 cursor-pointer rounded-full bg-[#000746] px-8 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === "email" ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* OR section */}
          <div className="flex items-center justify-center">
            <div className="basis-[40%] h-0 border border-[#000746]" />
            <p className="basis-[10%]"> OR </p>
            <div className="basis-[40%] h-0 border border-[#000746]" />
          </div>

          {/* SignUp with Google */}
          <div className="mx-auto w-fit">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={busy !== null}
              className="m-5 flex cursor-pointer items-center rounded-full border border-[#747775] bg-[#ffffff] p-3 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Image src="/Google_Logo.png" alt="" width={20} height={20} />
              <span className="ml-3">{busy === "google" ? "Waiting for Google..." : "Continue with Google"}</span>
            </button>
          </div>

          {/* Continue as Guest: the shared demo account */}
          <GuestButton />

          <p className="mb-10">
            Already have an account?{" "}
            <Link href={signInHref} className="underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

/** A label, its box, and any hint or problem, linked together for screen readers. */
function Field({
  id,
  label,
  optional = false,
  hint,
  problem,
  onChange,
  children,
  ...box
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  problem?: string;
  onChange: (value: string) => void;
  children?: ReactNode; // sits inside the right edge of the box
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id">) {
  const note = problem ?? hint;
  return (
    <div className="mb-5 grid gap-1 text-left sm:grid-cols-[11rem_1fr] sm:gap-x-5">
      <label htmlFor={id} className="sm:pt-2 sm:text-right">
        {label}
        {optional && <span className="text-sm text-gray-700"> (optional)</span>}:
      </label>
      <div>
        <div className="relative">
          <input
            id={id}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!problem}
            aria-describedby={note ? `${id}-note` : undefined}
            className={`h-11 w-full rounded border bg-white px-3 ${children ? "pr-12" : ""} ${
              problem ? "border-red-700" : "border-[#000746]"
            }`}
            {...box}
          />
          {children}
        </div>
        {note && (
          <p id={`${id}-note`} className={`mt-1 text-sm ${problem ? "text-red-700" : "text-gray-700"}`}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
