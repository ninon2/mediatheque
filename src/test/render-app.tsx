import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryRouter } from "react-router";
import App from "@/app/App";
import { createRoutes } from "@/app/router";
import type { User } from "@/features/auth";
import { useAuthStore } from "@/features/auth";

export function renderApp(url: string, { user }: { user?: User } = {}) {
  if (user) useAuthStore.setState({ user });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });
  render(<App queryClient={queryClient} router={router} />);
  return { router, queryClient, user: userEvent.setup() };
}
