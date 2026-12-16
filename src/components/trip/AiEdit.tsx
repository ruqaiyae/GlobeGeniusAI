"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { editTripWithAi } from "@/app/actions/edit-trip";
import { buttonOutline, buttonPrimary } from "@/components/ui/ui";
import { useLeaveWarning } from "@/hooks/useLeaveWarning";
import { sameContent } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";
import DayPlan from "./DayPlan";
import { useTrip } from "./TripContext";

// Figma ItineraryPage-4: a chat for changing the trip. Every answer is only a
// suggestion: the trip itself stays as it was until "Keep changes".
type Message = { from: "you" | "ai"; text: string };

const IDEAS = ["Make day 1 more relaxed", "Add more local food", "Swap a museum for something outdoors"];

export default function AiEdit({ onDone }: { onDone: (message: string) => void }) {
  const { stored, saveEdits } = useTrip();
  const { trip } = stored;
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggested, setSuggested] = useState<Trip>(trip); // the trip with every suggestion so far
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const closed = useRef(false);

  const changedDays = suggested.days.filter((day, i) => !sameContent(day, trip.days[i]));
  const newTitle = suggested.title !== trip.title;
  const newSummary = suggested.summary !== trip.summary;
  const hasChanges = changedDays.length > 0 || newTitle || newSummary;

  useLeaveWarning(hasChanges);

  useEffect(() => {
    closed.current = false;
    // The button that opens this chat is at the bottom of a long page
    window.scrollTo({ top: 0, behavior: "instant" });
    input.current?.focus({ preventScroll: true });
    return () => {
      closed.current = true;
    };
  }, []);

  async function ask(request: string) {
    const wanted = request.trim();
    if (!wanted || thinking || saving) return;
    setError("");
    setText("");
    setThinking(true);
    setMessages((m) => [...m, { from: "you", text: wanted }]);

    const asked = [...messages.filter((m) => m.from === "you").map((m) => m.text), wanted];
    const { title, summary, destinations, days } = suggested;
    const result = await editTripWithAi({ title, summary, destinations, days }, asked).catch(() => null);
    if (closed.current) return; // the person closed the chat while waiting

    setThinking(false);
    if (result?.ok) {
      const { reply, ...edit } = result.data;
      setMessages((m) => [...m, { from: "ai", text: reply }]);
      setSuggested((s) => ({ ...s, ...edit }));
    } else {
      // Put the request back in the box, so it can be sent again
      setMessages((m) => m.slice(0, -1));
      setText(wanted);
      setError(result?.error ?? "Couldn't reach the AI. Please check your connection and try again.");
    }
    input.current?.focus();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(text);
  }

  // Enter sends; Shift+Enter starts a new line
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void ask(text);
  }

  async function keep() {
    setSaving(true);
    setError("");
    const problem = await saveEdits(suggested);
    if (problem) {
      setError(problem);
      setSaving(false);
      return;
    }
    onDone("Your changes are saved.");
  }

  function close() {
    if (hasChanges && !window.confirm("Discard the suggested changes?")) return;
    onDone("");
  }

  return (
    <section aria-labelledby="ai-edit-title" className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="ai-edit-title" className="font-montserrat text-2xl font-semibold text-black md:text-3xl">
          {trip.title}
        </h2>
        {!hasChanges && (
          <button type="button" onClick={close} className={buttonOutline}>
            Back to itinerary
          </button>
        )}
      </div>
      <p className="mt-2 font-lato text-gray-700">
        Tell the AI what to change. You&apos;ll see its suggestions first, and nothing is saved until you keep them.
      </p>

      {/* role="log" reads new messages out to people using a screen reader */}
      <div role="log" aria-label="Chat with the AI" className="mt-6 space-y-4">
        {messages.map((m, i) => (
          <p
            key={i}
            className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-5 py-3 font-lato text-lg ${
              m.from === "you" ? "ml-auto bg-navy text-white" : "bg-white text-black shadow-sm ring-1 ring-black/10"
            }`}
          >
            <span className="sr-only">{m.from === "you" ? "You: " : "AI: "}</span>
            {m.text}
          </p>
        ))}
        {thinking && <p className="font-lato text-lg text-gray-700 motion-safe:animate-pulse">Thinking ...</p>}
      </div>

      {hasChanges && (
        <section
          aria-labelledby="suggested-title"
          aria-busy={thinking}
          className="mt-6 rounded-2xl border-2 border-navy p-4 sm:p-6"
        >
          <h3 id="suggested-title" className="font-montserrat text-xl font-semibold text-coral-text">
            Suggested changes
          </h3>
          {newTitle && (
            <p className="mt-3 font-lato">
              <strong>New title:</strong> {suggested.title}
            </p>
          )}
          {newSummary && (
            <p className="mt-3 font-lato">
              <strong>New summary:</strong> {suggested.summary}
            </p>
          )}
          <ul className="mt-4 space-y-6">
            {changedDays.map((day) => {
              const before = trip.days.find((d) => d.dayNumber === day.dayNumber);
              return (
                <li key={day.dayNumber}>
                  <DayPlan day={day} idPrefix="new-day" />
                  {before && (
                    <details className="mt-2">
                      <summary className="w-fit cursor-pointer rounded font-montserrat text-sm font-medium text-navy underline">
                        See day {day.dayNumber} as it is now
                      </summary>
                      <div className="mt-2 opacity-90">
                        <DayPlan day={before} idPrefix="old-day" />
                      </div>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={close} disabled={saving} className={buttonOutline}>
              Discard
            </button>
            <button type="button" onClick={keep} disabled={saving || thinking} className={buttonPrimary}>
              {saving ? "Saving..." : "Keep changes"}
            </button>
          </div>
        </section>
      )}

      <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 font-lato text-red-800 empty:hidden">
        {error}
      </p>

      {messages.length === 0 && (
        <ul aria-label="Ideas" className="mt-6 flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <li key={idea}>
              <button
                type="button"
                onClick={() => {
                  setText(idea);
                  input.current?.focus();
                }}
                className="cursor-pointer rounded-full border border-gray-400 px-4 py-1.5 font-montserrat text-sm text-navy hover:bg-gray-200"
              >
                {idea}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="relative mt-4">
        <label htmlFor="ai-request" className="sr-only">
          What would you like to change?
        </label>
        <textarea
          id="ai-request"
          ref={input}
          rows={4}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Hey there, I'm here to assist you in planning your trip. Ask me anything travel related."
          className="w-full rounded-2xl border border-gray-400 bg-white p-5 pr-16 font-lato text-lg text-black placeholder:text-gray-600"
        />
        <button
          type="submit"
          disabled={!text.trim() || thinking || saving}
          className="absolute right-3 top-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-navy text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PaperAirplaneIcon className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Send</span>
        </button>
      </form>
    </section>
  );
}
