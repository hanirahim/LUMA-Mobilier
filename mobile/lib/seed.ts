import type { Address, Category, Database, Order, Product, Profile, Quote, Rental, Reservation, Review } from "./types";
import { homePieces } from "./seed-maison";

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=80`;

const address = (partial: Omit<Address, "country" | "line2" | "id"> & { id: string; line2?: string }): Address => ({
  country: "France",
  line2: "",
  ...partial,
});

export function createSeed(): Database {
  const products: Product[] = [
    {
      id: "chaise-alba",
      slug: "chaise-alba",
      name: "Chaise Alba",
      category: "chaises",
      price: 480,
      rentPerDay: 18,
      description: "Une chaise en chêne clair, dossier à barreaux, pieds tournés.",
      details:
        "Alba accompagne la table du quotidien comme les longues soirées. Le dossier à barreaux soutient le dos, le bois reste doux au toucher.",
      dimensions: { largeur: 48, hauteur: 80, profondeur: 52 },
      materials: ["Chêne massif"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: [photo("1506439773649-6e0eb8cfb237")],
      availability: "en_stock",
      stock: 14,
      popular: true,
      isNew: false,
    },
    {
      id: "chaise-solene",
      slug: "chaise-solene",
      name: "Chaise Solène",
      category: "chaises",
      price: 560,
      rentPerDay: 22,
      description: "Velours sable, lignes basses, une présence calme autour de la table.",
      details:
        "Solène est pensée pour rester longtemps à table. Le velours absorbe la lumière, le piètement en hêtre garde la silhouette légère.",
      dimensions: { largeur: 50, hauteur: 78, profondeur: 54 },
      materials: ["Velours", "Hêtre"],
      colors: [
        { name: "Sable", hex: "#E7DED1" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: [photo("1567538096630-e0c55bd6374c")],
      availability: "en_stock",
      stock: 8,
      popular: true,
      isNew: false,
    },
    {
      id: "fauteuil-noyer",
      slug: "fauteuil-noyer",
      name: "Fauteuil Noyer",
      category: "chaises",
      price: 980,
      rentPerDay: 36,
      description: "Noyer sombre et cuir cognac, pour un coin lecture ou un salon.",
      details:
        "Un fauteuil généreux, sans excès. Le cuir se fait plus souple avec le temps, le noyer tient la pièce sans l'alourdir.",
      dimensions: { largeur: 72, hauteur: 84, profondeur: 78 },
      materials: ["Noyer", "Cuir"],
      colors: [
        { name: "Cognac", hex: "#8A5A3A" },
        { name: "Noir", hex: "#171717" },
      ],
      images: [photo("1598300042247-d088f8ab3a91")],
      availability: "en_stock",
      stock: 4,
      popular: true,
      isNew: false,
    },
    {
      id: "chaise-ligne",
      slug: "chaise-ligne",
      name: "Chaise Ligne",
      category: "chaises",
      price: 390,
      rentPerDay: 14,
      description: "Métal fin et assise tressée, une chaise qui laisse passer la lumière.",
      details:
        "Ligne convient à une table de repas comme à un bureau. Elle se déplace sans bruit et se range sans prendre toute la place.",
      dimensions: { largeur: 46, hauteur: 79, profondeur: 50 },
      materials: ["Métal", "Fibre naturelle"],
      colors: [
        { name: "Noir", hex: "#171717" },
        { name: "Naturel", hex: "#C4A574" },
      ],
      images: [photo("1519947486511-46149fa0a254")],
      availability: "en_stock",
      stock: 20,
      popular: false,
      isNew: true,
    },
    {
      id: "chaise-celeste",
      slug: "chaise-celeste",
      name: "Chaise Céleste",
      category: "chaises",
      price: 640,
      rentPerDay: 24,
      description: "Bouclé crème, dossier arrondi, un accueil tout en douceur.",
      details:
        "Céleste enveloppe sans enfermer. Elle trouve sa place près d'une fenêtre, seule ou par deux, dans un salon comme dans une chambre.",
      dimensions: { largeur: 58, hauteur: 76, profondeur: 62 },
      materials: ["Bouclé", "Chêne massif"],
      colors: [
        { name: "Crème", hex: "#F7F1E8" },
        { name: "Sauge", hex: "#8A9A84" },
      ],
      images: [photo("1580480055273-228ff5388ef8")],
      availability: "sur_commande",
      stock: 0,
      popular: true,
      isNew: true,
    },
    {
      id: "table-horizon",
      slug: "table-horizon",
      name: "Table Horizon",
      category: "tables",
      price: 2140,
      rentPerDay: 72,
      description: "Chêne massif, plateau de 220 cm, une table faite pour se retrouver.",
      details:
        "Horizon accueille huit convives sans jamais sembler imposante. Le plateau est huilé à la main, les bords sont adoucis, le piètement reste discret.",
      dimensions: { largeur: 220, hauteur: 75, profondeur: 95 },
      materials: ["Chêne massif"],
      colors: [
        { name: "Chêne clair", hex: "#C4A574" },
        { name: "Naturel", hex: "#E7DED1" },
      ],
      images: [photo("1617806118233-18e1de247200")],
      availability: "en_stock",
      stock: 3,
      popular: true,
      isNew: false,
    },
    {
      id: "table-lueur",
      slug: "table-lueur",
      name: "Table basse Lueur",
      category: "tables",
      price: 790,
      rentPerDay: 28,
      description: "Travertin clair et un filet de laiton, posée près du canapé.",
      details:
        "Lueur capte la lumière de l'après-midi. La pierre est mate, le laiton reste doux, jamais brillant. Elle se suffit à elle-même.",
      dimensions: { largeur: 110, hauteur: 38, profondeur: 60 },
      materials: ["Travertin", "Laiton"],
      colors: [
        { name: "Pierre", hex: "#E5DCCF" },
        { name: "Doré doux", hex: "#C5A46D" },
      ],
      images: [photo("1600210492486-724fe5c67fb0")],
      availability: "en_stock",
      stock: 6,
      popular: false,
      isNew: true,
    },
    {
      id: "console-arche",
      slug: "console-arche",
      name: "Console Arche",
      category: "tables",
      price: 680,
      rentPerDay: 24,
      description: "Une console en noyer, étroite, pour une entrée ou un mur trop nu.",
      details:
        "Arche tient dans un couloir comme derrière un canapé. Le plateau est fin, le piètement dessine une courbe simple, presque une signature.",
      dimensions: { largeur: 140, hauteur: 82, profondeur: 36 },
      materials: ["Noyer"],
      colors: [{ name: "Noyer", hex: "#6B4F3A" }],
      images: [photo("1616046229478-9901c5536a45")],
      availability: "en_stock",
      stock: 5,
      popular: true,
      isNew: false,
    },
    {
      id: "table-atelier",
      slug: "table-atelier",
      name: "Table ronde Atelier",
      category: "tables",
      price: 1340,
      rentPerDay: 46,
      description: "Chêne et pied en laiton, pour quatre à six personnes, sans coin gênant.",
      details:
        "Atelier rassemble. La forme ronde rapproche les visages, le laiton réchauffe le bois. Elle aime les appartements comme les salles de projet.",
      dimensions: { largeur: 130, hauteur: 75, profondeur: 130 },
      materials: ["Chêne massif", "Laiton"],
      colors: [
        { name: "Chêne clair", hex: "#C4A574" },
        { name: "Doré doux", hex: "#C5A46D" },
      ],
      images: [photo("1533090481720-856c6e3c1fdc")],
      availability: "en_stock",
      stock: 4,
      popular: false,
      isNew: true,
    },
    {
      id: "tabouret-brume",
      slug: "tabouret-brume",
      name: "Tabouret Brume",
      category: "tabourets",
      price: 260,
      rentPerDay: 10,
      description: "Un tabouret haut en chêne, pour l'îlot, le plan de travail, le comptoir.",
      details:
        "Brume est stable, léger, facile à glisser. L'assise est légèrement creusée. Il se prend par deux ou par quatre.",
      dimensions: { largeur: 40, hauteur: 68, profondeur: 40 },
      materials: ["Chêne massif"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: [photo("1503602642458-232111445657")],
      availability: "en_stock",
      stock: 16,
      popular: true,
      isNew: false,
    },
    {
      id: "tabouret-seve",
      slug: "tabouret-seve",
      name: "Tabouret Sève",
      category: "tabourets",
      price: 190,
      rentPerDay: 8,
      description: "Rotin naturel, assise basse, à poser près d'un fauteuil ou d'une baignoire.",
      details:
        "Sève apporte une matière vivante sans folklore. Il sert de siège d'appoint, de bout de canapé, de petit compagnon.",
      dimensions: { largeur: 38, hauteur: 46, profondeur: 38 },
      materials: ["Rotin"],
      colors: [{ name: "Naturel", hex: "#D7C4A3" }],
      images: [photo("1549497538-303791108f95")],
      availability: "en_stock",
      stock: 11,
      popular: false,
      isNew: true,
    },
    {
      id: "tabouret-oree",
      slug: "tabouret-oree",
      name: "Tabouret Orée",
      category: "tabourets",
      price: 310,
      rentPerDay: 12,
      description: "Piètement doré doux et assise en cuir, pour un comptoir ou un bar.",
      details:
        "Orée a été dessiné pour les lieux qui reçoivent. Le métal est poudré, le cuir est mat. Il reste élégant même en rangée.",
      dimensions: { largeur: 42, hauteur: 75, profondeur: 42 },
      materials: ["Métal", "Cuir"],
      colors: [
        { name: "Doré doux", hex: "#C5A46D" },
        { name: "Cognac", hex: "#8A5A3A" },
      ],
      images: [photo("1592078615290-033ee584e267")],
      availability: "en_stock",
      stock: 9,
      popular: true,
      isNew: false,
    },
    {
      id: "lit-rivage",
      slug: "lit-rivage",
      name: "Lit Rivage",
      category: "lits",
      price: 2280,
      rentPerDay: 78,
      description: "Tête arrondie en chêne, 160 × 200, un lit qui ouvre la chambre.",
      details:
        "Rivage laisse de l'air autour du sommeil. La tête de lit est basse, le bois est clair, le lin de la parure n'est pas fourni : la structure se suffit.",
      dimensions: { largeur: 170, hauteur: 100, profondeur: 215 },
      materials: ["Chêne massif", "Lin"],
      colors: [
        { name: "Chêne clair", hex: "#C4A574" },
        { name: "Écru", hex: "#F3EDE3" },
      ],
      images: [photo("1505693416388-ac5ce068fe85")],
      availability: "en_stock",
      stock: 3,
      popular: true,
      isNew: true,
    },
    {
      id: "lit-clairiere",
      slug: "lit-clairiere",
      name: "Lit Clairière",
      category: "lits",
      price: 1760,
      rentPerDay: 60,
      description: "Bois clair et tête gainée de lin, 140 × 200, pour une chambre paisible.",
      details:
        "Clairière est plus bas, plus souple dans la pièce. Il convient à une chambre d'amis comme à une suite d'hôtel maison.",
      dimensions: { largeur: 150, hauteur: 96, profondeur: 210 },
      materials: ["Lin", "Bois clair"],
      colors: [
        { name: "Écru", hex: "#F3EDE3" },
        { name: "Sable", hex: "#E7DED1" },
      ],
      images: [photo("1616594039964-ae9021a400a0")],
      availability: "en_stock",
      stock: 2,
      popular: false,
      isNew: false,
    },
    {
      id: "lit-alba",
      slug: "lit-alba",
      name: "Lit Alba",
      category: "lits",
      price: 2590,
      rentPerDay: 88,
      description: "Tête capitonnée sable, 180 × 200, un grand lit pour prendre son temps.",
      details:
        "Alba, en version lit, reprend la douceur de la chaise. Le capitonnage est ferme, le textile est déhoussable, le bois reste visible aux pieds.",
      dimensions: { largeur: 192, hauteur: 118, profondeur: 220 },
      materials: ["Bouclé", "Chêne massif"],
      colors: [
        { name: "Sable", hex: "#E7DED1" },
        { name: "Crème", hex: "#F7F1E8" },
      ],
      images: [photo("1617325247661-675ab4b64ae2")],
      availability: "sur_commande",
      stock: 0,
      popular: true,
      isNew: false,
    },
    {
      id: "lit-nid",
      slug: "lit-nid",
      name: "Lit Nid",
      category: "lits",
      price: 1040,
      rentPerDay: 36,
      description: "Bois clair, tiroir intégré, 90 × 200, pour une chambre d'appoint.",
      details:
        "Nid range le linge sans ajouter un meuble de plus. Il reste simple, juste, facile à vivre dans un petit espace.",
      dimensions: { largeur: 100, hauteur: 88, profondeur: 205 },
      materials: ["Bois clair"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: [photo("1522771739844-6a9f6d5f14af")],
      availability: "en_stock",
      stock: 7,
      popular: false,
      isNew: true,
    },
    {
      id: "chaise-velours-or",
      slug: "chaise-velours-or",
      name: "Chaise Velours Or",
      category: "chaises",
      price: 320,
      rentPerDay: 22,
      description: "Chaise de salle à manger moderne en velours, coussin rembourré, pieds en acier inoxydable doré, design de luxe pour hôtel, restaurant, maison et café.",
      details:
        "Fiche publiée : Chaise de salle à manger moderne en velours, coussin rembourré, pieds en acier inoxydable doré, design de luxe pour hôtel, restaurant, maison et café. Caractéristique : Ergonomique Utilisation spécifique : Chaise de salle à manger Matériau : Velours Domaine dapplication : Salle à manger Style de conception : Moderne Aspect visuel : Moderne Lieu dorigine : Guangdong, China Jambes : Métal Garantie : 2 Matériau de rembourrage : Velours",
      dimensions: { largeur: 61, hauteur: 84, profondeur: 61 },
      materials: ["Velours", "Métal"],
      colors: [
        { name: "Doré doux", hex: "#C5A46D" },
        { name: "Sable", hex: "#E7DED1" },
      ],
      images: ["https://sc04.alicdn.com/kf/Heb9e75eaf23e476da07e0b437e10a58aC.jpg","https://sc04.alicdn.com/kf/H308969ef7d7742f98583d042223d109aq.jpg","https://sc04.alicdn.com/kf/H4c61ef88356540c9b0cd86cc9f19b190q.jpg","https://sc04.alicdn.com/kf/Hae6aef0784c247a58aa78c9aca79bcfae.jpg","https://sc04.alicdn.com/kf/H1127934149f04d91a407a6a215bc9c18O.jpg","https://sc04.alicdn.com/kf/H4a96c69a39524580babb20c56d5107c2y.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: true,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Velvet-Dining-Chair-Upholstered-Cushion_1601578079560.html",
        wholesale: "57,51 €, minimum 2 pièces",
        purchase: 57.51,
        transport: 65,
      },
    },
    {
      id: "fauteuil-frene",
      slug: "fauteuil-frene",
      name: "Fauteuil Frêne",
      category: "chaises",
      price: 770,
      rentPerDay: 28,
      description: "2025 Minyu chaise de luxe haut de gamme en bois de frêne massif en ébène couleur personnalisée cadre en bois chaise de salle à manger rembourrée pour bureau à domicile.",
      details:
        "Fiche publiée : 2025 Minyu chaise de luxe haut de gamme en bois de frêne massif en ébène couleur personnalisée cadre en bois chaise de salle à manger rembourrée pour bureau à domicile. Caractéristique : Durable Utilisation spécifique : Chaise de salle à manger Matériau : En bois Domaine dapplication : Bureau à la maison, Salon, Salle à manger Style de conception : Ferme Aspect visuel : Moderne Essence de bois : Bois massif, Bois massif Lieu dorigine : Shanghai, China Jambes : Bois Garantie : 3 ans Matériau de rembourrage : Velours Nom du produit : Chaise de salle à manger en bois Utilisation : Mobilier de salle à manger Style : Luxe Moderne Fonction : Salle à manger. Salon Couleur : Couleur personnalisée Mot-clé : Chaise de salle à manger hôtel luxe OEM : Bienvenue Cadre : 100 % bois massif Minimum de commande : 1 pièce Matériau principal : Bois massif + Velours",
      dimensions: { largeur: 62, hauteur: 86, profondeur: 64 },
      materials: ["Bois massif", "Velours"],
      colors: [
        { name: "Noir", hex: "#171717" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: ["https://sc04.alicdn.com/kf/H39be1ff2880344598f191d8a02678310y.jpg","https://sc04.alicdn.com/kf/Hc9cd7a9cd1c04b19ba5f35d4e4f7a786r.jpg","https://sc04.alicdn.com/kf/H4ceb203731314e679f6b6861258e8331a.jpg","https://sc04.alicdn.com/kf/Haaed4463c6714be183d0ebddaf185f809.jpg","https://sc04.alicdn.com/kf/H5aad7ef609f3452da37028be37648aa8H.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/2025-Minyu-Luxury-High-End-Solid_1601430887232.html",
        wholesale: "197,72 €, minimum 2 pièces",
        purchase: 197.72,
        transport: 95,
      },
    },
    {
      id: "table-ronde-chene",
      slug: "table-ronde-chene",
      name: "Table Ronde Chêne",
      category: "tables",
      price: 2370,
      rentPerDay: 68,
      description: "Table à manger ronde en chêne massif de style industriel moderne et luxueux pour 4 personnes, meubles pour la maison.",
      details:
        "Fiche publiée : Table à manger ronde en chêne massif de style industriel moderne et luxueux pour 4 personnes, meubles pour la maison. Caractéristique : Imperméable, Durable, Fait main Usage spécifique : Table à manger Matériau : En bois Domaine dapplication : Salle à manger, Appartement, Ferme, Villa Style de conception : Moderne Aspect visuel : Moderne Essence de bois : Bois massif, Bois massif Lieu dorigine : Shanghai, China Forme : Rond Jambes : Bois Matériel : Chêne Nom du produit : Ensemble de meubles de salle à manger - Table de salle à manger Couleur : Couleur personnalisée Matériau principal : Bois Soli Quantité minimale de commande : 1 pièce Délai de livraison : 15-25 jours Emballage : Caisse en bois Garantie : 3 ans",
      dimensions: { largeur: 152, hauteur: 76, profondeur: 152 },
      materials: ["Chêne massif"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["https://sc04.alicdn.com/kf/H33b826a3bb2948259ec6f7160a934dc4V.jpg","https://sc04.alicdn.com/kf/H995240ffa39e4a01aa183ca5887b209d9.jpg","https://sc04.alicdn.com/kf/H2f01a529fc224ed18eaba69c6e908ce8M.jpg","https://sc04.alicdn.com/kf/He504476ae1d040fbb6156ba505a6bd90Z.jpg","https://sc04.alicdn.com/kf/H105dc8a5f76a4483b8bd34a62b432aeaK.jpg","https://sc04.alicdn.com/kf/H3a5388b359e9434dae070b523645129bE.jpg"],
      availability: "en_stock",
      stock: 2,
      popular: true,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Industrial-Luxury-Solid-Oak-Wood_1601712144978.html",
        wholesale: "674,03 à 718,96 €, minimum 1 pièce",
        purchase: 718.96,
        transport: 180,
      },
    },
    {
      id: "table-nordique",
      slug: "table-nordique",
      name: "Table Nordique",
      category: "tables",
      price: 1290,
      rentPerDay: 46,
      description: "Bois massif et rotin tressé, une table ronde pensée pour quatre.",
      details:
        "Ensemble table et chaises, bois massif, taille personnalisable selon la fiche. Les photos de cette page sont des ambiances. La dimension affichée est une base de 120 cm, à confirmer à la commande.",
      dimensions: { largeur: 120, hauteur: 76, profondeur: 120 },
      materials: ["Bois massif", "Rotin"],
      colors: [{ name: "Naturel", hex: "#D7CBBA" }],
      images: [photo("1530018607912-eff2daa1bac4")],
      availability: "en_stock",
      stock: 2,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.co.uk/product-detail/Nordic-Solid-Wood-Round-Dining-Table_1601622248970.html",
        wholesale: "389 à 620 $, minimum 1 pièce",
      },
    },
    {
      id: "tabouret-comptoir",
      slug: "tabouret-comptoir",
      name: "Tabouret Comptoir",
      category: "tabourets",
      price: 310,
      rentPerDay: 8,
      description: "Tabourets de bar commerciaux modernes de luxe à hauteur de comptoir, avec cadre en bois massif, dossier ergonomique stable, écologiques, pour salon et centre commercial.",
      details:
        "Fiche publiée : Tabourets de bar commerciaux modernes de luxe à hauteur de comptoir, avec cadre en bois massif, dossier ergonomique stable, écologiques, pour salon et centre commercial. Usage spécifique : Tabouret de bar Matériau : Bois Domaine dapplication : Bureau à la maison, Salon, Chambre, Salle à manger, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Center commercial, Supermarché, Entrepôt, Atelier, Cour Style de conception : Moderne Aspect visuel : Moderne Essence de bois : Bois massif Lieu dorigine : Zhejiang, China Dispositif : Écologique, Durable, Résistant à l'eau, Poids léger, Stable Base : Base en métal Accoudoir : Accoudoir de liaison Matériel de la monture : Bois",
      dimensions: { largeur: 45, hauteur: 95, profondeur: 48 },
      materials: ["Bouclé", "Bois"],
      colors: [
        { name: "Écru", hex: "#F3EDE3" },
        { name: "Sable", hex: "#E7DED1" },
      ],
      images: ["https://sc04.alicdn.com/kf/H70f7775764b24ae4bbb4b8d6d69613942.jpg","https://sc04.alicdn.com/kf/Hb19152848ea6461bbba6e6855ea09f44y.jpg","https://sc04.alicdn.com/kf/H51d401fdc6bd4e9eaa604401981da329S.png","https://sc04.alicdn.com/kf/H9afcf59b521747579113d3c808b1dec5n.jpg","https://sc04.alicdn.com/kf/Hc51eacc7442e49ed9755c07a7dbbef2cd.png","https://sc04.alicdn.com/kf/H7f54c2587f5743c49cd260f069be2a741.png"],
      availability: "en_stock",
      stock: 6,
      popular: true,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.co.uk/product-detail/Boucle-Luxury-Counter-Height-Commercial-Bar_1601769201590.html",
        wholesale: "56,62 €, minimum 2 pièces",
        purchase: 56.62,
        transport: 60,
      },
    },
    {
      id: "tabouret-haut-boucle",
      slug: "tabouret-haut-boucle",
      name: "Tabouret Haut Bouclé",
      category: "tabourets",
      price: 640,
      rentPerDay: 24,
      description: "Bouclé ou velours, cadre en bois massif, une assise haute plus généreuse.",
      details:
        "Cotes publiées : 55 × 92 × 52 cm. Minimum de 10 pièces chez le fournisseur, délai annoncé d'environ 7 jours. Les photos de cette page sont des ambiances.",
      dimensions: { largeur: 55, hauteur: 92, profondeur: 52 },
      materials: ["Bouclé", "Bois massif"],
      colors: [
        { name: "Crème", hex: "#F6F1E8" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: [photo("1586023492125-27b2c045efd7")],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.fr/product-detail/Carla-Modern-Bar-Stool-with-Plush_1601767429474.html",
        wholesale: "255 $, minimum 10 pièces",
      },
    },
    {
      id: "lit-coffre",
      slug: "lit-coffre",
      name: "Lit Coffre",
      category: "lits",
      price: 570,
      rentPerDay: 18,
      description: "Cadre de lit de rangement relevable en tissu bouclé Teddy, tailles Queen et King, personnalisable, mobilier de chambre OEM, vente en gros.",
      details:
        "Fiche publiée : Cadre de lit de rangement relevable en tissu bouclé Teddy, tailles Queen et King, personnalisable, mobilier de chambre OEM, vente en gros. Style de conception : Italien Caractéristique : Réglable, Écologique, Durable, stockage, Rembourré, Confortable, Lit de rangement, LUXUEUX Lieu dorigine : Hebei, China Revêtement : Velvet/Fabric/Chenille Taille du lit : Pleine, Tailles spéciales, Plein XL, JUMEAU, Roi californie, Double XL, KING, Reine Type de cadre de lit : Réglable, Printemps boîte mattress size : 160*190/140*190/80*190CM support frame : metal/Wood/sponge/OEM fabric : PU/Velluto/Bacos/chenille design : customeraizable other size : customeraizable Bed Size : Customized",
      dimensions: { largeur: 160, hauteur: 120, profondeur: 200 },
      materials: ["Tissu", "Bois"],
      colors: [
        { name: "Sable", hex: "#E7DED1" },
        { name: "Écru", hex: "#F3EDE3" },
      ],
      images: ["https://sc04.alicdn.com/kf/H1bf4f85614fd47eba9f044cc925f4ebap.jpg","https://sc04.alicdn.com/kf/H38085d2227b34b769f3d2452b8b11185J.jpg","https://sc04.alicdn.com/kf/H74d0f492f91e46fd8dd54ed570ae947aJ.jpg","https://sc04.alicdn.com/kf/H4388351cf92f4396813b3e7c4ffe2e332.jpg","https://sc04.alicdn.com/kf/H79739ba517ee4859a48f2ced18dfabfe1.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.co.uk/product-detail/Factory-Wholesale-Italian-Design-Adjustable-Storage_1601662533228.html",
        wholesale: "77,29 €, minimum 10 couchages",
        purchase: 77.29,
        transport: 140,
      },
    },
    {
      id: "lit-boucle",
      slug: "lit-boucle",
      name: "Lit Bouclé",
      category: "lits",
      price: 1260,
      rentPerDay: 32,
      description: "Tête de lit moderne Queen/King Size Boucle rembourrée en bois massif Cadre de lit populaire en mousse haute densité Meubles de chambre à coucher Double taille.",
      details:
        "Fiche publiée : Tête de lit moderne Queen/King Size Boucle rembourrée en bois massif Cadre de lit populaire en mousse haute densité Meubles de chambre à coucher Double taille. Caractéristique : Personnalisé Usage spécifique : Ensemble de chambre à coucher Matériau : Bois Domaine dapplication : Chambre Style de conception : Moderne Aspect visuel : Moderne Lieu dorigine : Binh Duong, Vietnam",
      dimensions: { largeur: 160, hauteur: 125, profondeur: 210 },
      materials: ["Bouclé", "Bois massif"],
      colors: [
        { name: "Écru", hex: "#F3EDE3" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: ["https://sc04.alicdn.com/kf/A7b1b876d9d4f4d6ab00c27a8369b6bf5R.jpg","https://sc04.alicdn.com/kf/Af4fa7667a78744f7b6c38e7a982de9c2r.jpg","https://sc04.alicdn.com/kf/A7f74e2d0cec043ec8ac0638c848b01574.jpg","https://sc04.alicdn.com/kf/A59e1f95a31894953b7f87b7d437d111fG.jpg","https://sc04.alicdn.com/kf/Aa1f861ed278e4068bc54fa07142f325bj.jpg","https://sc04.alicdn.com/kf/Aa0c499cb80a94185a8a3738367329a1aM.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: true,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.co.uk/product-detail/Modern-Queen-King-Size-Boucle-Upholstered_10000022134369.html",
        wholesale: "196,82 à 268,72 €, minimum 10 couchages",
        purchase: 268.72,
        transport: 210,
      },
    },
    {
      id: "lit-courbe",
      slug: "lit-courbe",
      name: "Lit Courbe",
      category: "lits",
      price: 1660,
      rentPerDay: 0,
      description: "Cadre de lit en tissu bouclé, tête de lit incurvée, couchage 180 × 200 cm.",
      details:
        "Fiche publiée : Cadre de lit capitonné avec tête de lit incurvée, mobilier de chambre moderne en tissu doux. Style de conception : Moderne. Revêtement : Tissu. Cadre : Bois. Origine : Guangdong, Chine. Couchage indiqué : 180 × 200 cm. Dimensions hors tout relevées sur le plan : 237 × 105 × 211 cm.",
      dimensions: { largeur: 237, hauteur: 105, profondeur: 211 },
      materials: ["Tissu", "Bois"],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: [
        "https://sc04.alicdn.com/kf/H7289a8436533402fbb0aa38eb69268b7Q.jpg",
        "https://sc04.alicdn.com/kf/H6538faebb2fa4313a8dbef99b5836929j.jpg",
      ],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        supplier: { name: "Evergo Furniture", storeUrl: "https://evergofurniture.en.alibaba.com/", origin: "Guangdong, Chine" },
        url: "https://www.alibaba.com/product-detail/Curved-Headboard-Upholstered-Bed-Frame-Modern_1601985062123.html",
        productId: "1601985062123",
        subject: "Cadre de lit capitonné avec tête de lit incurvée, mobilier de chambre moderne en tissu doux, lit King/Queen pour projet d'aménagement intérieur de villa/hôtel",
        wholesale: "418,28 €, minimum 2 pièces",
        purchase: 418.28,
        transport: 210,
        moq: 2,
      },
    },
    {
      id: "fauteuil-petale",
      slug: "fauteuil-petale",
      name: "Fauteuil Pétale",
      category: "chaises",
      price: 880,
      rentPerDay: 0,
      description: "Fauteuil pivotant en bouclé, dossier en pétales, piètement tournant.",
      details:
        "Fiche publiée : Fauteuil d'appoint pivotant à 360 degrés, forme pétale, tissu bouclé. Origine : Guangdong, Chine. Dimensions relevées sur le plan : 91 × 73 × 95 cm.",
      dimensions: { largeur: 91, hauteur: 73, profondeur: 95 },
      materials: ["Bouclé"],
      colors: [
        { name: "Terracotta", hex: "#C46A45" },
        { name: "Brun", hex: "#5C3A2E" },
      ],
      images: ["https://sc04.alicdn.com/kf/H32eebd33e8c84cd8bb0e7cf8a8265b6al.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        supplier: { name: "Evergo Furniture", storeUrl: "https://evergofurniture.en.alibaba.com/", origin: "Guangdong, Chine" },
        url: "https://www.alibaba.com/product-detail/French-Grey-Accent-Chair-360-Degree_1601687544654.html",
        productId: "1601687544654",
        subject: "Fauteuil d'appoint gris français pivotant à 360 degrés, fauteuil d'appoint esthétique pour salon, fauteuil barillet moderne rembourré, lot de 2",
        wholesale: "238,37 €, minimum 2 pièces",
        purchase: 238.37,
        transport: 95,
        moq: 2,
      },
    },
    {
      id: "chaise-lion",
      slug: "chaise-lion",
      name: "Chaise Lion",
      category: "chaises",
      price: 370,
      rentPerDay: 0,
      description: "Chaise capitonnée en velours ivoire, médaillon lion doré, pieds métal.",
      details:
        "Fiche publiée : Chaise de salle à manger capitonnée, dossier orné d'une tête de lion, pieds en acier inoxydable. Origine : Guangdong, Chine. Marque : Xuanzhen.",
      dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
      materials: ["Velours", "Métal"],
      colors: [{ name: "Ivoire", hex: "#F3EDE3" }],
      images: [
        "https://sc04.alicdn.com/kf/H392b7fb12569414bb8779be7420e67d8f.png",
        "https://sc04.alicdn.com/kf/H358c1efc3ef947e2a7ed5c4ee70a21b6n.jpg",
      ],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        supplier: { name: "Xuanzhen Furniture", storeUrl: "https://xuanzhenfurniture.en.alibaba.com/", origin: "Guangdong, Chine" },
        url: "https://www.alibaba.com/product-detail/Modern-Button-Tufted-Dining-Chairs-with_1601405356363.html",
        productId: "1601405356363",
        subject: "Chaises de salle à manger modernes capitonnées avec pieds en acier inoxydable à tête de lion pour cuisine, salle à manger et salon",
        wholesale: "76,46 €, minimum 10 pièces",
        purchase: 76.46,
        transport: 65,
        moq: 10,
      },
    },
    {
      id: "table-marbre",
      slug: "table-marbre",
      name: "Table Marbre",
      category: "tables",
      price: 1000,
      rentPerDay: 0,
      description: "Table à manger, plateau marbre blanc veiné, piètement or.",
      details:
        "Fiche publiée : Table de salle à manger moderne, plateau marbre, pied en acier inoxydable doré. Origine : Guangdong, Chine. Marque : Xuanzhen. Forme : rectangle.",
      dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
      materials: ["Marbre", "Métal"],
      colors: [{ name: "Blanc veiné", hex: "#F4F1EC" }],
      images: [
        "https://sc04.alicdn.com/kf/H9b53fd94fe9146daa5a0cc4372d4b5020.jpg",
        "https://sc04.alicdn.com/kf/H6f041cb1637c45f8b18d342502028a13N.jpg",
      ],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        supplier: { name: "Xuanzhen Furniture", storeUrl: "https://xuanzhenfurniture.en.alibaba.com/", origin: "Guangdong, Chine" },
        url: "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Modern-Dining-Table_1600068956300.html",
        productId: "1600068956300",
        subject: "Meubles de salle à manger, ensemble de table à manger moderne pour 6 à 8 personnes, table et chaises en métal, tables à manger en marbre à vendre",
        wholesale: "197,90 €, minimum 2 pièces",
        purchase: 197.9,
        transport: 180,
        moq: 2,
      },
    },
    {
      id: "tabouret-ilot",
      slug: "tabouret-ilot",
      name: "Tabouret Îlot",
      category: "tabourets",
      price: 460,
      rentPerDay: 0,
      description: "Tabouret de comptoir en bois clair, assise et dossier en bouclé écru.",
      details:
        "Fiche publiée : Tabouret de bar rembourré en bouclette, structure en bois massif. Origine : Fujian, Chine.",
      dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
      materials: ["Bois", "Bouclé"],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: [
        "https://sc04.alicdn.com/kf/Heb63884ffff54c38a0d2f22ea3bc37e7q.jpg",
        "https://sc04.alicdn.com/kf/Hb6b87df50214428da219582bbfb75e6ag.jpg",
        "https://sc04.alicdn.com/kf/H68f8b305f10b46bc9e9833837b4964d1e.png",
      ],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        supplier: { name: "Uyiem", origin: "Fujian, Chine" },
        url: "https://www.alibaba.com/product-detail/Solid-Wood-Boucle-Upholstered-Bar-Stool_1601821644804.html",
        productId: "1601821644804",
        subject: "Tabouret de bar rembourré en bouclette en bois massif, tabouret de comptoir moderne pour café, hôtel et restaurant",
        wholesale: "91,75 à 115,14 €, minimum 2 pièces",
        purchase: 115.14,
        transport: 60,
        moq: 2,
      },
    },
    {
      id: "chaise-cordage",
      slug: "chaise-cordage",
      name: "Chaise Cordage",
      category: "chaises",
      price: 250,
      rentPerDay: 0,
      description: "Chaise en bois clair, dossier en arc, assise en cordage.",
      details:
        "Fiche publiée : Chaise de salle à manger en bois massif de style nordique japonais moderne. Bois massif, assise en cordage. Dimensions indiquées sur la photo : 55 × 78 × 49 cm.",
      dimensions: { largeur: 55, hauteur: 78, profondeur: 49 },
      materials: ["Bois massif", "Cordage"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["https://sc04.alicdn.com/kf/H0df462a2b6fa49b6a0b82d742470346cj.png","https://sc04.alicdn.com/kf/Hebf5d2e162e74fc7ba2a367978037563o.png","https://sc04.alicdn.com/kf/H0cb01bf5599e401d8be35a121e072a28D.png","https://sc04.alicdn.com/kf/H6fbe6f2ed6484f5f968d2f5a065fdf07f.png","https://sc04.alicdn.com/kf/H638897fe2b2f4e0e8d4fac50f6c95934o.png","https://sc04.alicdn.com/kf/Hcdeeec9c016642f0820c19bf5b2627f4O.png"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Solid-Wood-Modern-Nordic-Japanese-Style_1601611516654.html",
        wholesale: "28,80 €, minimum 2 pièces",
        purchase: 28.8,
        transport: 65,
      },
    },
    {
      id: "chaise-boucle",
      slug: "chaise-boucle",
      name: "Chaise Bouclé",
      category: "chaises",
      price: 240,
      rentPerDay: 0,
      description: "Chaise en bois foncé, dossier et assise en bouclé écru.",
      details:
        "Fiche publiée : Chaise de salle à manger moderne scandinave, bois massif, revêtement bouclé. La fiche ne publie pas les dimensions.",
      dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
      materials: ["Bouclé", "Bois massif"],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["https://sc04.alicdn.com/kf/H51a68c9fe35c40e091a93bdd2edb437aB.png","https://sc04.alicdn.com/kf/Hfac179e5f3c24952bcb2ef193c05ac37C.jpg","https://sc04.alicdn.com/kf/H69b497dbd51f475081a4ef6371317613j.jpg","https://sc04.alicdn.com/kf/Hc7cbcd90af28497c9f15ad4ff3fb85abj.jpg","https://sc04.alicdn.com/kf/H1edba6e5748e4869a0b195b6c748eb6bg.png","https://sc04.alicdn.com/kf/Ha161545bcbe44df08c6b993a8f0243e9i.png"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Dinning-Chair-Modern-Scandinavian-Contemporary-Upholstered_1601339154022.html",
        wholesale: "27 €, minimum 2 pièces",
        purchase: 27,
        transport: 65,
      },
    },
    {
      id: "fauteuil-cannage",
      slug: "fauteuil-cannage",
      name: "Fauteuil Cannage",
      category: "chaises",
      price: 890,
      rentPerDay: 0,
      description: "Fauteuil en bois foncé, dossier en cannage, assise en cuir.",
      details:
        "Fiche publiée : Fauteuil de salle à manger en bois, dossier en cannage, assise en cuir. La fiche ne publie pas les dimensions.",
      dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
      materials: ["Bois massif", "Cannage", "Cuir"],
      colors: [{ name: "Brun naturel", hex: "#8A6F55" }],
      images: ["https://sc04.alicdn.com/kf/H17e2a2b46fb94fcd9480c3f2200f2243j.jpg","https://sc04.alicdn.com/kf/Haffb33d0eb7e4f2a8f4f8a635cbdc514T.jpg","https://sc04.alicdn.com/kf/Hd185658d9b1f42af90876dd556c906abV.jpg","https://sc04.alicdn.com/kf/Hff58458849434c21863621a6c9da12e0j.jpg","https://sc04.alicdn.com/kf/H549ef0e363974a24b093c64ecc725eedd.jpg","https://sc04.alicdn.com/kf/H7b94ce8bd2fd40e79af18299d98bf692z.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Solid-Oak-Dining-Chair-Curved_1601930866058.html",
        wholesale: "242,05 € la pièce",
        purchase: 242.05,
        transport: 95,
      },
    },
    {
      id: "table-travertin",
      slug: "table-travertin",
      name: "Table Travertin",
      category: "tables",
      price: 2590,
      rentPerDay: 0,
      description: "Table basse en travertin beige, 140 × 76 cm, hauteur 38 cm.",
      details:
        "Fiche publiée : Table basse en travertin massif, couleur beige veinée. Taille publiée : 140 × 76 × 38 cm.",
      dimensions: { largeur: 140, hauteur: 38, profondeur: 76 },
      materials: ["Travertin"],
      colors: [{ name: "Sable", hex: "#E7DED1" }],
      images: ["https://sc04.alicdn.com/kf/He519a84434094c3d9f1ffb42c81fd5ddE.jpg","https://sc04.alicdn.com/kf/Hdb5c0c57cee64516a7539453eb4885afl.jpg","https://sc04.alicdn.com/kf/H679925dcf3a44e99adb10dad9f5bdce3w.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Beautiful-Natural-Solid-Travertine-Table-Placed_1601184840281.html",
        wholesale: "800,84 €, minimum 1 pièce",
        purchase: 800.84,
        transport: 180,
      },
    },
    {
      id: "tabouret-bois",
      slug: "tabouret-bois",
      name: "Tabouret Bois",
      category: "tabourets",
      price: 320,
      rentPerDay: 0,
      description: "Tabouret de comptoir en bois foncé, dossier et assise en tissu clair.",
      details: "Fiche publiée : Tabouret de bar en bois massif, revêtement clair. Taille publiée : 52 × 56 × 96 cm.",
      dimensions: { largeur: 52, hauteur: 96, profondeur: 56 },
      materials: ["Bois massif", "Tissu"],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["https://sc04.alicdn.com/kf/S09c7225508fc4aac9524241c98ec2244S.png","https://sc04.alicdn.com/kf/Sc3a889c44e134fb38d7cb7e11fa23a91F.png","https://sc04.alicdn.com/kf/S357a674f057b44649591db3f0f3ca813G.png","https://sc04.alicdn.com/kf/S203c11d24ec5402e9c446ed5eb9c81d0e.png","https://sc04.alicdn.com/kf/S1e4be134277d49799ea9a6090e4a88be0.png"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Solid-Wood-Bar-Stool-with_10000045183877.html",
        wholesale: "62,99 €, minimum 4 pièces",
        purchase: 62.99,
        transport: 60,
      },
    },
    {
      id: "table-allonge",
      slug: "table-allonge",
      name: "Table Allonge",
      category: "tables",
      price: 960,
      rentPerDay: 0,
      description: "Table à manger en chêne clair, allonge de 160 à 200 cm.",
      details: "Fiche publiée : Table rectangulaire extensible en chêne, pour 6 à 10 personnes. Longueur 160 à 200 cm, largeur 90 cm, hauteur 75 cm.",
      dimensions: { largeur: 160, hauteur: 75, profondeur: 90 },
      materials: ["Chêne massif"],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["https://sc04.alicdn.com/kf/H9565dd1f5eca4e759a5f5c216ace7399J.jpg","https://sc04.alicdn.com/kf/Hdb4441c426d04a74a73522d7185622e0Y.jpg","https://sc04.alicdn.com/kf/Hb0f0ca8aea1c4c94a323d388c31c7733V.jpg","https://sc04.alicdn.com/kf/H2e3fdc4f968b492fb3cab9ae8b7b3004X.jpg","https://sc04.alicdn.com/kf/H30cf768ce2394c2195321b6d4ab3af36b.jpg","https://sc04.alicdn.com/kf/Hd75a2d3f3e264ec987cfc9ffead13cb4j.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Rectangle-Extendable-Dining-Table-for_1601778403587.html",
        wholesale: "183,57 €, minimum 1 pièce",
        purchase: 183.57,
        transport: 180,
      },
    },
    {
      id: "fauteuil-boucle",
      slug: "fauteuil-boucle",
      name: "Fauteuil Bouclé",
      category: "chaises",
      price: 780,
      rentPerDay: 0,
      description: "Fauteuil bas en bouclé écru, accoudoirs ronds.",
      details: "Fiche publiée : Fauteuil une place en bouclé. Dimensions publiées : 81 × 80 cm, hauteur 71 cm.",
      dimensions: { largeur: 81, hauteur: 71, profondeur: 80 },
      materials: ["Bouclé"],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["https://sc04.alicdn.com/kf/Hdb3313a248444fb7a80378ebbf803929B.jpg","https://sc04.alicdn.com/kf/Hc2a9439b00194397bd071615fea57becl.jpg","https://sc04.alicdn.com/kf/H0699858974c9407783162d19c7fd54e4e.jpg","https://sc04.alicdn.com/kf/H3a1457f7da65424fa1281a0d0e3228afF.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/Modern-Nordic-Small-Teddy-Boucle-Single_1600856421208.html",
        wholesale: "199,76 €, minimum 2 pièces",
        purchase: 199.76,
        transport: 95,
      },
    },
    {
      id: "table-rectangle",
      slug: "table-rectangle",
      name: "Table Rectangulaire",
      category: "tables",
      price: 930,
      rentPerDay: 0,
      description: "Table à manger rectangulaire en bois, 160 × 80 cm, pour 6 à 8 personnes.",
      details: "Fiche publiée : Table rectangulaire en bois, piètement en portique. Dimensions publiées : 160 × 80 cm, hauteur 75 cm.",
      dimensions: { largeur: 160, hauteur: 75, profondeur: 80 },
      materials: ["Bois"],
      colors: [{ name: "Brun naturel", hex: "#8A6F55" }],
      images: ["https://sc04.alicdn.com/kf/Hcfc5cfc8c78646f089bf0c390b7c802eR.jpg","https://sc04.alicdn.com/kf/Had07d9ae8a7c432dbea21f8ac7645ce2h.jpg","https://sc04.alicdn.com/kf/H57fba39e2b8f4e9c807caacca6e58e82z.jpg","https://sc04.alicdn.com/kf/Hc94d001cc62041cdb56535bece42d9007.jpg","https://sc04.alicdn.com/kf/H5c30bf2787de424a915e687b964a2f0fo.jpg","https://sc04.alicdn.com/kf/H078f4696cfef45ff9c1a69ca2f655beeP.jpg"],
      availability: "sur_commande",
      stock: 0,
      popular: false,
      isNew: true,
      source: {
        marketplace: "Alibaba",
        url: "https://www.alibaba.com/product-detail/63-Inch-Rectangular-Wood-Table-Modern_11000031654743.html",
        wholesale: "173,55 €, minimum 1 pièce",
        purchase: 173.55,
        transport: 180,
      },
    },
  ];

  const categories: Category[] = [
    {
      id: "chaises",
      name: "Chaises",
      tagline: "Autour de la table, près de la fenêtre.",
      description: "Des assises dessinées pour durer, du repas du soir au fauteuil de lecture.",
      image: photo("1567538096630-e0c55bd6374c"),
    },
    {
      id: "tables",
      name: "Tables",
      tagline: "Le cœur de la pièce.",
      description: "Tables à manger, consoles et tables basses, en bois, pierre et laiton.",
      image: photo("1530018607912-eff2daa1bac4"),
    },
    {
      id: "tabourets",
      name: "Tabourets",
      tagline: "Un siège de plus, sans encombrer.",
      description: "Pour l'îlot, le comptoir, le salon. À emporter aussi le temps d'un événement.",
      image: photo("1503602642458-232111445657"),
    },
    {
      id: "canapes",
      name: "Canapés",
      tagline: "Le salon, autour d'une assise.",
      description: "Canapés d'angle, deux et trois places, courbes en velours et cannage.",
      image: "https://sc04.alicdn.com/kf/H753591b5d0b34641aef83625b51c4658F.jpg",
    },
    {
      id: "lits",
      name: "Lits",
      tagline: "Des chambres qui respirent.",
      description: "Têtes arrondies, lin, bois clair. Des lits pensés pour le repos, pas pour l'effet.",
      image: photo("1505693416388-ac5ce068fe85"),
    },
    {
      id: "matelas",
      name: "Matelas",
      tagline: "Le confort de la nuit.",
      description: "Ressorts ensachés, latex et mémoire de forme, du une place au king size.",
      image: "https://sc04.alicdn.com/kf/H086fafc3e3914439affcd66735dae24cZ.jpg",
    },
  ];

  const reviews: Review[] = [
    {
      id: "avi_ines",
      productId: "chaise-alba",
      author: "Inès",
      city: "Bordeaux",
      rating: 5,
      text: "Les chaises Alba ont trouvé leur place dès le premier soir. Rien à ajouter, tout est juste.",
      status: "publie",
      createdAt: "2026-09-02T10:00:00.000Z",
    },
    {
      id: "avi_marc",
      productId: "table-horizon",
      author: "Marc",
      city: "Paris",
      rating: 5,
      text: "Nous avons loué la table Horizon pour un dîner. Elle a tenu la pièce, puis elle est repartie sans bruit.",
      status: "publie",
      createdAt: "2026-09-12T10:00:00.000Z",
    },
    {
      id: "avi_sarah",
      productId: "lit-rivage",
      author: "Sarah",
      city: "Nantes",
      rating: 5,
      text: "Un devis clair, une livraison soignée, et un lit dans lequel on reste un peu trop longtemps le matin.",
      status: "publie",
      createdAt: "2026-08-28T10:00:00.000Z",
    },
    {
      id: "avi_lea",
      productId: "",
      author: "Léa",
      city: "Lyon",
      rating: 5,
      text: "Enfin une maison qui parle simplement de beaux meubles, sans en faire trop.",
      status: "publie",
      createdAt: "2026-09-20T10:00:00.000Z",
    },
    {
      id: "avi_paul",
      productId: "fauteuil-noyer",
      author: "Paul",
      city: "Lille",
      rating: 4,
      text: "Le fauteuil est encore plus doux que sur les photos. Le cuir sent bon le neuf, cela passera.",
      status: "en_attente",
      createdAt: "2026-10-01T10:00:00.000Z",
    },
  ];

  const camille: Profile = {
    firstName: "Camille",
    lastName: "Morel",
    email: "camille.morel@exemple.fr",
    phone: "06 12 00 00 01",
    company: "",
  };
  const julien: Profile = {
    firstName: "Julien",
    lastName: "Petit",
    email: "julien.petit@exemple.fr",
    phone: "06 12 00 00 02",
    company: "",
  };

  const camilleAddress = address({
    id: "adr_camille",
    label: "Maison",
    fullName: "Camille Morel",
    line1: "18 rue des Acacias",
    postalCode: "33000",
    city: "Bordeaux",
    phone: camille.phone,
  });

  const orders: Order[] = [
    {
      id: "cmd_demo_1",
      createdAt: "2026-09-18T09:30:00.000Z",
      email: camille.email,
      customer: camille,
      items: [
        {
          productId: "chaise-alba",
          name: "Chaise Alba",
          color: "Écru",
          quantity: 4,
          unitPrice: 480,
          image: products[0].images[0],
        },
      ],
      delivery: camilleAddress,
      shipping: 0,
      discount: 0,
      total: 1920,
      status: "livree",
      note: "Livraison en fin de matinée si possible.",
    },
    {
      id: "cmd_demo_2",
      createdAt: "2026-10-03T14:10:00.000Z",
      email: julien.email,
      customer: julien,
      items: [
        {
          productId: "console-arche",
          name: "Console Arche",
          color: "Noyer",
          quantity: 1,
          unitPrice: 680,
          image: products[7].images[0],
        },
      ],
      delivery: address({
        id: "adr_julien",
        label: "Appartement",
        fullName: "Julien Petit",
        line1: "6 quai Saint-Vincent",
        postalCode: "69001",
        city: "Lyon",
        phone: julien.phone,
      }),
      shipping: 49,
      discount: 0,
      total: 729,
      status: "en_preparation",
      note: "",
    },
  ];

  const rentals: Rental[] = [
    {
      id: "loc_demo_1",
      createdAt: "2026-09-25T11:00:00.000Z",
      email: "studio.nord@exemple.fr",
      customer: {
        firstName: "Hélène",
        lastName: "Bernard",
        email: "studio.nord@exemple.fr",
        phone: "06 12 00 00 03",
        company: "Studio Nord",
      },
      items: [
        {
          productId: "table-horizon",
          name: "Table Horizon",
          color: "Chêne clair",
          quantity: 1,
          unitPerDay: 72,
          days: 3,
          lineTotal: 216,
          start: "2026-10-16",
          end: "2026-10-18",
          image: products[5].images[0],
        },
        {
          productId: "chaise-solene",
          name: "Chaise Solène",
          color: "Sable",
          quantity: 8,
          unitPerDay: 22,
          days: 3,
          lineTotal: 528,
          start: "2026-10-16",
          end: "2026-10-18",
          image: products[1].images[0],
        },
      ],
      delivery: address({
        id: "adr_nord",
        label: "Lieu",
        fullName: "Hélène Bernard",
        line1: "2 place du Marché",
        postalCode: "59000",
        city: "Lille",
        phone: "06 12 00 00 03",
      }),
      pickup: address({
        id: "adr_nord_p",
        label: "Lieu",
        fullName: "Hélène Bernard",
        line1: "2 place du Marché",
        postalCode: "59000",
        city: "Lille",
        phone: "06 12 00 00 03",
      }),
      note: "Dîner professionnel, installation avant 16 h.",
      shipping: 79,
      total: 823,
      status: "confirmee",
    },
  ];

  const reservations: Reservation[] = [
    {
      id: "res_demo_1",
      createdAt: "2026-10-05T16:20:00.000Z",
      email: camille.email,
      customerName: "Camille Morel",
      phone: camille.phone,
      productId: "lit-alba",
      productName: "Lit Alba",
      quantity: 1,
      date: "2026-10-22",
      note: "Je souhaite voir le capitonnage sable avant de confirmer.",
      status: "demandee",
    },
  ];

  const quotes: Quote[] = [
    {
      id: "dev_demo_1",
      createdAt: "2026-10-04T08:40:00.000Z",
      firstName: "Hélène",
      lastName: "Bernard",
      email: "studio.nord@exemple.fr",
      phone: "06 12 00 00 03",
      company: "Studio Nord",
      items: [
        { productId: "tabouret-oree", name: "Tabouret Orée", quantity: 12 },
        { productId: "table-atelier", name: "Table ronde Atelier", quantity: 3 },
      ],
      desiredDate: "2026-11-06",
      message: "Aménagement d'un espace d'accueil pour un salon professionnel de deux jours.",
      address: "Parc des expositions, 59000 Lille",
      status: "nouveau",
    },
  ];

  // 2026-12-15 : sélection de chaises tendance en Europe (bois chaud, cannage et rotin, velours, laine bouclée,
  // esprit campagne), chez trois fournisseurs Alibaba qui vendent à l'unité.
  const trendChairs: Product[] = [
    {
      "id": "fauteuil-repas-noyer",
      "slug": "fauteuil-repas-noyer",
      "name": "Fauteuil de table Noyer",
      "category": "chaises",
      "price": 400,
      "rentPerDay": 0,
      "description": "Bois massif et accoudoirs, une assise de repas qui garde son allure de salon.",
      "details": "Fiche publiée : Chaise de restaurant best-seller avec dossier et accoudoirs, chaise de négociation et de détente en bois massif au style luxe léger, pour salle à manger et usage domestique.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Bois massif",
        "Cuir PU"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois massif"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Salon, Bar à la maison, Chambre, Bureau à la maison, Hôtel"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong"
        },
        {
          "name": "Dispositif",
          "value": "Moelleux, Durable, Écologique, Fort, Léger"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Similicuir"
        },
        {
          "name": "Matériaux des pieds de chaise",
          "value": "Bois massif"
        },
        {
          "name": "Matériau de la surface du coussin",
          "value": "Cuir PU résistant à l'usure sélectionné"
        },
        {
          "name": "Rembourrage du coussin",
          "value": "Mousse haute résilience de haute qualité"
        },
        {
          "name": "Peinture de superposition",
          "value": "Peinture de cuisson à haute température"
        },
        {
          "name": "Atout",
          "value": "Tissu résistant aux rayures, imperméable et antitache pour un entretien facile"
        },
        {
          "name": "Couleurs",
          "value": "En option"
        },
        {
          "name": "Charge supportée",
          "value": "150kg"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de restaurant"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles de Restaurant"
        }
      ],
      "colors": [
        {
          "name": "Noyer",
          "hex": "#6B4A33"
        },
        {
          "name": "Cognac",
          "hex": "#9A5B32"
        },
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/He9bac1b070de46588e63c895ad4c8383a.jpg",
        "https://sc04.alicdn.com/kf/Hda284404bba843e0ab1ffa93f82b9ab5J.jpg",
        "https://sc04.alicdn.com/kf/H657a2067e3aa4f95bc2a6aad25dce3ca3.jpg",
        "https://sc04.alicdn.com/kf/Hfd300dbdc7a04d5b832ca88aec2c3f5fY.jpg",
        "https://sc04.alicdn.com/kf/Hf900d2450b0549468e42f5c47b6408e5f.jpg",
        "https://sc04.alicdn.com/kf/H6f8cac883aa840f6b5b42aaa1f090fc4d.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601763034379.html",
        "productId": "1601763034379",
        "subject": "Chaise de restaurant best-seller avec dossier et accoudoirs, chaise de négociation et de détente en bois massif au style luxe léger, pour salle à manger et usage domestique",
        "wholesale": "85,72-89,13 € / pièce",
        "purchase": 85.72,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "fauteuil-agneau",
      "slug": "fauteuil-agneau",
      "name": "Fauteuil Agneau",
      "category": "chaises",
      "price": 390,
      "rentPerDay": 0,
      "description": "Laine d’agneau bouclée sur structure en bois massif, le fauteuil cocon de la saison.",
      "details": "Fiche publiée : Fauteuil de détente une place en bois massif de créateur, au style luxe léger et minimaliste, pour balcon, avec une assise confortable en laine d’agneau.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Bois massif",
        "Laine d’agneau"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Écologique, Moelleux"
        },
        {
          "name": "Matériel",
          "value": "Bois"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel, Appartement, Hall, Salle à manger, Bureau à la maison, Chambre"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Modèle",
          "value": "Chaise de loisirs"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong"
        },
        {
          "name": "Rembourrage",
          "value": "Mousse"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Laine d’agneau"
        },
        {
          "name": "Jambes",
          "value": "Bois"
        },
        {
          "name": "Est électrique",
          "value": "Non"
        },
        {
          "name": "Dossier",
          "value": "Dossier séparé"
        },
        {
          "name": "Couleurs",
          "value": "En option"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Capacité de charge",
          "value": "300 kg+"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        }
      ],
      "colors": [
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        },
        {
          "name": "Gris",
          "hex": "#9A9A96"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H68bfd4aa66a1419cabe2cc3018ad7e6cD.jpg",
        "https://sc04.alicdn.com/kf/Hd37055ba91e742048c21bb1f745091ccu.jpg",
        "https://sc04.alicdn.com/kf/H743002a5042e49dea2581960172f7823v.jpg",
        "https://sc04.alicdn.com/kf/H335e860751c2413abb951ccf9ba30a203.jpg",
        "https://sc04.alicdn.com/kf/Hdbcb7102e44b478f9d9ec889cfdee1682.jpg",
        "https://sc04.alicdn.com/kf/H173a43a36f5a4d5e8ebc9d0b9bfa873cX.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601764650843.html",
        "productId": "1601764650843",
        "subject": "Fauteuil de détente une place en bois massif de créateur, au style luxe léger et minimaliste, pour balcon, avec une assise confortable en laine d’agneau",
        "wholesale": "53,60-85,57 € / pièce",
        "purchase": 53.6,
        "transport": 95,
        "moq": 1
      }
    },
    {
      "id": "chaise-cannage-lin",
      "slug": "chaise-cannage-lin",
      "name": "Chaise Cannage et lin",
      "category": "chaises",
      "price": 420,
      "rentPerDay": 0,
      "description": "Chêne, dossier en rotin tressé et assise en lin : le retour des matières naturelles.",
      "details": "Fiche publiée : Chaise de salle à manger moderne en bois avec assise rembourrée en lin et dossier en rotin, fauteuil fixe pour restaurant, hôtel, banquet.",
      "dimensions": {
        "largeur": 51,
        "hauteur": 81,
        "profondeur": 58
      },
      "materials": [
        "Chêne massif",
        "Rotin",
        "Lin"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Refroidissement, Durable"
        },
        {
          "name": "Matériel",
          "value": "En bois"
        },
        {
          "name": "Application",
          "value": "Salle à manger"
        },
        {
          "name": "Style de conception",
          "value": "Contemporain"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Type de mouvement",
          "value": "Fixe"
        },
        {
          "name": "Modèle en bois",
          "value": "Bois massif"
        },
        {
          "name": "Type en bois",
          "value": "Chêne"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Jambes",
          "value": "Bois"
        },
        {
          "name": "Garantie",
          "value": "1 AN"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "Lin"
        },
        {
          "name": "Utilisation",
          "value": "Hôtel, restaurant, banquet, accueil, café"
        },
        {
          "name": "Caractéristique",
          "value": "Écologique"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, restaurant, banquet, maison"
        },
        {
          "name": "Style",
          "value": "Mobilier de salle à manger moderne européen"
        },
        {
          "name": "Taille",
          "value": "51*58*81"
        }
      ],
      "colors": [
        {
          "name": "Chêne clair",
          "hex": "#C8A27A"
        },
        {
          "name": "Noyer",
          "hex": "#6B4A33"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hfc024aa59c814eb2bc42bb4a4193b61cd.jpg",
        "https://sc04.alicdn.com/kf/Hb9aebae5fa654954af603bef9f3a2e48a.jpg",
        "https://sc04.alicdn.com/kf/Hb112cf2339854b36abf9f3cd196b0b175.jpg",
        "https://sc04.alicdn.com/kf/Hff22aff89e7f4ae8a8e278d1235de8b9P.jpg",
        "https://sc04.alicdn.com/kf/H8a92cad6d8c741d5b6738840b3229b6fo.jpg",
        "https://sc04.alicdn.com/kf/Hffaccf240d134b4598ce26e63a6fa51cu.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1602035015571.html",
        "productId": "1602035015571",
        "subject": "Chaise de salle à manger moderne en bois avec assise rembourrée en lin et dossier en rotin, fauteuil fixe pour restaurant, hôtel, banquet",
        "wholesale": "93-94,88 € / pièce",
        "purchase": 93,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "tabouret-cuir-italien",
      "slug": "tabouret-cuir-italien",
      "name": "Tabouret Cuir italien",
      "category": "tabourets",
      "price": 250,
      "rentPerDay": 0,
      "description": "Assise en cuir, dossier ovale et piétement en acier : l’îlot version épurée.",
      "details": "Fiche publiée : Chaise de bar de luxe légère, tabouret haut pour la maison, chaise de bar en cuir minimaliste italienne, chaise de bar à dossier tendance sur internet.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Acier inoxydable",
        "Cuir"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Acier inoxydable"
        },
        {
          "name": "Application",
          "value": "Cuisine, Salle à manger, Extérieur, Hôtel"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Durable, Résistant à l'eau"
        },
        {
          "name": "Matériel de la monture",
          "value": "Aluminium"
        },
        {
          "name": "Forme",
          "value": "Ovale"
        },
        {
          "name": "Matériau principal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Couleur",
          "value": "Sur mesure"
        },
        {
          "name": "Utilisation",
          "value": "Décoration de bar commercial pour fêtes"
        },
        {
          "name": "Taille",
          "value": "Sur mesure"
        },
        {
          "name": "Conception de magasin",
          "value": "Bar intérieur ou extérieur"
        },
        {
          "name": "Style",
          "value": "Moderne"
        },
        {
          "name": "Charge supportée",
          "value": "100kg"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Mobilier de bar"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles de bar"
        }
      ],
      "colors": [
        {
          "name": "Cognac",
          "hex": "#9A5B32"
        },
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hae0f6b7d7e9c43919186104f0a0159bda.jpg",
        "https://sc04.alicdn.com/kf/Hdfdc5db60f0f438698acb38d98178d5a3.jpg",
        "https://sc04.alicdn.com/kf/H06ae6c4b1f1f46d5b235bc7f09dae86dx.jpg",
        "https://sc04.alicdn.com/kf/Hc20b3508a1964aa8adfd8f180d8dda4bd.jpg",
        "https://sc04.alicdn.com/kf/H4c6d2f692dc84928a99a75d1d3a3b78bx.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601782322222.html",
        "productId": "1601782322222",
        "subject": "Chaise de bar de luxe légère, tabouret haut pour la maison, chaise de bar en cuir minimaliste italienne, chaise de bar à dossier tendance sur internet",
        "wholesale": "28,73-32,61 € / pièce",
        "purchase": 28.73,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "tabouret-vintage-bois",
      "slug": "tabouret-vintage-bois",
      "name": "Tabouret Vintage bois",
      "category": "tabourets",
      "price": 440,
      "rentPerDay": 0,
      "description": "Bois massif verni et lignes d’antan pour le comptoir de la maison.",
      "details": "Fiche publiée : Chaise de bar design vintage en bois massif, tabouret haut, chaise pour table d’îlot, chaise haute de style antique pour la maison.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Salon"
        },
        {
          "name": "Style de conception",
          "value": "Contemporain"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Modèle en bois",
          "value": "Bois massif"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Durable, Stable"
        },
        {
          "name": "Accoudoir",
          "value": "Non"
        },
        {
          "name": "Couleurs",
          "value": "En option"
        },
        {
          "name": "Épaisseur",
          "value": "2.5-5CM"
        },
        {
          "name": "Matériau",
          "value": "Bois"
        },
        {
          "name": "Caractéristiques",
          "value": "Résistant aux rayures, à l’abrasion et aux taches, facile à nettoyer"
        },
        {
          "name": "Revêtement",
          "value": "Tissu résistant aux rayures, imperméable et résistant aux taches, facile à entretenir"
        },
        {
          "name": "Finition",
          "value": "Vernis écologique"
        },
        {
          "name": "Capacité de charge",
          "value": "200kg"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de bar"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles de bar"
        }
      ],
      "colors": [
        {
          "name": "Noyer",
          "hex": "#6B4A33"
        },
        {
          "name": "Chêne clair",
          "hex": "#C8A27A"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H1cd3d7116f0b468aae29b8d279da5b85S.jpg",
        "https://sc04.alicdn.com/kf/Hb0951d15acf34b77b70246095be02b1fe.jpg",
        "https://sc04.alicdn.com/kf/Hbeb3bbff60904a4186afe9eb1956b1afj.jpg",
        "https://sc04.alicdn.com/kf/H033ad621af384612b23e036f75e74ee3x.jpg",
        "https://sc04.alicdn.com/kf/H04c684b277c44dd28e23f0ad7ee63b08g.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601856493382.html",
        "productId": "1601856493382",
        "subject": "Chaise de bar design vintage en bois massif, tabouret haut, chaise pour table d’îlot, chaise haute de style antique pour la maison",
        "wholesale": "102,23-116,36 € / pièce",
        "purchase": 102.23,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "chaise-nordique-frene",
      "slug": "chaise-nordique-frene",
      "name": "Chaise Nordique frêne",
      "category": "chaises",
      "price": 260,
      "rentPerDay": 0,
      "description": "Frêne massif et assise garnie, la chaise scandinave simple et chaleureuse.",
      "details": "Fiche publiée : Chaise en bois d'intérieur moderne de haute qualité, design nordique Simple, pour café, restaurant, salle à manger, chaise en bois.",
      "dimensions": {
        "largeur": 52,
        "hauteur": 75,
        "profondeur": 43
      },
      "materials": [
        "Frêne massif",
        "Cuir PU"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Matériel",
          "value": "En bois"
        },
        {
          "name": "Application",
          "value": "Salon, Salle à manger"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Modèle en bois",
          "value": "Bois massif"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu"
        },
        {
          "name": "Jambes",
          "value": "Bois"
        },
        {
          "name": "Garantie",
          "value": "1 an"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "Lin"
        },
        {
          "name": "Couleurs",
          "value": "En option"
        },
        {
          "name": "Matériau",
          "value": "Bois + PU"
        },
        {
          "name": "Essence de bois",
          "value": "Frêne"
        },
        {
          "name": "Matériau de la structure",
          "value": "Bois"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Taille",
          "value": "52*75*43cm"
        }
      ],
      "colors": [
        {
          "name": "Chêne clair",
          "hex": "#C8A27A"
        },
        {
          "name": "Noyer",
          "hex": "#6B4A33"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hb24173eb60974229a21b96637930941aX.jpg",
        "https://sc04.alicdn.com/kf/H9000599beac24ac08d0d60c20ce5485eQ.png",
        "https://sc04.alicdn.com/kf/H247503f082264a809bf3ac5e606e218f6.png",
        "https://sc04.alicdn.com/kf/H7e4382743039408193d91f3aafe0e5e5R.png",
        "https://sc04.alicdn.com/kf/Hdf9c588b7a4142f0873575fe5cf8c171K.jpg",
        "https://sc04.alicdn.com/kf/Hd62d73e4700f4a179f3fe55acaa995d9f.png"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1600368073664.html",
        "productId": "1600368073664",
        "subject": "Chaise en bois d'intérieur moderne de haute qualité, design nordique Simple, pour café, restaurant, salle à manger, chaise en bois",
        "wholesale": "32,92-43,26 € / pièce",
        "purchase": 32.92,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "chaise-arrondie-moutarde",
      "slug": "chaise-arrondie-moutarde",
      "name": "Chaise Arrondie",
      "category": "chaises",
      "price": 260,
      "rentPerDay": 0,
      "description": "Dossier arrondi, assise rembourrée et pieds fins en métal, en blanc ou jaune moutarde.",
      "details": "Fiche publiée : Chaise de salle à manger en velours, mobilier de luxe moderne, design nordique, nouveau design, vente en gros.",
      "dimensions": {
        "largeur": 48,
        "hauteur": 89,
        "profondeur": 53
      },
      "materials": [
        "Cuir PU",
        "Métal"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Matériel",
          "value": "Similicuir"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu"
        },
        {
          "name": "Jambe",
          "value": "métal"
        },
        {
          "name": "Matériau de couverture",
          "value": "Cuir PU"
        },
        {
          "name": "Taille",
          "value": "89*48*53cm"
        },
        {
          "name": "Couleur",
          "value": "Au choix, Blanc, Jaune"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F2EE"
        },
        {
          "name": "Jaune moutarde",
          "hex": "#D1A43C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H3b946683a8484766b23061e3c3e8cb81H.jpg",
        "https://sc04.alicdn.com/kf/H922396c58cfa4fc880d5e51d9d190eaeh.png",
        "https://sc04.alicdn.com/kf/Hdffe05086f9a447993e812922b31aaack.png",
        "https://sc04.alicdn.com/kf/Hefef627a2054410f85f7003f8ac9d06ae.png",
        "https://sc04.alicdn.com/kf/Hcaa23b71be504c40a5d0ad555f8826a1n.jpg",
        "https://sc04.alicdn.com/kf/H0097fe903f104f7daf0de01e09d89b4a2.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1600369367256.html",
        "productId": "1600369367256",
        "subject": "Chaise de salle à manger en velours, mobilier de luxe moderne, design nordique, nouveau design, vente en gros",
        "wholesale": "33,86-45,14 € / pièce",
        "purchase": 33.86,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "fauteuil-lounge-bois",
      "slug": "fauteuil-lounge-bois",
      "name": "Fauteuil Lounge bois",
      "category": "chaises",
      "price": 340,
      "rentPerDay": 0,
      "description": "Bois apparent, coussins épais et housse amovible pour un coin lecture.",
      "details": "Fiche publiée : Chaise individuelle en bois moderne et confortable à prix abordable, idéale pour salon, appartement, hôtel, loisirs et détente.",
      "dimensions": {
        "largeur": 60,
        "hauteur": 70,
        "profondeur": 60
      },
      "materials": [
        "Bois",
        "Tissu"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Housse amovible, Moelleux"
        },
        {
          "name": "Matériel",
          "value": "Bois"
        },
        {
          "name": "Application",
          "value": "Salon, Salle à manger, Appartement, Hôtel"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu, Chine"
        },
        {
          "name": "Caractéristique",
          "value": "Confortable"
        },
        {
          "name": "Utilisation",
          "value": "Mobilier de salon"
        },
        {
          "name": "Fonction",
          "value": "Mobilier de maison Salon Chambre"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Taille",
          "value": "60*60*70 cm"
        },
        {
          "name": "Couleur",
          "value": "Vert kaki, Ardoisé, Marron"
        }
      ],
      "colors": [
        {
          "name": "Vert kaki",
          "hex": "#5F6B45"
        },
        {
          "name": "Ardoise",
          "hex": "#5A6068"
        },
        {
          "name": "Marron",
          "hex": "#6B4A33"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H3d6da27d5525434087beb05d36601d8az.jpg",
        "https://sc04.alicdn.com/kf/H6b7a992176b4430cb4932f1a743514cf7.jpg",
        "https://sc04.alicdn.com/kf/H590c3538e3884c03a1d95b022858704cd.jpg",
        "https://sc04.alicdn.com/kf/H434d4bd104374c4ea37033551a6b7cd9u.jpg",
        "https://sc04.alicdn.com/kf/Hcb05343b661f4d3abb8048d7baff95ac8.jpg",
        "https://sc04.alicdn.com/kf/H2fbf3a335861473fb4318817f2ba3ab7c.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601689753916.html",
        "productId": "1601689753916",
        "subject": "Chaise individuelle en bois moderne et confortable à prix abordable, idéale pour salon, appartement, hôtel, loisirs et détente",
        "wholesale": "34,80-55,48 € / pièce",
        "purchase": 34.8,
        "transport": 95,
        "moq": 2
      }
    },
    {
      "id": "fauteuil-inclinable-velours",
      "slug": "fauteuil-inclinable-velours",
      "name": "Fauteuil Inclinable velours",
      "category": "chaises",
      "price": 320,
      "rentPerDay": 0,
      "description": "Velours et bois, dossier réglable : le fauteuil de détente aux lignes simples.",
      "details": "Fiche publiée : Fauteuil inclinable de salon en bois, tissu et velours, confortable, nouveau modèle au style simple, moderne, minimaliste et tendance, à prix bas.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Bois",
        "Velours"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Réglable"
        },
        {
          "name": "Matériel",
          "value": "Bois"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Chambre, Hôtel, Appartement, Installations de loisirs, Villa"
        },
        {
          "name": "Style de conception",
          "value": "Contemporain"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Modèle",
          "value": "Chaise de loisirs"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu, Chine"
        },
        {
          "name": "Usage spécifique",
          "value": "Fauteuil de salon"
        },
        {
          "name": "Usage général",
          "value": "Fauteuil de salon"
        },
        {
          "name": "Type",
          "value": "Mobilier de salon, Meubles de salon"
        },
        {
          "name": "Apparence",
          "value": "Style moderne"
        },
        {
          "name": "Garantie",
          "value": "5 ans"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        }
      ],
      "colors": [
        {
          "name": "Vert sauge",
          "hex": "#8A9A7B"
        },
        {
          "name": "Gris",
          "hex": "#9A9A96"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hc05f3b3d234345d3959b8f2de711a4f2l.jpg",
        "https://sc04.alicdn.com/kf/Hb3b2e2dd131f4a2ba4fe91d5eeec9ea7B.jpg",
        "https://sc04.alicdn.com/kf/H18287aee3790471d8f192241fa3cd7010.jpg",
        "https://sc04.alicdn.com/kf/Hdb103319ffb7440cac655074dca5ddc6A.jpg",
        "https://sc04.alicdn.com/kf/H4d07d19924c54d148f4570ba6933aa7bs.jpg",
        "https://sc04.alicdn.com/kf/H8e36ce9130e34eac8ac0bf63a27758a9U.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601195116773.html",
        "productId": "1601195116773",
        "subject": "Fauteuil inclinable de salon en bois, tissu et velours, confortable, nouveau modèle au style simple, moderne, minimaliste et tendance, à prix bas",
        "wholesale": "27,27-40,44 € / pièce",
        "purchase": 27.27,
        "transport": 95,
        "moq": 2
      }
    },
    {
      "id": "chaise-bistrot-croisee",
      "slug": "chaise-bistrot-croisee",
      "name": "Chaise Bistrot croisée",
      "category": "chaises",
      "price": 230,
      "rentPerDay": 0,
      "description": "Dossier en X et bois massif, l’esprit maison de campagne autour de la table.",
      "details": "Fiche publiée : Chaises empilables modernes en bois massif de style ferme pour salle à manger, mariage et banquet, à dossier en X, Crossback, pour location.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 92,
        "profondeur": 0
      },
      "materials": [
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois massif"
        },
        {
          "name": "Application",
          "value": "Extérieur, Hôtel, Hall, mariage, événement"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Antique"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Durable, STABLE, Empilable"
        },
        {
          "name": "Utilisation intérieure/extérieure",
          "value": "Intérieur, Extérieur"
        },
        {
          "name": "Couleur de la structure",
          "value": "bois, blanc, noir, or"
        },
        {
          "name": "Matériau principal",
          "value": "Bois massif"
        },
        {
          "name": "Utilisation",
          "value": "mariage, événement, banquet, fête"
        },
        {
          "name": "Garantie de qualité",
          "value": "5 ans"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise d'hôtel"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles d'Hôtel"
        },
        {
          "name": "Taille",
          "value": "Environ 92 cm de hauteur"
        },
        {
          "name": "Couleur",
          "value": "Bois, Blanc, Noir, Or"
        }
      ],
      "colors": [
        {
          "name": "Bois naturel",
          "hex": "#B98A5E"
        },
        {
          "name": "Blanc",
          "hex": "#F4F2EE"
        },
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hd4245a2c305140e3a7719d02994f3324F.png",
        "https://sc04.alicdn.com/kf/H2c3ef02ba3b443679a1caf46f23cd2aeh.jpeg",
        "https://sc04.alicdn.com/kf/Hb746bd9e626a42e7802344681674470bw.jpeg",
        "https://sc04.alicdn.com/kf/H861fb49363444b81b53dec7b412ca850o.jpeg",
        "https://sc04.alicdn.com/kf/H7f9926e4f121476196df46689d19e6230.jpeg",
        "https://sc04.alicdn.com/kf/Hace6149add834d8a81635adb90529d798.jpeg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Sino Perfect Furniture",
          "storeUrl": "https://sinoperfect.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601671187310.html",
        "productId": "1601671187310",
        "subject": "Chaises empilables modernes en bois massif de style ferme pour salle à manger, mariage et banquet, à dossier en X, Crossback, pour location",
        "wholesale": "23,51-28,21 € / pièce",
        "purchase": 23.51,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "chaise-rotin-retro",
      "slug": "chaise-rotin-retro",
      "name": "Chaise Rotin rétro",
      "category": "chaises",
      "price": 230,
      "rentPerDay": 0,
      "description": "Bois massif et assise en rotin tressé, une chaise rétro qui s’empile.",
      "details": "Fiche publiée : Vente en gros de chaises nordiques empilables en bois massif rétro en rotin pour café, restaurant, désherbage, fête, banquet, événement.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 92,
        "profondeur": 0
      },
      "materials": [
        "Bois massif",
        "Rotin"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois massif"
        },
        {
          "name": "Application",
          "value": "Extérieur, Hôtel, Hall, Mariage, Événement"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Antique"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Dispositif",
          "value": "Portable, Écologique, Durable, Résistant à l'eau, Empilable, Facile à transporter"
        },
        {
          "name": "Utilisation intérieure/extérieure",
          "value": "Intérieur, Extérieur"
        },
        {
          "name": "Couleur du cadre",
          "value": "Bois, Blanc, Noir, Or"
        },
        {
          "name": "Matériel principal",
          "value": "Bois massif"
        },
        {
          "name": "Utilisation",
          "value": "Mariage, événement, banquet, fête"
        },
        {
          "name": "Garantie de qualité",
          "value": "5 années"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise d'hôtel"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles d'Hôtel"
        },
        {
          "name": "Taille",
          "value": "Autour de 92cm de hauteur"
        },
        {
          "name": "Couleur",
          "value": "Bois, Blanc, Noir, Or"
        }
      ],
      "colors": [
        {
          "name": "Bois naturel",
          "hex": "#B98A5E"
        },
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Blanc",
          "hex": "#F4F2EE"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H42091c6879c140e9884d7a58b65eeb43f.jpg",
        "https://sc04.alicdn.com/kf/H535688f44b4a4922a83bb6bb7a90031cX.jpg",
        "https://sc04.alicdn.com/kf/H573747851e0a490c9debd09d28f56653e.jpg",
        "https://sc04.alicdn.com/kf/H498834efb406476ba6659e1e2bd008915.jpg",
        "https://sc04.alicdn.com/kf/H37ec2944271c4ae4b437f5dbdc1aef9ax.jpg",
        "https://sc04.alicdn.com/kf/Hccefab9bd95e48808d6af1cdd2c478a6H.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Sino Perfect Furniture",
          "storeUrl": "https://sinoperfect.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601601268058.html",
        "productId": "1601601268058",
        "subject": "Vente en gros de chaises nordiques empilables en bois massif rétro en rotin pour café, restaurant, désherbage, fête, banquet, événement",
        "wholesale": "23,51-28,21 € / pièce",
        "purchase": 23.51,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "chaise-louis-campagne",
      "slug": "chaise-louis-campagne",
      "name": "Chaise Louis campagne",
      "category": "chaises",
      "price": 230,
      "rentPerDay": 0,
      "description": "Dossier médaillon ajouré et bois massif : le charme d’une chaise française ancienne.",
      "details": "Fiche publiée : Chaises en bois massif de style rustique français, vintage et Louis, pour mariages, hôtels, fêtes et banquets, vente en gros.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 92,
        "profondeur": 0
      },
      "materials": [
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois massif"
        },
        {
          "name": "Application",
          "value": "Extérieur, Hôtel, Hall, Mariage, Événement"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Antique"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Dispositif",
          "value": "Portable, Écologique, Durable, Résistant à l'eau"
        },
        {
          "name": "Utilisation intérieure/extérieure",
          "value": "Intérieur, Extérieur"
        },
        {
          "name": "Couleur du cadre",
          "value": "Bois, blanc, noir, doré"
        },
        {
          "name": "Matériau principal",
          "value": "Bois massif"
        },
        {
          "name": "Utilisation",
          "value": "Mariage, événement, banquet, fête"
        },
        {
          "name": "Garantie qualité",
          "value": "5 ans"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise d'hôtel"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier commercial"
        },
        {
          "name": "Type",
          "value": "Meubles d'Hôtel"
        },
        {
          "name": "Taille",
          "value": "Autour de 92cm de hauteur"
        },
        {
          "name": "Couleur",
          "value": "Bois, Blanc, Noir, Or"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F2EE"
        },
        {
          "name": "Bois naturel",
          "hex": "#B98A5E"
        },
        {
          "name": "Doré",
          "hex": "#C8A45C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hf506588fb1f54b0195fde5a5e1c954efg.jpeg",
        "https://sc04.alicdn.com/kf/Ha6beaf28917c4198b8ced0690c150d66I.jpg",
        "https://sc04.alicdn.com/kf/H10ece7bd1e0b4d3e84c0af98e503e264o.jpg",
        "https://sc04.alicdn.com/kf/H833bfdfe5f734bb28c01dca3670d35eew.jpg",
        "https://sc04.alicdn.com/kf/H8acb6b0dc0d0470bbc6839565389d251d.jpg",
        "https://sc04.alicdn.com/kf/H5178289bd9f9433e8ef15bd0a775bcafH.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Sino Perfect Furniture",
          "storeUrl": "https://sinoperfect.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601601166469.html",
        "productId": "1601601166469",
        "subject": "Chaises en bois massif de style rustique français, vintage et Louis, pour mariages, hôtels, fêtes et banquets, vente en gros",
        "wholesale": "23,51-28,21 € / pièce",
        "purchase": 23.51,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "chaise-galbee-doree",
      "slug": "chaise-galbee-doree",
      "name": "Chaise Galbée dorée",
      "category": "chaises",
      "price": 260,
      "rentPerDay": 0,
      "description": "Assise rembourrée aux lignes douces et pieds en métal doré.",
      "details": "Fiche publiée : Chaise de salle à manger de luxe moderne, chaise d'appoint rembourrée avec pieds en métal doré pour hôtel, salon, appartement.",
      "dimensions": {
        "largeur": 59,
        "hauteur": 83,
        "profondeur": 55
      },
      "materials": [
        "Cuir PU",
        "Métal doré"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable, Écologique"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Hôtel"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Type de mouvement",
          "value": "Fixe"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Garantie",
          "value": "1 an"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "Cuir"
        },
        {
          "name": "Utilisation",
          "value": "Hôtel, restaurant, banquet, accueil, café"
        },
        {
          "name": "Caractéristique",
          "value": "Écologique"
        },
        {
          "name": "Style",
          "value": "Mobilier de salle à manger moderne européen"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, restaurant, banquet, maison"
        },
        {
          "name": "Couleur",
          "value": "En option"
        },
        {
          "name": "Essence de bois",
          "value": "Bouleau massif"
        },
        {
          "name": "Taille",
          "value": "83*59*55cm"
        }
      ],
      "colors": [
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        },
        {
          "name": "Rose poudré",
          "hex": "#D9B2A9"
        },
        {
          "name": "Vert sauge",
          "hex": "#8A9A7B"
        },
        {
          "name": "Gris",
          "hex": "#9A9A96"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H9d587ca63e0c4c278caf68fcbb613988J.jpg",
        "https://sc04.alicdn.com/kf/H807cbd9e212348c19c9e7350a148e6e0V.jpg",
        "https://sc04.alicdn.com/kf/Hd24f39c457004274b2207738de71360dk.jpg",
        "https://sc04.alicdn.com/kf/Hbbadfdf3a0e842e3b4ba2b9ea08a5ba6k.jpg",
        "https://sc04.alicdn.com/kf/H79457b5f388848cb80e01e5235e01578r.jpg",
        "https://sc04.alicdn.com/kf/H1966e43552764d9eae7c3d161fe0431bV.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1602034928992.html",
        "productId": "1602034928992",
        "subject": "Chaise de salle à manger de luxe moderne, chaise d'appoint rembourrée avec pieds en métal doré pour hôtel, salon, appartement",
        "wholesale": "31,79-33,87 € / pièce",
        "purchase": 31.79,
        "transport": 65,
        "moq": 2
      }
    }
  ];
  // 2026-12-16 : canapés tendance (courbes en velours, cannage, angle profond, modulable, extérieur tressé),
  // chez les mêmes trois fournisseurs.
  const trendSofas: Product[] = [
    {
      "id": "canape-cannage-chene",
      "slug": "canape-cannage-chene",
      "name": "Canapé Cannage",
      "category": "canapes",
      "price": 1940,
      "rentPerDay": 0,
      "description": "Bois massif, joues en cannage et coussins moelleux : le canapé trois places aux matières naturelles.",
      "details": "Fiche publiée : Canapé moderne haut de gamme en tissu rembourré avec dossier en bois pour salon et hôtel.",
      "dimensions": {
        "largeur": 200,
        "hauteur": 64,
        "profondeur": 100
      },
      "materials": [
        "Bois massif",
        "Rotin",
        "Tissu"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Bois"
        },
        {
          "name": "Application",
          "value": "Appartement, Chambre, Hall, Hôtel, Salon, Villa"
        },
        {
          "name": "Dispositif",
          "value": "Confortable, Durable, Écologique"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Type de canapé",
          "value": "Fixe"
        },
        {
          "name": "Point d'origine",
          "value": "Chine"
        },
        {
          "name": "Rembourrage",
          "value": "Mousse"
        },
        {
          "name": "Revêtement",
          "value": "Tissu"
        },
        {
          "name": "Dossier",
          "value": "Coussins"
        },
        {
          "name": "Matériau des pieds",
          "value": "Fer"
        },
        {
          "name": "Style de bras",
          "value": "Droit"
        },
        {
          "name": "Taille",
          "value": "200*100*64CM, 94*94*64CM, 92* 100*64CM, 95*90*37CM, 100*100*64CM, 292* 100*64CM"
        }
      ],
      "colors": [
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        },
        {
          "name": "Noyer",
          "hex": "#6B4A33"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hab3427d78b6f460ab97443890984f7b7j.jpg",
        "https://sc04.alicdn.com/kf/H3085fee3861d4114a05f53b6829fa6f2C.jpg",
        "https://sc04.alicdn.com/kf/Hbea85dd6d8924781a754ca9048a98d880.jpg",
        "https://sc04.alicdn.com/kf/H7e6ffb7daba7497aae7cd7487be3c4a0i.jpg",
        "https://sc04.alicdn.com/kf/Hed23cdd94d224e61968896172b33028d3.jpg",
        "https://sc04.alicdn.com/kf/H31b4f9eb0c02402cb0925e7104ee10e8U.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1602037575103.html",
        "productId": "1602037575103",
        "subject": "Canapé moderne haut de gamme en tissu rembourré avec dossier en bois pour salon et hôtel",
        "wholesale": "410,10-473,20 € / pièce",
        "purchase": 473.2,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-jardin-corde",
      "slug": "canape-jardin-corde",
      "name": "Canapé de jardin Tressé",
      "category": "canapes",
      "price": 1410,
      "rentPerDay": 0,
      "description": "Assise tressée façon corde et coussins épais, pour la terrasse ou le balcon.",
      "details": "Fiche publiée : Canapé d'extérieur en rotin, chaise de jardin, canapé en rotin pour deux ou trois personnes, canapé en rotin tressé pour balcon, combinaison de canapés en rotin.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Rotin tressé",
        "Métal",
        "Tissu d’extérieur"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Fonte"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Extérieur, Parc, Cour"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Plié",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Rangement"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Set de jardin"
        },
        {
          "name": "Utilisation Générale",
          "value": "Meubles d'extérieur"
        }
      ],
      "colors": [
        {
          "name": "Bois naturel",
          "hex": "#B98A5E"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hb7a775e78a8b439f959524613123bccf2.jpg",
        "https://sc04.alicdn.com/kf/Hef0c11c48eb549a28a25b4aa2f29cee1J.jpg",
        "https://sc04.alicdn.com/kf/H82ba08029baf44de982037e82a3af68fk.jpg",
        "https://sc04.alicdn.com/kf/Ha1815ce9d5694e78b22bb7d5b27b7e06c.jpg",
        "https://sc04.alicdn.com/kf/H26cfcbc07748452e99cc6a5ec9017f1cE.jpg",
        "https://sc04.alicdn.com/kf/Hecf658e7cce7431d81cb8ceb2694f0f2W.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Tongshen Furniture",
          "storeUrl": "https://tosenfurnishing.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601797101049.html",
        "productId": "1601797101049",
        "subject": "Canapé d'extérieur en rotin, chaise de jardin, canapé en rotin pour deux ou trois personnes, canapé en rotin tressé pour balcon, combinaison de canapés en rotin",
        "wholesale": "242,13-275,60 € / pièce",
        "purchase": 275.6,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-angle-gris",
      "slug": "canape-angle-gris",
      "name": "Canapé d'angle Nuage",
      "category": "canapes",
      "price": 1480,
      "rentPerDay": 0,
      "description": "Grand angle profond en tissu gris, pour s’installer à plusieurs.",
      "details": "Fiche publiée : Meubles modernes de canapé type L, ensemble composé de tissu, pour salon.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Tissu"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon"
        },
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu, Chine"
        },
        {
          "name": "Type",
          "value": "Meubles De salon"
        },
        {
          "name": "Apparence",
          "value": "Moderne"
        },
        {
          "name": "Couleur",
          "value": "Sur demande, En option"
        },
        {
          "name": "Utilisation",
          "value": "Accueil, hôtel, salon, café"
        },
        {
          "name": "Style",
          "value": "À la mode"
        },
        {
          "name": "Taille",
          "value": "En option"
        }
      ],
      "colors": [
        {
          "name": "Gris",
          "hex": "#9A9A96"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/HTB1CTDzg_dYBeNkSmLyq6xfnVXal.jpg",
        "https://sc04.alicdn.com/kf/HTB1Cj03pCtYBeNjSspaq6yOOFXal.jpg",
        "https://sc04.alicdn.com/kf/HTB1.fRhpqmWBuNjy1Xaq6xCbXXaL.jpg",
        "https://sc04.alicdn.com/kf/HTB1SxbegZuYBuNkSmRyq6AA3pXa0.jpg",
        "https://sc04.alicdn.com/kf/HTB1Kr7npXuWBuNjSszbq6AS7FXai.jpg",
        "https://sc04.alicdn.com/kf/HTB1A7XQpCBYBeNjy0Feq6znmFXaK.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_60756253993.html",
        "productId": "60756253993",
        "subject": "Meubles modernes de canapé type L, ensemble composé de tissu, pour salon",
        "wholesale": "169,26-300,90 € / pièce",
        "purchase": 300.9,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-modulable-pouf",
      "slug": "canape-modulable-pouf",
      "name": "Canapé Modulable et pouf",
      "category": "canapes",
      "price": 1360,
      "rentPerDay": 0,
      "description": "Lignes nordiques, pieds en bois et pouf assorti, en jaune moutarde ou bleu nuit.",
      "details": "Fiche publiée : Canapé modulable en tissu pour salon, style nordique moderne, à prix abordable.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Tissu",
        "Bois"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon"
        },
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Type de canapé",
          "value": "Fixe"
        },
        {
          "name": "Modèle",
          "value": "Canapé"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Sofa de salle de séjour"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Modèle régional",
          "value": "Style européen"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        }
      ],
      "colors": [
        {
          "name": "Jaune moutarde",
          "hex": "#D1A43C"
        },
        {
          "name": "Bleu nuit",
          "hex": "#2C3A57"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hac5f77f9ba9e4fdd81b97af9d9689b8cQ.png",
        "https://sc04.alicdn.com/kf/Hce78b9a03c97467fbe6df53ebecc8ab0j.png",
        "https://sc04.alicdn.com/kf/H6b1d65b8b05043a3baf0bb70ea05b1f0G.png",
        "https://sc04.alicdn.com/kf/H94ca3fb0c94048b5aefdf7d73aa579067.png",
        "https://sc04.alicdn.com/kf/H61c33380179443eb83381c2b2e642f2cR.png",
        "https://sc04.alicdn.com/kf/Hdd456c1073664202b7790a6f649887726.png"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1600308364929.html",
        "productId": "1600308364929",
        "subject": "Canapé modulable en tissu pour salon, style nordique moderne, à prix abordable",
        "wholesale": "93,10-253,89 € / pièce",
        "purchase": 253.89,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-meridienne-bleu",
      "slug": "canape-meridienne-bleu",
      "name": "Canapé Méridienne",
      "category": "canapes",
      "price": 1360,
      "rentPerDay": 0,
      "description": "Méridienne en tissu bleu canard, coussins généreux et petits pieds noirs.",
      "details": "Fiche publiée : Canapé en tissu moderne de Style nordique, meubles de maison en tissu, en coupe, populaire, pour salon.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Tissu"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon"
        },
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Type de canapé",
          "value": "Fixe"
        },
        {
          "name": "Modèle",
          "value": "Canapé"
        },
        {
          "name": "Point d'origine",
          "value": "Jiangsu"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Sofa de salle de séjour"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier maison"
        },
        {
          "name": "Modèle régional",
          "value": "Style européen"
        },
        {
          "name": "Aspect",
          "value": "Moderne"
        }
      ],
      "colors": [
        {
          "name": "Bleu canard",
          "hex": "#1E8A8A"
        },
        {
          "name": "Gris",
          "hex": "#9A9A96"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hb55ae468cf2b4cf0ab6ce9eb17c29b01G.png",
        "https://sc04.alicdn.com/kf/Hcf9ed97665e844eb8c545730715d2049I.png",
        "https://sc04.alicdn.com/kf/H9166fdb9534543e5a49e98d907606ed4c.png",
        "https://sc04.alicdn.com/kf/H8ecac838a07b479b8819f42c5535e004N.png",
        "https://sc04.alicdn.com/kf/H9f268268726740e7964ff32fa212119dq.png",
        "https://sc04.alicdn.com/kf/H2aaf0c0b6b554e1badab116427bfff640.png"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Wuxi Ideal Furniture",
          "storeUrl": "https://idealfurniture.en.alibaba.com/",
          "origin": "Jiangsu, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1600310720868.html",
        "productId": "1600310720868",
        "subject": "Canapé en tissu moderne de Style nordique, meubles de maison en tissu, en coupe, populaire, pour salon",
        "wholesale": "93,10-253,89 € / pièce",
        "purchase": 253.89,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-courbe-vert",
      "slug": "canape-courbe-vert",
      "name": "Canapé Courbe velours vert",
      "category": "canapes",
      "price": 1430,
      "rentPerDay": 0,
      "description": "Velours vert, dossier tout en courbes et base en acier doré : la pièce forte du salon.",
      "details": "Fiche publiée : Meubles de mariage Offre Spéciale décoration de la maison canapé en acier inoxydable mariée et marié ensemble de canapé vert meubles pour fête événement hôtel.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Velours",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Acier inoxydable, Acier inoxydable/tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Durable"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Type de canapé",
          "value": "Fixe"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Matériau des pieds",
          "value": "Acier inoxydable"
        },
        {
          "name": "Couleur du cadre",
          "value": "Blanc"
        },
        {
          "name": "Couleurs disponibles",
          "value": "Blanc, rouge, rose, vert, orange, jaune et ainsi de suite"
        },
        {
          "name": "Utilisation",
          "value": "Mariage, événement, banquet, salon, hôtel"
        },
        {
          "name": "Taille",
          "value": "Sur mesure"
        },
        {
          "name": "Garantie Qualité",
          "value": "5 années"
        }
      ],
      "colors": [
        {
          "name": "Vert émeraude",
          "hex": "#1F6B52"
        },
        {
          "name": "Rose poudré",
          "hex": "#D9B2A9"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H753591b5d0b34641aef83625b51c4658F.jpg",
        "https://sc04.alicdn.com/kf/H476c656a75a642488f99ae71b8d64437n.jpg",
        "https://sc04.alicdn.com/kf/H524eb6f3a017462c94eca5cc05c429b64.jpg",
        "https://sc04.alicdn.com/kf/H562b4a33145941d7b6ff0f2aadad0b45B.jpg",
        "https://sc04.alicdn.com/kf/H9037d9a6aadd4c17a38684c8635dfbbf1.jpg",
        "https://sc04.alicdn.com/kf/H85064f9a76774017bf606517e9fdf2ecS.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": true,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Sino Perfect Furniture",
          "storeUrl": "https://sinoperfect.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601363974237.html",
        "productId": "1601363974237",
        "subject": "Meubles de mariage Offre Spéciale décoration de la maison canapé en acier inoxydable mariée et marié ensemble de canapé vert meubles pour fête événement hôtel",
        "wholesale": "141,05-282,10 € / pièce",
        "purchase": 282.1,
        "transport": 260,
        "moq": 2
      }
    },
    {
      "id": "canape-courbe-terracotta",
      "slug": "canape-courbe-terracotta",
      "name": "Canapé Courbe terracotta",
      "category": "canapes",
      "price": 1430,
      "rentPerDay": 0,
      "description": "Velours terracotta et lignes arrondies, une touche chaude et rétro.",
      "details": "Fiche publiée : Ensemble de canapés en velours orange pour mariés, avec pieds en acier inoxydable — mobilier d’intérieur très demandé pour la décoration de mariage, les hôtels, les événements et les fêtes.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Velours",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Acier inoxydable"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel"
        },
        {
          "name": "Dispositif",
          "value": "Écologique, Durable"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "Non"
        },
        {
          "name": "Type de canapé",
          "value": "Fixe"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, Chine"
        },
        {
          "name": "Matériau des pieds",
          "value": "Acier inoxydable"
        },
        {
          "name": "Couleur de la structure",
          "value": "Blanc"
        },
        {
          "name": "Matériau",
          "value": "Acier inoxydable / tissu"
        },
        {
          "name": "Couleurs disponibles",
          "value": "Blanc, rouge, rose, vert, orange, jaune et autres"
        },
        {
          "name": "Utilisation",
          "value": "Mariage, événement, banquet, salon, hôtel"
        },
        {
          "name": "Garantie de qualité",
          "value": "5 ans"
        },
        {
          "name": "Taille",
          "value": "Sur mesure"
        }
      ],
      "colors": [
        {
          "name": "Terracotta",
          "hex": "#B5652E"
        },
        {
          "name": "Jaune moutarde",
          "hex": "#D1A43C"
        },
        {
          "name": "Crème",
          "hex": "#EFE6D6"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hd2ae0744e48a4ea5b3ab315c38ab3810o.jpg",
        "https://sc04.alicdn.com/kf/Hf0913f184139436cb366d706bc1b60923.jpg",
        "https://sc04.alicdn.com/kf/H74d229e6f12d44fa9a244d9200938bf1B.jpg",
        "https://sc04.alicdn.com/kf/Hfa974227083841e0a900d68385bb5d86j.jpg",
        "https://sc04.alicdn.com/kf/H3b7042f4b23843209bb4dcecfbf3b9266.jpg",
        "https://sc04.alicdn.com/kf/H167322317e4540be9624161189de3138K.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Foshan Sino Perfect Furniture",
          "storeUrl": "https://sinoperfect.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/x_1601363988061.html",
        "productId": "1601363988061",
        "subject": "Ensemble de canapés en velours orange pour mariés, avec pieds en acier inoxydable — mobilier d’intérieur très demandé pour la décoration de mariage, les hôtels, les événements et les fêtes",
        "wholesale": "141,05-282,10 € / pièce",
        "purchase": 282.1,
        "transport": 260,
        "moq": 2
      }
    }
  ];
  const catalog: Product[] = [...trendChairs, ...trendSofas, ...homePieces];
  const ids = new Set(catalog.map((product) => product.id));

  return {
    products: catalog,
    categories,
    reviews: reviews.filter((review) => !review.productId || ids.has(review.productId)),
    promotions: [
      {
        id: "pro_maison",
        code: "MAISON10",
        label: "Pour les projets de la maison",
        percent: 10,
        active: true,
      },
    ],
    orders,
    rentals,
    reservations,
    quotes,
  };
}
