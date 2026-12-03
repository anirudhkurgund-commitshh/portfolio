import { NextResponse } from "next/server";

/**
 * Placeholder handler for protected admin API routes. Every admin route in
 * this scaffold re-exports these so the structure is in place and the routes
 * respond consistently. Phase 7/8 replaces them with real, authenticated,
 * Zod-validated implementations backed by Supabase.
 */
export function stubRoute(): NextResponse {
  return NextResponse.json(
    { message: "Not implemented in scaffold — see Phase 7/8." },
    { status: 501 }
  );
}

export const GET = stubRoute;
export const POST = stubRoute;
export const PUT = stubRoute;
export const PATCH = stubRoute;
export const DELETE = stubRoute;
