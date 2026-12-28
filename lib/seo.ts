export const base = new URL(process.env.AUTH_URL || "http://localhost:3000")
  .origin;
export const canIndex =
  process.env.NODE_ENV === "production" &&
  process.env.VERCEL_ENV !== "preview" &&
  base.startsWith("https://") &&
  !/localhost|127\.0\.0\.1/.test(base);
