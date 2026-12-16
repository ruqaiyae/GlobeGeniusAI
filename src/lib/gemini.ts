// Talks to Google Gemini. Only ever imported by server actions ("use server"
// files), so this code and the API key never reach the browser.
import { ApiError, GoogleGenAI } from "@google/genai";
import { InvalidShape } from "./trip-types";

// Flash-Lite is free and has a much higher free daily limit than Flash.
// Set GEMINI_MODEL in .env.local to try another model without code changes.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new MissingKeyError();
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

class MissingKeyError extends Error {}

/**
 * Ask Gemini for JSON that follows `schema`, then run `parse` on it.
 * Throws an error whose message is safe to show to users.
 */
export async function askGeminiForJson<T>(options: {
  system: string;
  prompt: string;
  schema: object;
  parse: (raw: unknown) => T;
  maxOutputTokens?: number;
}): Promise<T> {
  try {
    const request = () =>
      getClient().models.generateContent({
        model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
        contents: options.prompt,
        config: {
          systemInstruction: options.system,
          responseMimeType: "application/json",
          responseJsonSchema: options.schema,
          maxOutputTokens: options.maxOutputTokens ?? 8192,
          temperature: 0.8,
        },
      });

    let response;
    try {
      response = await request();
    } catch (err) {
      // "Busy" (503) errors usually pass in seconds, so try once more quietly.
      if (!(err instanceof ApiError && err.status === 503)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 3000));
      response = await request();
    }

    const text = response.text;
    if (!text) throw new InvalidShape("Empty response");
    return options.parse(JSON.parse(text));
  } catch (err) {
    throw new UserFacingError(explain(err));
  }
}

/** An error whose message is written for the person using the app. */
export class UserFacingError extends Error {}

function explain(err: unknown): string {
  // Log the technical details on the server for debugging.
  console.error("[gemini]", err);

  if (err instanceof MissingKeyError) {
    return "The AI is not set up yet. Add GEMINI_API_KEY to your environment variables.";
  }
  if (err instanceof SyntaxError || err instanceof InvalidShape) {
    return "The AI sent back an incomplete plan. Please try again.";
  }
  if (err instanceof ApiError) {
    if (err.status === 429) {
      return "Our free AI allowance is used up for now. Please try again in a minute, or tomorrow if today's limit has been reached.";
    }
    if (err.status === 400 || err.status === 403) {
      return "The AI service rejected the request. Check that the Gemini API key and model name are correct.";
    }
    if (err.status >= 500) {
      return "The AI service is busy right now. Please try again in a moment.";
    }
  }
  return "Something went wrong while planning your trip. Please try again.";
}
