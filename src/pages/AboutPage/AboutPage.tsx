import styles from "./AboutPage.module.css";

export default function AboutPage() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>A note about this project</p>
      <h1>About the catalog</h1>
      <p className={styles.description}>
        This small app is a practice project for React, TypeScript, and client-side routing.
        Character information comes from the Rick and Morty API.
      </p>

      <div className={styles.author}>
        <span className={styles.initial} aria-hidden="true">
          Y
        </span>
        <div>
          <h2>About me</h2>
          <p>Goldobin Vladimir. React student</p>
        </div>
      </div>

      <a
        className={styles.courseLink}
        href="https://rs.school/courses/reactjs"
        target="_blank"
        rel="noreferrer"
      >
        RS School React course <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}
