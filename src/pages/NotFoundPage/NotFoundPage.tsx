import { Link } from "react-router-dom";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Page not found</p>
      <h1>Looks like this page wandered off.</h1>
      <p>The address may be wrong, or the page may no longer be here.</p>
      <Link className={styles.homeLink} to="/">
        Back to the catalog
      </Link>
    </section>
  );
}
