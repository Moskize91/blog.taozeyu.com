module.exports = {
  content: ["./quartz/components/pages/Content.tsx"],
  safelist: ["prose"],
  corePlugins: { preflight: false },
  plugins: [require("@tailwindcss/typography")],
}
