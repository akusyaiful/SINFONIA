import { NextResponse } from "next/server";

export class HttpError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(status: number, message: string, details?: Record<string, string>) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export const NO_STORE = { "Cache-Control": "private, no-store" } as const;

/** Mengubah error menjadi response JSON dengan format yang sama seperti route auth. */
export function handleError(error: unknown, context: string) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        ...(error.details ? { errors: error.details } : {}),
      },
      { status: error.status, headers: NO_STORE }
    );
  }

  console.error(`${context}:`, error);

  return NextResponse.json(
    { success: false, message: "Terjadi kesalahan pada server." },
    { status: 500, headers: NO_STORE }
  );
}
