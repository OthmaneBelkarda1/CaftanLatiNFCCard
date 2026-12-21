import type { BusinessConfig } from './types'

const INSTAGRAM = 'https://www.instagram.com/caftan.lati.location/'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CAFTAN LATI — location de caftans, Rabat
 *  All client data for this card lives here. See README.md › Personnalisation.
 *
 *  Source : profil Instagram @caftan.lati.location (nom, numéros, adresse,
 *  lien Google Maps, stories « Modèles dispo », « Prise de RDV »,
 *  « Retour clients », « Infos »). WhatsApp = premier numéro ; pas de logo,
 *  pas de tarifs (choix du client).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const business: BusinessConfig = {
  company: {
    name: 'Caftan Lati',
    activity: 'Location de caftans',
    slogan: 'Location de caftans à Rabat, essayage sur rendez-vous.',
    eyebrow: 'Location de caftans',
  },

  logo: {
    // Drop an official logo in /public/brand/ and set its path here, e.g.:
    // src: '/brand/logo.svg',
    // srcOnDark: '/brand/logo-white.svg',
    alt: 'Caftan Lati, location de caftans à Rabat',
    wordmark: { primary: 'Caftan Lati', secondary: 'LOCATION · RABAT' },
  },

  profile: {
    firstName: 'Caftan',
    lastName: 'Lati',
    role: 'Location de caftans',
    // Pas de logo ni de photo : l’emblème caftan doré (BrandMark) sert d’avatar.
  },

  contact: {
    phone: '+212664689754',
    phoneDisplay: '+212 6 64 68 97 54',
    phone2: '+212771988388',
    phone2Display: '+212 7 71 98 83 88',
    // WhatsApp : premier numéro (confirmé par le client).
    whatsapp: '212664689754',
    address: {
      street: 'En face de Kissariat Ouad Eddahab (CYM)',
      city: 'Rabat',
      country: 'Maroc',
    },
    // Lien Google Maps publié dans la bio Instagram.
    mapsUrl: 'https://share.google/3qdzIOJMEhY8DH8vj',
  },

  // Bordeaux & or : velours profond, fils d’or des broderies.
  theme: {
    midnight: '#100709',
    navy: '#1E0D13',
    accent: '#C9A45C',
    accentLight: '#EFDCAE',
    pearl: '#F8F2EC',
    royal: '#8A2B3E',
    ink: '#1A0C11',
  },

  hero: {
    asset: 'caftan',
    poster: '/brand/caftan-poster.webp',
    posterSrcSet: '/brand/caftan-poster-640.webp 640w, /brand/caftan-poster.webp 920w',
    materialColor: '#5C1024',
    trimColor: '#D4AF6A',
    labels: ['CAFTAN · 3D', 'RABAT · 360°'],
  },

  // Services tirés des stories Instagram. Pas de tarifs affichés (choix du client).
  categories: {
    eyebrow: 'Nos services',
    title: 'Le caftan de vos plus beaux moments.',
    subtitle: 'Choisissez votre modèle, essayez-le sur rendez-vous et réservez-le pour votre événement.',
    items: [
      {
        id: 'location',
        title: 'Location de caftans',
        description: 'Des caftans à louer pour vos fêtes, cérémonies et soirées.',
        icon: 'caftan',
        whatsappMessage: 'Bonjour, je souhaite louer un caftan.',
      },
      {
        id: 'modeles',
        title: 'Modèles disponibles',
        description: 'Découvrez les modèles disponibles dans la story « Modèles dispo » sur Instagram.',
        icon: 'gallery',
        link: { url: INSTAGRAM, label: 'Voir sur Instagram' },
      },
      {
        id: 'essayage',
        title: 'Essayage sur rendez-vous',
        description: 'Réservez votre créneau d’essayage directement sur WhatsApp.',
        icon: 'calendar',
        whatsappMessage: 'Bonjour, je souhaite prendre rendez-vous pour un essayage.',
      },
      {
        id: 'avis',
        title: 'Retours clientes',
        description: 'Les photos et avis de nos clientes, dans la story « Retour clients ».',
        icon: 'reviews',
        link: { url: INSTAGRAM, label: 'Voir sur Instagram' },
      },
      {
        id: 'infos',
        title: 'Infos pratiques',
        description: 'Toutes les informations utiles, dans la story « Infos » sur Instagram.',
        icon: 'info',
        link: { url: INSTAGRAM, label: 'Voir sur Instagram' },
      },
    ],
    cta: {
      eyebrow: 'Votre modèle',
      title: 'Un caftan vous plaît ?',
      text: 'Envoyez-nous sa photo sur WhatsApp pour vérifier sa disponibilité.',
      button: 'Envoyer sur WhatsApp',
      whatsappMessage: 'Bonjour, ce modèle de caftan est-il disponible ?',
    },
  },

  quote: {
    cta: 'Prendre rendez-vous',
    whatsappMessage: 'Bonjour Caftan Lati, je souhaite prendre rendez-vous pour un essayage.',
  },

  share: {
    // Final production URL (custom domain or *.vercel.app).
    // Leave empty to always use the URL the page is opened from.
    canonicalUrl: '',
    title: 'Caftan Lati — Location de caftans à Rabat',
    text: 'Carte de visite digitale de Caftan Lati, location de caftans à Rabat.',
  },

  social: [{ label: 'Instagram', url: INSTAGRAM, icon: 'instagram' }],

  seo: {
    title: 'Caftan Lati — Location de caftans à Rabat',
    description:
      'Caftan Lati, location de caftans à Rabat, en face de Kissariat Ouad Eddahab (CYM). Modèles, essayage sur rendez-vous, appel et WhatsApp en un geste.',
  },

  popcard: {
    showBranding: false,
    url: '',
  },
}

export default business
