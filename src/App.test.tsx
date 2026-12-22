import { render, screen } from '@testing-library/react';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
import {  waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Character } from "./api";

const rick: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  gender: "Male",
  image: "https://example.com/rick.png",
  origin: { name: "Earth (C-137)" },
  location: { name: "Citadel of Ricks" },
};

const morty: Character = { ...rick, id: 2, name: "Morty Smith" };

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

function mockApi() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    const id = url.pathname.split("/").pop();

    if (id === "1" || id === "2") {
      const character = id === "1" ? rick : morty;
      return { ok: true, status: 200, json: async () => character };
    }

    const search = url.searchParams.get("name") ?? "";
    if (search === "unknown") return { ok: false, status: 404 };

    const page = url.searchParams.get("page");
    const results = search.includes("rick")
      ? [rick]
      : page === "2"
        ? [morty]
        : [rick, morty];

    return {
      ok: true,
      status: 200,
      json: async () => ({
        info: { count: results.length, pages: search ? 1 : 2, next: null, prev: null },
        results,
      }),
    };
  });
  vi.stubGlobal(
    "fetch",
    fetchMock,
  );
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("character catalog", () => {
  it("keeps pagination and search in the URL and resets to page one", async () => {
    const fetchMock = mockApi();
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByText("Rick Sanchez")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Page 2 of 2")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/?page=2");

    await user.type(screen.getByRole("searchbox", { name: "Search characters" }), "rIcK");
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent("/?search=rIcK"),
    );
    expect(await screen.findByText("Rick Sanchez")).toBeInTheDocument();
    expect(screen.queryByText("Page 2 of 2")).not.toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const searchRequest = fetchMock.mock.calls
      .map(([input]) => new URL(String(input)))
      .find((url) => url.searchParams.has("name"));
    expect(searchRequest?.searchParams.get("name")).toBe("rick");

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/");
  });

  it("opens and closes details while preserving the list query", async () => {
    mockApi();
    const user = userEvent.setup();
    renderApp("/?page=2&search=Rick");

    expect(await screen.findByRole("link", { name: "View Rick Sanchez" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "View Rick Sanchez" }));

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/characters/1?page=2&search=Rick",
    );
    expect(await screen.findByRole("heading", { name: "Rick Sanchez" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close character details" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/?page=2&search=Rick");
  });

  it("shows API errors, the About page, and the not-found route", async () => {
    mockApi();
    const { unmount } = renderApp("/?search=unknown");
    expect(
      await screen.findByText("No characters match that name. Try another search."),
    ).toBeInTheDocument();

    unmount();
    const aboutPage = renderApp("/about");
    expect(screen.getByRole("heading", { name: "About the catalog" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /RS School React course/ })).toHaveAttribute(
      "href",
      "https://rs.school/courses/reactjs",
    );

    aboutPage.unmount();
    renderApp("/not-a-real-page");
    expect(screen.getByRole("heading", { name: /wandered off/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to the catalog" })).toHaveAttribute("href", "/");
  });
});
