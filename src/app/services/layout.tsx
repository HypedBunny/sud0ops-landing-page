import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
    ...pageMetadata({
        path: "/services",
        title: "Services | Sud0ops",
        description:
            "Workflow automation, tool integration, internal assistants, dashboards and process audits for small and growing businesses, from Sud0ops in Cape Town.",
    }),
    // Older page, kept live but unlinked. Out of search results and the sitemap so it doesn't compete with the home page.
    robots: { index: false, follow: true },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
    return children;
}
