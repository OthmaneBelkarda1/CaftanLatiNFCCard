# Caftan Lati — Carte de visite digitale NFC (Popcard)

Carte de visite NFC de **Caftan Lati, location de caftans à Rabat**, construite sur la même base que la carte de Maître Larbi Lotfi.
Site statique d'une seule page (React · TypeScript · Vite · Tailwind CSS 4 · Three.js / React Three Fiber · Framer Motion), sans backend, prêt pour Vercel.

| | |
|---|---|
| Identité | Bordeaux & or : velours profond, fils d'or, ivoire. Titres en Cormorant Garamond, interface en Manrope / Inter |
| Pièce 3D | Caftan en velours rouge sur mannequin, procédural (0 octet de modèle) : broderies d’or en relief peintes en code (arabesques), boutons (aakad), ceinture tissée (mdamma), col en V, collier de perles rouges. Il tourne et suit le doigt ou la souris |
| Contenu | Animation 3D + profil et actions (Enregistrer le contact, Appeler, WhatsApp, Itinéraire, Instagram) · carte de visite · services · localisation Google Maps |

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
    PremiumHero.tsx            hero : logo, scène 3D, « Caftan Lati / LOCATION · RABAT », actions
    HeroVisual.tsx             poster + scène WebGL chargée à la demande, repli, pause hors écran
    three/CaftanScene.tsx      caftan procédural sur mannequin, brocart, or métallique, éclairage studio
    InteractiveBusinessCard.tsx  carte CSS 3D : recto laque & or, verso ivoire (emblème + QR)
    ContactActions.tsx         emblème + « Enregistrer le contact » + Appeler / WhatsApp / Itinéraire / Instagram
    ServicesSection.tsx        cartes de services (WhatsApp ou story Instagram) + carte « Un caftan vous plaît ? »
    LocationSection.tsx        adresse + itinéraire Google Maps + copier l'adresse
    ShareModal.tsx · StickyContact.tsx
  lib/vcard.ts                 générateur vCard 3.0 (photo incluse au build)
  lib/cardPdf.ts               carte PDF 85,6 × 54 mm (recto), liens cliquables
scripts/render-assets.mjs      régénère poster 3D / image de partage / icône
```

---

## 2. Informations et choix du client

Source : le profil Instagram [@caftan.lati.location](https://www.instagram.com/caftan.lati.location/) (nom, deux numéros, adresse, lien Google Maps et titres des stories à la une). Tout est dans `src/config/business.ts`.

- **WhatsApp** : premier numéro (`212664689754`), confirmé par le client.
- **Logo** : aucun logo. L'emblème caftan doré (`src/components/ui/BrandMark.tsx`) sert d'avatar et de marque sur la carte.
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
| `theme` | Palette (midnight, navy, accent or, accentLight champagne, pearl ivoire, royal bordeaux, ink) appliquée partout, y compris à l'éclairage 3D |
| `hero` | Objet 3D (`'caftan'` ou `'none'`), poster, couleur du tissu (`materialColor`) et des ornements (`trimColor`), libellés du décor |
| `categories` | Services : titre, description, icône, lien (Instagram) ou message WhatsApp ; filtres optionnels (`groups`) ; carte finale `cta` |
| `office` | Photo de la boutique (optionnelle, section localisation) |
| `quote` | Bouton « Prendre rendez-vous » et message WhatsApp pré-rempli |
| `share` | `canonicalUrl` (optionnel), titre/texte de partage |
| `social` | Liens sociaux (Instagram renseigné). Ils apparaissent dans les actions rapides |
| `seo` | Titre et description de la page |
| `popcard` | Mention « Powered by Popcard » |

**Contraste :** l'or (`accent`) est décoratif. Sur fond clair, le texte d'accent utilise `royal` (bordeaux, contraste AA).

### Régénérer les images (couleurs, logo, 3D, photo)

```bash
npm run dev                 # terminal 1
npm run render:assets       # terminal 2 (utilise Chrome installé)
```

Produit `public/brand/caftan-poster.webp` (+ 640 px), `og-image.jpg` (aperçu de lien WhatsApp/Instagram avec le caftan 3D) et `apple-touch-icon.png`.
Mettre aussi à jour `public/favicon.svg` si l'emblème change.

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

- **Balance 3D procédurale** : socle en laque noire (lathe), colonne et fléau dorés (lathe + tube), plateaux avec rebord réel, chaînes. Matériau `MeshPhysicalMaterial` métallique (metalness 1, clearcoat) éclairé par un environnement studio cuit une fois en PMREM (aucun HDR téléchargé). Le fléau oscille doucement et penche vers le pointeur ; les plateaux restent d'aplomb.
- **Performance mobile** : le poster (rendu de la même scène) s'affiche instantanément ; WebGL se charge à la première interaction ou après 5 s, puis apparaît en fondu. DPR plafonné à 1,75 sur mobile, abaissé si les FPS chutent ; rendu en pause hors écran.
- **Repli** : sans WebGL, le poster reste (avec un flottement CSS). Les actions de contact ne dépendent jamais des animations.
- **Accessibilité** : `prefers-reduced-motion` respecté, carte utilisable au clavier, toasts `aria-live`, modale de partage avec gestion du focus et Échap.
- **vCard** : version 3.0 avec les deux numéros, l’adresse et le profil Instagram (photo JPEG si `profile.photoJpeg` est renseigné). Sur iOS, `/contact.vcf` ouvre la fiche native « Ajouter le contact » ; ailleurs, le fichier est téléchargé.

### Route de développement

`/?render=poster` (serveur de dev uniquement, exclue du build) affiche la balance seule sur fond transparent pour `render:assets`.
