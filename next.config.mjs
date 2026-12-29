/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Keep deep links on primestrideai.com. Each document uses the same
    // absolute asset base so nested routes can load the exporter and map.
    return {
      beforeFiles: [
        // Unlisted survey. Separate LINE previews for the film and questionnaire.
        ...["/feedback", "/zh/feedback", "/en/feedback"].flatMap((path) =>
          [path, path + "/video"].map((source) => ({
            source, destination: source.endsWith("/video")
              ? "/engineering-feedback/video.html"
              : "/engineering-feedback/index.html",
          })),
        ),
        { source: "/guess", destination: "/time-machine/guess.html" },
        { source: "/zh/time-machine/guess", destination: "/time-machine/guess.html" },
        { source: "/zh/time-machine", destination: "/time-machine/index.html" },
        { source: "/zh/time-machine/pro", destination: "/time-machine/pro.html" },
        // Keep events in the original Time Machine analytics project.
        ...["script.js", "view", "event"].map((file) => ({
          source: "/time-machine/metrics/" + file,
          destination: "https://primestride-time-machine.vercel.app/_vercel/insights/" + file,
        })),
      ],
    };
  },
  async redirects() {
    return [
      {
        source: "/:locale(en|zh)/ai-zhanggui/:path*",
        destination: "/:locale/stridebrain/:path*",
        permanent: true,
      },
      {
        source: "/ai-zhanggui/:path*",
        destination: "/en/stridebrain/:path*",
        permanent: true,
      },
      {
        source: "/stridebrain/:path*",
        destination: "/en/stridebrain/:path*",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;
