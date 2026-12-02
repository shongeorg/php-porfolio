import type { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/proxy";

type Context = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, context: Context): Promise<Response> {
  const { path } = await context.params;
  const search = new URL(request.url).search;
  return proxyToBackend(request, `/api/${path.join("/")}${search}`);
}

export async function GET(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function POST(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function PUT(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function PATCH(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function DELETE(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function HEAD(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}

export async function OPTIONS(request: NextRequest, context: Context): Promise<Response> {
  return handle(request, context);
}
