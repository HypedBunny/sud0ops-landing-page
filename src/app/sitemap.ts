import type { MetadataRoute } from "next";
import { FOUNDER_PHOTO_URL, hasFounderPhoto } from "@/lib/founder";
import { getPosts, postUrl } from "@/lib/blog";

// Lists every indexable page, including /clients, which the home page does not link to.
// /services and /consulting are older pages kept live but unlinked and noindex, so they are left out.
const pages = ["", "/about-founder", "/blog", "/clients"];

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        ...pages.map((path) => ({
            url: `https://sud0ops.com${path}`,
            priority: path === "" || path === "/about-founder" ? 1 : 0.7,
            // Image sitemap entry so the headshot is indexed against the founder page.
            ...(path === "/about-founder" && hasFounderPhoto && { images: [FOUNDER_PHOTO_URL] }),
        })),
        ...getPosts().map((post) => ({ url: postUrl(post.slug), lastModified: post.date, priority: 0.6 })),
    ];
}
