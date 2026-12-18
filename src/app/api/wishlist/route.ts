import { readBody, respond, userOr401 } from "@/lib/api";
import { Like, setLiked, wishlistOf } from "@/lib/wishlist";

export const GET = () => respond(async () => wishlistOf((await userOr401()).id));
export const POST = (request: Request) => respond(async () => setLiked((await userOr401()).id, await readBody(request, Like)));
