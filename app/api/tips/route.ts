import type { NextRequest } from "next/server";
import type { Tip } from "@/lib/types";

const tips: Tip[] = [
  { id: 1, text: "Shut off the water at the valve before touching any plumbing fitting." },
  { id: 2, text: "Measure twice, cut once, and mark which side of the line to cut on." },
  { id: 3, text: "Test a circuit with a voltage tester even after flipping the breaker." },
  { id: 4, text: "Pre-drill near board ends so screws don't split the wood." },
  { id: 5, text: "Photograph wiring and plumbing before you take anything apart." },
];

// GET /api/tips returns all five tips.
// For the homepage demo buttons, ?state= forces the other real responses:
//   ?state=error -> 500 with an error message
//   ?state=empty -> 200 with an empty list
// Reading the query string makes this handler run on every request, so the
// param always takes effect (it's never served from a build-time copy).
export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get("state");

  if (state === "error") {
    return Response.json(
      { error: "Tips are unavailable right now (demo error)." },
      { status: 500 },
    );
  }

  if (state === "empty") {
    return Response.json([] satisfies Tip[]);
  }

  return Response.json(tips);
}
