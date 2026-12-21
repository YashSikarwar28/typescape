import { defineConfig } from "vite";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = host ? "https://" + host : "";

export default defineConfig({
  define: {
    "import.meta.env.ENABLE_ANALYTICS": JSON.stringify(
      process.env.VERCEL_ENV === "production",
    ),
  },
  plugins: [
    {
      name: "social-preview",
      transformIndexHtml() {
        const image = origin + "/night-shift.jpg";
        return [
          { tag: "meta", attrs: { property: "og:image", content: image } },
          { tag: "meta", attrs: { name: "twitter:image", content: image } },
          ...(host
            ? [
                {
                  tag: "link",
                  attrs: { rel: "canonical", href: origin + "/" },
                },
                {
                  tag: "meta",
                  attrs: { property: "og:url", content: origin + "/" },
                },
              ]
            : []),
        ];
      },
    },
  ],
});
