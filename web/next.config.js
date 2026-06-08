const nextConfig = {
  async redirects() {
    return [
      { source: "/docs.html", destination: "/docs", permanent: true },
      { source: "/dashboard.html", destination: "/dashboard", permanent: true },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
    ];
  },
};

module.exports = nextConfig;

