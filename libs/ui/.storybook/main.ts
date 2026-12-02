import path from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";

const root = process.cwd();

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  viteFinal: async (viteConfig) => {
    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string> | undefined),
      "@portfolio/contracts": path.join(root, "libs/contracts/src/index.ts"),
      "@portfolio/utils": path.join(root, "libs/utils/src/index.ts"),
      "@portfolio/ui": path.join(root, "libs/ui/src/index.ts"),
    };
    return viteConfig;
  },
};

export default config;
