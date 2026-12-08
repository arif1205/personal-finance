import type { Config } from "tailwindcss";

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
	darkMode: ["class"],
	content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.ts"],
	theme: {
		extend: {
			fontFamily: {
				sans: ["var(--font-sans)", "system-ui", "sans-serif"],
			},
			colors: {
				background: token("background"),
				foreground: token("foreground"),
				card: token("card"),
				surface: {
					low: token("surface-container-low"),
					DEFAULT: token("surface-container"),
					high: token("surface-container-high"),
				},
				muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
				border: token("border"),
				input: token("input"),
				outline: token("outline"),
				ring: token("ring"),
				primary: {
					DEFAULT: token("primary"),
					foreground: token("primary-foreground"),
					container: token("primary-container"),
					"on-container": token("on-primary-container"),
				},
				secondary: {
					container: token("secondary-container"),
					"on-container": token("on-secondary-container"),
				},
				owed: {
					DEFAULT: token("owed"),
					container: token("owed-container"),
				},
				owe: {
					DEFAULT: token("owe"),
					container: token("owe-container"),
				},
				danger: {
					DEFAULT: token("danger"),
					container: token("danger-container"),
				},
			},
			borderRadius: {
				"3xl": "1.75rem",
				"2xl": "1.25rem",
				xl: "1rem",
				lg: "var(--radius)",
				md: "calc(var(--radius) - 4px)",
				sm: "calc(var(--radius) - 8px)",
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
