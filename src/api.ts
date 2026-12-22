export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
}

export interface CharacterPage {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

const API_URL = "https://rickandmortyapi.com/api/character";

export async function getCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterPage> {
  const params = new URLSearchParams({ page: String(page) });
  const normalizedSearch = search.trim().toLowerCase();
  if (normalizedSearch) params.set("name", normalizedSearch);

  const response = await fetch(`${API_URL}/?${params}`, { signal });
  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }
  if (!response.ok) {
    throw new Error("Could not load characters.");
  }

  return (await response.json()) as CharacterPage;
}

export async function getCharacter(id: string, signal: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) throw new Error("Could not load this character.");
  return (await response.json()) as Character;
}
