import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AdminProject } from "@portfolio/contracts";
import { ProjectForm } from "./project-form";

const values = {
  title: "Bun Portfolio",
  slug: "bun-portfolio",
  description: "Портфоліо-сайт із серверним рендерингом, SQLite та JWT-сесіями.",
  url: "https://example.com",
  repo_url: "https://github.com/example/portfolio",
  image: "",
  tags: "TypeScript, NestJS, Prisma, Next.js",
  featured: true,
  is_active: true,
  sort_order: 1,
};

const project: AdminProject = {
  ...values,
  id: 1,
  created_at: "2026-01-10 12:00:00",
  updated_at: "2026-02-01 09:30:00",
};

const meta = {
  title: "Форми/ProjectForm",
  component: ProjectForm,
  args: {
    values,
    csrf: "csrf.demo",
    editing: null,
    action: async () => ({}),
  },
} satisfies Meta<typeof ProjectForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Edit: Story = { args: { editing: project } };

export const WithErrors: Story = {
  args: {
    editing: project,
    action: async () => ({
      errors: ["Вкажи назву проєкту.", "Демо-URL має починатися з http:// або https://."],
    }),
  },
};
