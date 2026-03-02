
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;

        if ((req.nextUrl.pathname.startsWith('/dashboard/schedules') ||
                req.nextUrl.pathname.startsWith('/dashboard/sales') ||
                req.nextUrl.pathname.startsWith('/dashboard/memberships')) &&
            !['super', 'admin'].includes(token?.role as string)) {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }

        if (req.nextUrl.pathname.startsWith('/dashboard/convenios') &&
            !token) {
            return NextResponse.redirect(new URL('/auth/login', req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token
        },
    }
);

export const config = {
    matcher: [
        '/dashboard/schedules/:path*',
        '/dashboard/sales/:path*',
        '/dashboard/memberships/:path*',
        '/dashboard/convenios/:path*'
    ]
};