import { memo } from "react";
import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <p>© 2026 Ma boutique. Tous droits réservés.</p>
    </footer>
  );
}

export default memo(Footer);