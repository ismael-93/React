import { useState, useEffect, useCallback, useMemo, createContext } from "react";
import { Outlet, useNavigate } from "react-router";
import Banner from "./Banner";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import Sidebardroite from "./Sidebardroite";
import styles from "./Layout.module.css";

export const UtilisateurContext = createContext(null);

export default function Layout() {
  const [recherche, setRecherche] = useState("");
  const navigate = useNavigate();

  const [utilisateur, setUtilisateur] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("utilisateur"));
    } catch {
      return null;
    }
  });

  // ---------- PANIER ----------
  // Au départ : on relit le panier sauvegardé, sinon tableau vide
  const [panier, setPanier] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("panier")) ?? [];
    } catch {
      return [];
    }
  });

  // À chaque changement du panier : on le sauvegarde
  useEffect(() => {
    localStorage.setItem("panier", JSON.stringify(panier));
  }, [panier]);

  // Ajouter un produit (ou +1 s'il est déjà dedans)
  const ajouterAuPanier = useCallback((produit) => {
    setPanier((actuel) => {
      const existant = actuel.find((l) => l.id === produit.id);
      if (existant) {
        return actuel.map((l) =>
          l.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l
        );
      }
      return [
        ...actuel,
        { id: produit.id, nom: produit.nom, prix: Number(produit.prix), quantite: 1 },
      ];
    });
  }, []);

  // Retirer 1 (la ligne disparaît quand elle arrive à 0)
  const retirerDuPanier = useCallback((id) => {
    setPanier((actuel) =>
      actuel.flatMap((l) => {
        if (l.id !== id) return [l];
        return l.quantite > 1 ? [{ ...l, quantite: l.quantite - 1 }] : [];
      })
    );
  }, []);

  const viderPanier = useCallback(() => setPanier([]), []);
  // -----------------------------

  const deconnexion = useCallback(() => {
    localStorage.removeItem("utilisateur");
    setUtilisateur(null);
    navigate("/connexion");
  }, [navigate]);

  // Ce que les pages (via <Outlet>) peuvent lire
  const contexte = useMemo(
    () => ({ recherche, utilisateur, setUtilisateur, ajouterAuPanier }),
    [recherche, utilisateur, ajouterAuPanier]
  );

  return (
    <UtilisateurContext.Provider value={utilisateur}>
      <div className={styles.layout}>
        <div style={{ gridArea: "banner" }}>
          <Banner
            recherche={recherche}
            setRecherche={setRecherche}
            utilisateur={utilisateur}
            deconnexion={deconnexion}
          />
        </div>

        <div style={{ gridArea: "sidebar" }}>
          <Sidebar />
        </div>

        <main style={{ gridArea: "content" }}>
          <Outlet context={contexte} />
        </main>

        <div style={{ gridArea: "right" }}>
          <Sidebardroite
            panier={panier}
            ajouter={ajouterAuPanier}
            retirer={retirerDuPanier}
            vider={viderPanier}
          />
        </div>

        <div style={{ gridArea: "footer" }}>
          <Footer />
        </div>
      </div>
    </UtilisateurContext.Provider>
  );
}