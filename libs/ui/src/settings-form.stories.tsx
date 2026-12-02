import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsForm } from "./settings-form";

const values: Record<string, string> = {
  site_title: "Bun Portfolio",
  site_tagline: "Портфоліо на NestJS + Next.js",
  site_description: "Навчальний портфоліо-сайт із NestJS, Prisma, SQLite та Next.js.",
  owner_name: "Олександр",
  owner_role: "Full-stack розробник",
  about_text: "Будую API та інтерфейси на TypeScript.",
  contact_email: "hello@example.com",
  github_username: "octocat",
  github_location: "Київ, Україна",
  theme: "system",
  accent: "#e8572a",
};

const meta = {
  title: "Форми/SettingsForm",
  component: SettingsForm,
  args: {
    values,
    csrf: "csrf.demo",
    action: async () => ({}),
  },
} satisfies Meta<typeof SettingsForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithErrors: Story = {
  args: {
    action: async () => ({ errors: ["Назва сайту не може бути порожньою."] }),
  },
};
