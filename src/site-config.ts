export const SiteConfig = {
  title: "SeoFix",
  description:
    "Automatically audit your website, detect SEO issues, and generate fixes and optimized content to improve traffic and rankings.",
  prodUrl: "https://seofix.io",
  appId: "seofix",
  domain: "seofix.io",
  appIcon: "/images/icon.png",
  company: {
    name: "SEOfix",
    address: "Made with care by Thomas Blanchard",
  },
  brand: {
    primary: "#7e22ce", // You can adjust this to your brand color
  },
  team: {
    image: "",
    website: "https://www.linkedin.com/in/thomas-blanchard-199151107",
    twitter: "",
    name: "Thomas Blanchard",
  },
  features: {
    /**
     * If enable, you need to specify the logic of upload here : src/features/images/uploadImageAction.tsx
     * You can use Vercel Blob Storage : https://vercel.com/docs/storage/vercel-blob
     * Or you can use Cloudflare R2 : https://mlv.sh/cloudflare-r2-tutorial
     * Or you can use AWS S3 : https://mlv.sh/aws-s3-tutorial
     */
    enableImageUpload: false as boolean,
    /**
     * If enable, the user will be redirected to `/orgs` when he visits the landing page at `/`
     * The logic is located in middleware.ts
     */
    enableLandingRedirection: false as boolean,
  },
};
