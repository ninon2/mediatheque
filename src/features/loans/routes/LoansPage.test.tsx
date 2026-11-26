import { screen, within } from "@testing-library/react";
import { HttpResponse, delay, http } from "msw";
import { expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("retour optimiste : le livre disparaît avant la réponse du serveur", async () => {
  server.use(http.patch("*/api/books/:id", async () => {
    await delay("infinite");
    return HttpResponse.json({});
  }));
  const { user } = renderApp("/emprunts", { user: lea });
  const row = (await screen.findByRole("link", { name: "Fondation" })).closest("li")!;

  await user.click(within(row).getByRole("button", { name: "Rendre" }));

  expect(screen.queryByRole("link", { name: "Fondation" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "L'Étranger" })).toBeInTheDocument();
});

test("échec : le livre revient et un message s'affiche", async () => {
  server.use(http.patch("*/api/books/:id", () => HttpResponse.json({ error: "server_error" }, { status: 500 })));
  const { user } = renderApp("/emprunts", { user: lea });
  const row = (await screen.findByRole("link", { name: "Fondation" })).closest("li")!;

  await user.click(within(row).getByRole("button", { name: "Rendre" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Le retour a échoué : le livre est revenu dans la liste.");
  expect(await screen.findByRole("link", { name: "Fondation" })).toBeInTheDocument();
});

test("emprunter un livre depuis sa fiche", async () => {
  const { user } = renderApp("/catalogue/1", { user: lea });
  await user.click(await screen.findByRole("button", { name: "Emprunter" }));
  expect(await screen.findByText(/Vous avez emprunté ce livre : à rendre dans 21 jours\./)).toBeInTheDocument();
});
