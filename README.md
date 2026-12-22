# Caftan Lati — Carte de visite digitale NFC (Popcard)

Carte de visite NFC de **Caftan Lati, location de caftans à Rabat**, construite sur la même base que la carte de Maître Larbi Lotfi.
Site statique d'une seule page, simple et léger (React · TypeScript · Vite · Tailwind CSS 4 · Framer Motion), sans 3D, sans backend, prêt pour Vercel.

| | |
|---|---|
| Identité | Rose poudré & framboise, fond clair. Titres en Cormorant Garamond, interface en Manrope / Inter |
| Contenu | Emblème + nom + actions (Enregistrer le contact, Appeler, WhatsApp, Itinéraire, Instagram) · services · adresse, itinéraire et numéros |

---

## 1. Développement

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # vérification des types + build de production dans dist/
npm run preview      # sert dist/ en local (test sur téléphone via l'IP du réseau local)
```

Node ≥ 22.6 requis.

### Structure

```
src/
  config/
    business.ts        ← TOUTES les données client (seul fichier à modifier)
    types.ts           ← schéma de configuration (documenté)
  components/
    Hero.tsx                   haut de page : emblème, « Caftan Lati », slogan, actions
    ContactActions.tsx         « Enregistrer le contact » + Appeler / WhatsApp / Itinéraire / Instagram
    ServicesSection.tsx        cartes de services (WhatsApp ou story Instagram) + carte « Un caftan vous plaît ? »
    LocationSection.tsx        adresse, itinéraire Google Maps, copier l'adresse, numéros
    ShareModal.tsx · StickyContact.tsx
  lib/vcard.ts                 générateur vCard 3.0 (photo incluse au build)
  lib/cardPdf.ts               carte PDF 85,6 × 54 mm (recto), liens cliquables
scripts/render-assets.mjs      régénère l'image de partage et l'icône
```

---

## 2. Informations et choix du client

Source : le profil Instagram [@caftan.lati.location](https://www.instagram.com/caftan.lati.location/) (nom, deux numéros, adresse, lien Google Maps et titres des stories à la une). Tout est dans `src/config/business.ts`.

- **WhatsApp** : premier numéro (`212664689754`), confirmé par le client.
- **Logo** : aucun logo. L'emblème caftan (`src/components/ui/BrandMark.tsx`) sert d'avatar.
- **Tarifs** : non affichés, à la demande du client.
- **Services** : les 5 cartes reprennent les stories « Modèles dispo », « Prise de RDV », « Retour clients » et « Infos ».
- **E-mail, site web** : non renseignés. Ils apparaissent automatiquement dès qu'ils sont ajoutés.

---

## 3. Personnalisation (white-label)

Tout ce qui est propre au client est dans **`src/config/business.ts`**. Les composants ne contiennent aucune donnée client en dur.

| Clé | Rôle |
|---|---|
| `company` | Nom, activité, slogan, ligne au-dessus du titre (`eyebrow`) |
| `logo` | Fichiers `src` / `srcOnDark` optionnels. Sinon, logo typographique (sceau + wordmark Cormorant) |
| `profile` | Civilité (optionnelle), prénom, nom, fonction, `photo` (avatar) et `photoJpeg` (photo de la vCard) |
| `contact` | Téléphone (E.164 + affichage), 2e numéro (`phone2`), WhatsApp, et en option e-mail, site, adresse, lien Google Maps (`mapsUrl`) |
| `theme` | Palette : `background` (fond), `soft` (rose pâle), `primary` (framboise : boutons, icônes), `primaryDark`, `rose` (décor), `ink` (texte) |
| `categories` | Services : titre, description, icône, lien (Instagram) ou message WhatsApp ; carte finale `cta` |
| `office` | Photo de la boutique (optionnelle, section adresse) |
| `quote` | Bouton « Prendre rendez-vous » et message WhatsApp pré-rempli |
| `share` | `canonicalUrl` (optionnel), titre/texte de partage |
| `social` | Liens sociaux (Instagram renseigné). Ils apparaissent dans les actions rapides |
| `seo` | Titre et description de la page |
| `popcard` | Mention « Powered by Popcard » |

**Contraste :** `rose` est décoratif. Le texte d'accent utilise `primary` (framboise, contraste AA sur blanc).

### Régénérer les images (couleurs, logo, photo)

```bash
npm run render:assets       # utilise Chrome installé
```

Produit `og-image.jpg` (aperçu de lien WhatsApp/Instagram) et `apple-touch-icon.png` dans `public/brand/`.
Mettre aussi à jour `public/favicon.svg` si l'emblème ou les couleurs changent.

---

## 4. Déploiement sur Vercel

1. Pousser le projet sur un dépôt Git (GitHub/GitLab/Bitbucket).
2. vercel.com : **Add New → Project → Import**. Vite est détecté ; `vercel.json` définit déjà le build, le dossier de sortie, le cache et le type `text/vcard` de `/contact.vcf`.
3. Déployer. Optionnel : **Settings → Domains** pour un domaine personnalisé, puis renseigner `share.canonicalUrl`.

En ligne de commande : `npm i -g vercel && vercel --prod`.

La vCard est générée au build depuis `business.ts` (`dist/contact.vcf`), avec les deux numéros et l'adresse : elle correspond toujours à la configuration.

---

## 5. Programmer la carte NFC

1. Cartes NTAG213/215/216 (compatibles iPhone et Android).
2. Application **NFC Tools** (iOS / Android).
3. **Écrire → Ajouter un enregistrement → URL/URI** → saisir l'**URL de production finale** (`https://…`).
4. Écrire, puis tester sur iPhone (lecture automatique dès l'iPhone XS, écran déverrouillé) et sur Android (NFC activé).
5. Optionnel : **verrouiller** la puce (irréversible), seulement après validation de l'URL finale.

Astuce : encoder une URL que vous maîtrisez dans la durée (domaine propre ou redirection) pour pouvoir changer la destination sans reprogrammer les cartes.

Le QR code du site (verso de la carte et « Partager ») pointe vers la même URL, pour les téléphones sans NFC.

---

## 6. Choix techniques

- **Simple et rapide** : pas de 3D ni de WebGL. Le site s'affiche immédiatement, même sur un téléphone d'entrée de gamme.
- **Accessibilité** : `prefers-reduced-motion` respecté, toasts `aria-live`, modale de partage avec gestion du focus et Échap.
- **vCard** : version 3.0 avec les deux numéros, l’adresse et le profil Instagram (photo JPEG si `profile.photoJpeg` est renseigné). Sur iOS, `/contact.vcf` ouvre la fiche native « Ajouter le contact » ; ailleurs, le fichier est téléchargé.
