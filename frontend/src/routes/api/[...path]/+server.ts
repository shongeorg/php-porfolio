import { proxy } from "$lib/server/proxy";
import type { RequestHandler } from "./$types";

const handler: RequestHandler = ({ params, request }) => proxy(request, `/api/${params.path ?? ""}`);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const HEAD = handler;
export const OPTIONS = handler;
