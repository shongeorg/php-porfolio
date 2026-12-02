import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginForm } from "./login-form";

const meta = {
  title: "Форми/LoginForm",
  component: LoginForm,
  args: {
    csrf: "guest.demo",
    next: "/admin",
    action: async () => ({}),
  },
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: {
    action: async () => ({ message: "Невірний логін або пароль." }),
  },
};
