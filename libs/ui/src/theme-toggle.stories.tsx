import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeToggle } from "./theme-toggle";

const meta = {
  title: "Компоненти/ThemeToggle",
  component: ThemeToggle,
  args: {
    theme: "system",
    next: "/projects",
    csrf: "guest.demo",
    action: async () => {},
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const System: Story = {};

export const Light: Story = { args: { theme: "light" } };

export const Dark: Story = { args: { theme: "dark" } };
