import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
    ...pageMetadata({
        path: "/consulting",
        title: "Consulting | Sud0ops",
        description:
            "Three ways to start with Sud0ops: an investigative consultation, a fix for a problem you already know about, or a review of the SaaS tools you pay for.",
    }),
    // Older page, kept live but unlinked. Out of search results and the sitemap so it doesn't compete with the home page.
    robots: { index: false, follow: true },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
    return children;
}
