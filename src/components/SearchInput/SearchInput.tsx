import styles from "./SearchInput.module.css";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchInput({ value, onChange }: SearchInputProps) {
  return (
    <label className={styles.search}>
      <span className={styles.icon} aria-hidden="true">
        ⌕
      </span>
      <span className={styles.visuallyHidden}>Search characters</span>
      <input
        type="search"
        placeholder="Search by name..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          className={styles.clear}
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          ×
        </button>
      )}
    </label>
  );
}
