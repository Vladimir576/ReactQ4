import { Link, useLocation } from "react-router-dom";
import type { Character } from "../../api";
import styles from "./CharacterCard.module.css";

interface CharacterCardProps {
  character: Character;
}

export default function CharacterCard({ character }: CharacterCardProps) {
  const location = useLocation();

  return (
    <Link
      className={styles.card}
      to={{ pathname: `/characters/${character.id}`, search: location.search }}
      aria-label={`View ${character.name}`}
    >
      <img src={character.image} alt="" />
      <span className={styles.copy}>
        <strong>{character.name}</strong>
        <span>{character.species}</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
    </Link>
  );
}
