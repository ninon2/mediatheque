import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { expect, test, vi } from "vitest";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("affiche le catalogue", async () => {
  renderApp("/catalogue");
  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  expect(screen.getByText("4 livres")).toBeInTheDocument();
});

test("filtre par genre et écrit le filtre dans l'URL", async () => {
  const { user, router } = renderApp("/catalogue");
  await screen.findByRole("heading", { name: "Dune" });

  await user.selectOptions(screen.getByLabelText("Genre"), "sf");

  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
  expect(router.state.location.search).toBe("?genre=sf");
});

test("relit le filtre depuis l'URL", async () => {
  renderApp("/catalogue?genre=sf&sort=-year");
  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.getByLabelText("Genre")).toHaveValue("sf");
  expect(screen.getByLabelText("Tri")).toHaveValue("-year");
  const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
  expect(titles).toEqual(["Dune", "Fondation"]);
});

test("erreur 500 : message et bouton Réessayer", async () => {
  server.use(http.get("*/api/books", () => HttpResponse.json({ error: "server_error" }, { status: 500 })));
  renderApp("/catalogue");
  expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger le catalogue.");
  expect(screen.getByRole("button", { name: "Réessayer" })).toBeInTheDocument();
});

test("fiche inexistante (404)", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  renderApp("/catalogue/999");
  expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
  expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
  // l'erreur s'affiche dans le layout : l'en-tête est toujours là
  expect(screen.getByRole("link", { name: "Médiathèque" })).toBeInTheDocument();
});
