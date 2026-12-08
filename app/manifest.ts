import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: "EMEVEND | Buy and Sell Cars",
        short_name: "EMEVEND",
        description: "Discover cars, compare vehicles, and connect with sellers on EMEVEND.",
        start_url: "/dashboard",
        scope: "/",
        display: "standalone",
        background_color: "#F6F9FC",
        theme_color: "#1491FF",
        icons: [
            {
                src: "/favicon.ico",
                sizes: "any",
                type: "image/x-icon",
                purpose: "any",
            },
        ],
    };
}
