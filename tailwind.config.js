/*
 * Tokens oficiais EcoFit — fonte: docs/ecofit/DESIGN_TOKENS.md do repositório do front-end web.
 * Mesmos valores da web (`src/app/globals.css`), aqui no formato do Tailwind 3 (NativeWind 4).
 * Não adicionar cor, raio ou tipografia que não esteja nesse documento.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  /*
   * `app.json` fixa userInterfaceStyle em "light". O NativeWind recusa definir o esquema de cores
   * manualmente enquanto o dark mode for do tipo "media" (o padrão do Tailwind), e o app quebra com
   * "Cannot manually set color scheme". Com "class", quem manda é o esquema definido pelo app.
   */
  darkMode: "class",
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        "brand-yellow": "#fcfc30",
        "brand-blue": "#465fff",
        "blue-soft": "#e6eaff",
        background: "#f4f4f6",
        surface: "#ffffff",
        ink: { DEFAULT: "#1a1a1a", secondary: "#5f6368" },
        border: "#e2e3e7",
        warning: { bg: "#fff4e5", border: "#f5c177", text: "#8a5300" },
        error: { border: "#f1b4b4", text: "#b23b3b" },
      },
      /*
       * PENDÊNCIA REGISTRADA: o design usa Poppins (títulos) e Inter (texto). No React Native uma família
       * personalizada é UM arquivo por peso, e `font-bold` não escolhe o arquivo sozinho como no navegador —
       * o h1 do design, que mistura peso normal e bold na mesma linha, sairia todo no mesmo peso.
       * Enquanto as duas fontes não forem carregadas por peso, `font-display` e `font-sans` usam a fonte do
       * sistema, que respeita `font-normal`/`font-semibold`/`font-bold`. Cor, espaçamento, raio e tamanhos
       * são os do design. Receita para trocar: README, seção "Fontes".
       */
      fontFamily: {
        display: ["System"],
        sans: ["System"],
      },
      fontSize: {
        h2: "22px",
        h3: "15px",
        body: "14px",
        "body-sm": "13px",
        label: "12px",
        button: "13px",
      },
      borderRadius: { sm: "4px", md: "8px" },
    },
  },
  plugins: [],
};
