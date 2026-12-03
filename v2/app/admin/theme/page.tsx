/**
 * Theme page — read-only display of the 4 colour environments.
 * Colours are defined in styles/tokens.css and cannot be changed at runtime.
 */
export default function AdminThemePage() {
  const environments = [
    {
      name: "Deep Ocean",
      section: "Contact",
      tokens: [
        { name: "--contact-bg", value: "#0a0f1e" },
        { name: "--contact-ice", value: "#e8f4fd" },
        { name: "--contact-wave", value: "#1a4f7a" },
      ],
    },
    {
      name: "Night Forest",
      section: "About",
      tokens: [
        { name: "--about-bg", value: "#0d1f0d" },
        { name: "--about-sage", value: "#7ea87e" },
        { name: "--about-chalk", value: "#f0ede8" },
      ],
    },
    {
      name: "Solar Flare",
      section: "Projects",
      tokens: [
        { name: "--projects-bg", value: "#1a0a00" },
        { name: "--projects-ember", value: "#e06030" },
        { name: "--projects-gold", value: "#f0c060" },
      ],
    },
    {
      name: "Void",
      section: "Hero",
      tokens: [
        { name: "--hero-bg", value: "#080a0f" },
        { name: "--hero-chalk", value: "#e8e8e0" },
        { name: "--hero-accent", value: "#4a90d9" },
      ],
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">Colour Environments</h1>
      <p className="text-sm opacity-50 mb-8">
        These colour tokens are defined in <code className="font-mono text-xs">styles/tokens.css</code> and cannot be changed at runtime. Update the CSS file and redeploy to change colours.
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {environments.map((env) => (
          <div key={env.name} className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-semibold mb-0.5">{env.name}</h2>
            <p className="text-xs opacity-40 mb-4">Applied to: {env.section} section</p>
            <ul className="flex flex-col gap-2">
              {env.tokens.map((token) => (
                <li key={token.name} className="flex items-center gap-3">
                  <span
                    className="w-6 h-6 rounded border border-white/20 shrink-0"
                    style={{ background: token.value }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs opacity-60">{token.name}</span>
                  <span className="font-mono text-xs opacity-40">{token.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
