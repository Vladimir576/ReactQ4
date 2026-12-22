import type { Character } from "../../api";
import CharacterCard from "../CharacterCard/CharacterCard";
import styles from "./CharacterList.module.css";

interface CharacterListProps {
  characters: Character[];
  count: number;
  loading: boolean;
  error: string;
}

export default function CharacterList({
  characters,
  count,
  loading,
  error,
}: CharacterListProps) {
  if (loading || error) {
    return (
      <section className={styles.panel}>
        <output className={styles.notice}>
          {loading ? "Loading characters..." : error}
        </output>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <div className={styles.heading}>
        <h2>Characters</h2>
        <span>{count} found</span>
      </div>
      {characters.length > 0 ? (
        <div className={styles.list}>
          {characters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>No characters match that name. Try another search.</p>
      )}
    </section>
  );
}
