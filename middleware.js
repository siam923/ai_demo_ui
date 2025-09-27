import { NextResponse } from "next/server";
export default function middleware(request) {
  // Check if the request is for the root path
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/chat', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
  ],
};
