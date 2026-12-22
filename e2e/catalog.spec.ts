import { expect, test } from "@playwright/test";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  gender: "Male",
  image: "https://example.com/rick.png",
  origin: { name: "Earth (C-137)" },
  location: { name: "Citadel of Ricks" },
};

const morty = { ...rick, id: 2, name: "Morty Smith" };

test.beforeEach(async ({ page }) => {
  await page.route("https://rickandmortyapi.com/api/character**", async (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.split("/").pop();

    if (id === "1" || id === "2") {
      await route.fulfill({ json: id === "1" ? rick : morty });
      return;
    }

    const search = url.searchParams.get("name") ?? "";
    const pageNumber = url.searchParams.get("page");
    const searchResult = search.toLowerCase().includes("rick")
      ? [rick]
      : search.toLowerCase().includes("morty")
        ? [morty]
        : [rick, morty];
    const results = pageNumber === "2" && !search ? [morty] : searchResult;
    const totalPages = search ? 1 : 2;

    await route.fulfill({
      json: {
        info: {
          count: search ? results.length : 2,
          pages: totalPages,
          next: null,
          prev: null,
        },
        results,
      },
    });
  });
});

test("paginates the character list", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Rick Sanchez")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();

  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await expect(page.getByText("Morty Smith")).toBeVisible();
});

test("opens and closes a character detail", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View Rick Sanchez" }).click();

  await expect(page).toHaveURL(/characters\/1/);
  await expect(page.getByRole("heading", { name: "Rick Sanchez" })).toBeVisible();
  await page.getByRole("button", { name: "Close character details" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "View Rick Sanchez" })).toBeVisible();
});

test("searches characters and resets pagination", async ({ page }) => {
  await page.goto("/?page=2");
  await page.getByRole("searchbox", { name: "Search characters" }).fill("rIcK");

  await expect(page).toHaveURL(/search=rIcK/);
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByText("Rick Sanchez")).toBeVisible();
});

test("shows a not-found page and links back to the catalog", async ({ page }) => {
  await page.goto("/not-a-real-page");

  await expect(page.getByRole("heading", { name: /wandered off/ })).toBeVisible();
  await page.getByRole("link", { name: "Back to the catalog" }).click();
  await expect(page).toHaveURL("/");
});
