import type { Metadata } from "next";
import Link from "next/link";

// Replaces Next's default 404, whose white background left its light text unreadable inside the dark layout.
export const metadata: Metadata = {
    title: "Page not found | Sud0ops",
    description: "This page doesn't exist on sud0ops.com.",
    // Don't inherit the home page's canonical URL.
    alternates: { canonical: null },
};

export default function NotFound() {
    return (
        <section className="bg-brand-black">
            <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 pt-[120px] pb-32 sm:px-6">
                <p className="font-mono text-xs text-slate-400">404 / not found</p>
                <h1 className="font-heading text-page-title font-extrabold">
                    This page <span className="mark-amber my-1.5">isn’t here.</span>
                </h1>
                <p className="max-w-lg text-lg leading-relaxed text-slate-300">
                    The link may be old, or the address may have a typo. Try the home page, or email me if you were looking for something specific.
                </p>
                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/"
                        className="inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-accent px-6 font-bold text-brand-black transition-transform hover:-translate-y-0.5"
                    >
                        Back to the home page <span aria-hidden="true">→</span>
                    </Link>
                    <a
                        href="mailto:alex@sud0ops.com"
                        className="inline-flex min-h-12 items-center rounded-full border-2 border-slate-700 px-6 font-bold text-brand-paper transition-colors hover:border-brand-accent"
                    >
                        alex@sud0ops.com
                    </a>
                </div>
            </div>
        </section>
    );
}
