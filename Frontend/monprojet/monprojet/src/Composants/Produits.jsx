import { useState, useEffect, useCallback, useMemo, useContext , memo } from "react";
import { Navigate, useOutletContext, useSearchParams } from "react-router";
import { UtilisateurContext } from "./Layout";
// memo : une carte ne se re-rend que si SON produit change
const CarteProduit = memo(function CarteProduit({ produit, onAjouter }) {
  return (
    <div className="carte-produit">
      <div className="carte-image"></div>
      <h3>{produit.nom}</h3>
      <p className="carte-prix">{produit.prix} €</p>
      <button type="button" onClick={() => onAjouter(produit)}>
        Ajouter au panier
      </button>
    </div>
  );
});

function Produits() {
  const [produits, setProduits] = useState([]);
  const [searchParams] = useSearchParams();
  const categorie = searchParams.get("categorie") ?? "";

  const contexte = useOutletContext();
  const recherche = contexte?.recherche ?? "";
  const ajouterAuPanier = contexte?.ajouterAuPanier;
  const utilisateur = useContext(UtilisateurContext);
  // useCallback : fonction stable, utilisable proprement dans les dépendances du useEffect
  const chargerProduits = useCallback(() => {
    const url = categorie
      ? `/api/produits?categorie=${encodeURIComponent(categorie)}`
      : "/api/produits";

    fetch(url)
      .then((res) => res.json())
      .then((data) => setProduits(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Erreur API :", err));
  }, [categorie]);

  useEffect(() => {
    if (!utilisateur) {
      setProduits([]);
      return;
    }
    chargerProduits();
  }, [utilisateur, chargerProduits]);

  // useMemo : le filtrage n'est refait que si la liste ou la recherche change
  // (avant le return conditionnel : un hook ne se place jamais après un return)
  const produitsFiltres = useMemo(() => {
    const terme = recherche.toLowerCase();
    return produits.filter((p) => p.nom.toLowerCase().includes(terme));
  }, [produits, recherche]);

  if (!utilisateur) {
    return <Navigate to="/connexion" replace />;
  }

  return (
    <div>
      {produitsFiltres.length === 0 && <p>Aucun produit trouvé.</p>}

      <div className="grille-produits">
        {produitsFiltres.map((p) => (
          <CarteProduit key={p.id} produit={p} onAjouter={ajouterAuPanier} />
        ))}
      </div>
    </div>
  );
}

export default Produits;