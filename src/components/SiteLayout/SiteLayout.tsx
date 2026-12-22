import { Link, NavLink, Outlet } from "react-router-dom";
import styles from "./SiteLayout.module.css";

export default function SiteLayout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          <span className={styles.brandMark} aria-hidden="true">
            C
          </span>
          <span>Character Catalog</span>
        </Link>
        <nav className={styles.navigation} aria-label="Main navigation">
          <NavLink end to="/">
            Catalog
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>A little directory of familiar faces.</footer>
    </div>
  );
}
