import { memo, useMemo } from "react";
import styles from "./Sidebardroite.module.css";

function Sidebardroite({ panier, ajouter, retirer, vider }) {
  // useMemo : recalculé seulement quand le panier change
  const nombreArticles = useMemo(
    () => panier.reduce((somme, l) => somme + l.quantite, 0),
    [panier]
  );
  const total = useMemo(
    () => panier.reduce((somme, l) => somme + l.prix * l.quantite, 0),
    [panier]
  );

  return (
    <aside className={styles.rightColumn}>
      <h2>Panier</h2>

      {panier.length === 0 ? (
        <p>Ton panier est vide.</p>
      ) : (
        <>
          <ul className={styles.lignes}>
            {panier.map((l) => (
              <li key={l.id} className={styles.ligne}>
                <span>{l.nom}</span>
                <div className={styles.quantite}>
                  <button type="button" onClick={() => retirer(l.id)}>−</button>
                  <span>{l.quantite}</span>
                  <button type="button" onClick={() => ajouter(l)}>+</button>
                </div>
                <span>{(l.prix * l.quantite).toFixed(2)} €</span>
              </li>
            ))}
          </ul>

          <p>{nombreArticles} article(s)</p>
          <p className={styles.total}>Total : {total.toFixed(2)} €</p>
          <button type="button" className={styles.vider} onClick={vider}>
            Vider le panier
          </button>
        </>
      )}
    </aside>
  );
}

export default memo(Sidebardroite);