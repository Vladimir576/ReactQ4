import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getCharacter, type Character } from "../../api";
import styles from "./CharacterDetails.module.css";

export default function CharacterDetails() {
  const { characterId = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getCharacter(characterId, controller.signal)
      .then(setCharacter)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Something went wrong.",
          );
        }
      });

    return () => controller.abort();
  }, [characterId]);

  return (
    <section className={styles.panel}>
      <button
        className={styles.close}
        type="button"
        aria-label="Close character details"
        onClick={() => navigate({ pathname: "/", search: location.search })}
      >
        ×
      </button>

      {error ? (
        <output className={styles.notice}>{error}</output>
      ) : character ? (
        <CharacterInfo character={character} />
      ) : (
        <output className={styles.notice}>Loading details...</output>
      )}
    </section>
  );
}

function CharacterInfo({ character }: { character: Character }) {
  const statusClass =
    character.status.toLowerCase() === "alive"
      ? styles.alive
      : character.status.toLowerCase() === "dead"
        ? styles.dead
        : "";

  return (
    <>
      <img className={styles.image} src={character.image} alt={character.name} />
      <p className={styles.eyebrow}>Character file</p>
      <h2>{character.name}</h2>
      <p className={styles.status}>
        <span className={`${styles.statusDot} ${statusClass}`} />
        {character.status} · {character.species}
      </p>
      <dl className={styles.facts}>
        <div>
          <dt>Gender</dt>
          <dd>{character.gender}</dd>
        </div>
        <div>
          <dt>Origin</dt>
          <dd>{character.origin.name}</dd>
        </div>
        <div>
          <dt>Last seen</dt>
          <dd>{character.location.name}</dd>
        </div>
      </dl>
    </>
  );
}
