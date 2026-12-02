import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Project } from "@portfolio/contracts";
import { ProjectCard } from "./project-card";

const project: Project = {
  id: 1,
  title: "Bun Portfolio",
  slug: "bun-portfolio",
  description: "Портфоліо-сайт із серверним рендерингом, SQLite та JWT-сесіями.",
  url: "https://example.com",
  repo_url: "https://github.com/example/portfolio",
  image: null,
  tags: ["TypeScript", "NestJS", "Prisma", "Next.js"],
  featured: true,
  is_active: true,
  sort_order: 1,
  created_at: "2026-01-10 12:00:00",
  updated_at: "2026-02-01 09:30:00",
};

const meta = {
  title: "Компоненти/ProjectCard",
  component: ProjectCard,
  args: { project },
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Featured: Story = {};

export const WithoutImage: Story = {
  args: {
    project: { ...project, featured: false, image: null, tags: ["SQLite", "API"] },
  },
};

export const LongContent: Story = {
  args: {
    project: {
      ...project,
      title: "Дуже довга назва проєкту для перевірки перенесення рядків у картці",
      description:
        "Довгий опис проєкту, який перевіряє, як картка поводиться з кількома рядками тексту та не ламає сітку на мобільних екранах.",
      tags: ["TypeScript", "React", "Next.js", "Prisma", "SQLite", "Zod"],
    },
  },
};
