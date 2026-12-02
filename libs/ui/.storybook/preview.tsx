import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import "../../../apps/web/app/globals.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    backgrounds: {
      options: {
        light: { name: "Світла", value: "#fbf7f2" },
        dark: { name: "Темна", value: "#16120f" },
      },
    },
  },
  globalTypes: {
    theme: {
      description: "Тема оформлення",
      toolbar: {
        title: "Тема",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Світла" },
          { value: "dark", title: "Темна" },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      description: "Акцентний колір",
      toolbar: {
        title: "Акцент",
        icon: "paintbrush",
        items: [
          { value: "#e8572a", title: "Помаранчевий" },
          { value: "#2458a6", title: "Синій" },
          { value: "#16704a", title: "Зелений" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    accent: "#e8572a",
  },
  decorators: [
    (Story, context) => {
      const theme = String(context.globals.theme ?? "light");
      const accent = String(context.globals.accent ?? "#e8572a");
      useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.setProperty("--accent", accent);
        document.body.style.background = "var(--bg)";
        document.body.style.color = "var(--text)";
      }, [theme, accent]);
      return (
        <div className="wrap" style={{ padding: "2rem 0" }}>
          <Story />
        </div>
      );
    },
  ],
};

export default preview;
