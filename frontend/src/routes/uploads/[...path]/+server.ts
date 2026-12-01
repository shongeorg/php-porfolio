import { proxy } from "$lib/server/proxy";
import type { RequestHandler } from "./$types";

const handler: RequestHandler = ({ params, request }) => proxy(request, `/uploads/${params.path ?? ""}`);

export const GET = handler;
export const HEAD = handler;
