export default {
  outputFileTracingIncludes: {
    "/og/*": ["./public/art/*.svg", "./public/prize.webp"],
  },
  devIndicators: false,
  experimental: { cpus: 2 },
  poweredByHeader: false,
  async headers() {
    const cache = (source, value) => ({
      source,
      headers: [{ key: "Cache-Control", value }],
    });
    return [
      cache("/art/:file*", "public, max-age=86400"),
      cache("/prize.webp", "public, max-age=86400"),
      // Nazwy przesłanych plików są losowe, więc treść się nie zmienia.
      cache("/uploads/:file*", "public, max-age=31536000, immutable"),
    ];
  },
};
