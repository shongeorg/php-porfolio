import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeleteDialog } from "./delete-dialog";

const meta = {
  title: "Форми/DeleteDialog",
  component: DeleteDialog,
  args: {
    id: 1,
    title: "Bun Portfolio",
    csrf: "csrf.demo",
    action: async () => ({}),
  },
} satisfies Meta<typeof DeleteDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
