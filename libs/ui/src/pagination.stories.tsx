import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination } from "./pagination";

const meta = {
  title: "Компоненти/Pagination",
  component: Pagination,
  args: {
    page: 3,
    perPage: 9,
    total: 108,
    totalPages: 12,
    basePath: "/projects",
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Middle: Story = {};

export const First: Story = { args: { page: 1 } };

export const Last: Story = { args: { page: 12 } };

export const WithFilters: Story = {
  args: { page: 2, params: { search: "typescript", tag: "Next.js" } },
};
