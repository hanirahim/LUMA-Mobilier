import type { Address, Category, CategoryId, CollectionId, Database, Order, Product, Profile, Quote, Rental, Reservation, Review } from "./types";
import { withFixes } from "./catalogue-fixes";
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
        "Fiche publiée : Chaise de salle à manger moderne en velours, coussin rembourré, pieds en acier inoxydable doré, design de luxe pour hôtel, restaurant, maison et café.",
      dimensions: { largeur: 61, hauteur: 84, profondeur: 61 },
      materials: ["Velours", "Métal"],
      specs: [{"name": "Dispositif", "value": "Ergonomique"}, {"name": "Matériel", "value": "Velours"}, {"name": "Application", "value": "Salle à manger"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Jambes", "value": "Métal"}, {"name": "Garantie", "value": "2"}, {"name": "Matériau de rembourrage", "value": "Velours"}, {"name": "Utilisation spécifique", "value": "Chaise"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Mobilier de salle à manger"}, {"name": "Taille", "value": "60*60*83CM"}],
      colors: [
        { name: "Doré doux", hex: "#C5A46D" },
        { name: "Sable", hex: "#E7DED1" },
      ],
      images: ["/produits/chaise-velours-or/1.webp","/produits/chaise-velours-or/2.webp","/produits/chaise-velours-or/3.webp","/produits/chaise-velours-or/4.webp","/produits/chaise-velours-or/5.webp","/produits/chaise-velours-or/6.webp"],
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
        "Fiche publiée : 2025 Minyu chaise de luxe haut de gamme en bois de frêne massif en ébène couleur personnalisée cadre en bois chaise de salle à manger rembourrée pour bureau à domicile.",
      dimensions: { largeur: 62, hauteur: 86, profondeur: 64 },
      materials: ["Bois massif", "Velours"],
      specs: [{"name": "Dispositif", "value": "Durable"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Bureau à la maison, Salon, Salle à manger"}, {"name": "Style de conception", "value": "Ferme"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Modèle en bois", "value": "Bois massif"}, {"name": "Point d'origine", "value": "Shanghai, China"}, {"name": "Jambes", "value": "Bois"}, {"name": "Garantie", "value": "3 ans"}, {"name": "Matériau de rembourrage", "value": "Velours"}, {"name": "Nom du produit", "value": "Chaise en bois de salle à manger"}, {"name": "Utilisation", "value": "Mobilier de salle à manger"}, {"name": "Style", "value": "Luxe moderne"}, {"name": "Fonction", "value": "Salle à manger.Salon"}, {"name": "Couleur", "value": "Couleur personnalisée, BANKS TAUPE, CUSHING MELLOW"}, {"name": "Mot-clé", "value": "Chaise de salle à manger ; chaise de salle à manger d'hôtel de luxe"}, {"name": "OEM", "value": "Accepté"}, {"name": "Cadre", "value": "100 % bois massif"}, {"name": "Matériau principal", "value": "Bois massif + velours"}, {"name": "Utilisation spécifique", "value": "Chaise"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Mobilier de salle à manger"}, {"name": "Taille", "value": "Largeur 24 po x Profondeur 25 po x Hauteur 31,5 po"}],
      colors: [
        { name: "Noir", hex: "#171717" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: ["/produits/fauteuil-frene/1.webp","/produits/fauteuil-frene/2.webp","/produits/fauteuil-frene/3.webp","/produits/fauteuil-frene/4.webp","/produits/fauteuil-frene/5.webp"],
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
        "Fiche publiée : Table à manger ronde en chêne massif de style industriel moderne et luxueux pour 4 personnes, meubles pour la maison.",
      dimensions: { largeur: 152, hauteur: 76, profondeur: 152 },
      materials: ["Chêne massif"],
      specs: [{"name": "Dispositif", "value": "Imperméable, Durable, Fait main"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Salle à manger, Appartement, Ferme, Villa"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Modèle en bois", "value": "Bois massif"}, {"name": "Point d'origine", "value": "Shanghai, China"}, {"name": "Forme", "value": "Rond"}, {"name": "Jambes", "value": "Bois"}, {"name": "Matériau", "value": "Chêne"}, {"name": "Nom du produit", "value": "Ensemble de mobilier de salle à manger – table de salle à manger"}, {"name": "Couleur", "value": "Couleur personnalisée, Chêne Naturel"}, {"name": "Matériau principal", "value": "Bois massif"}, {"name": "Mots-clés", "value": "Table de salle à manger moderne"}, {"name": "Garantie", "value": "3 ans"}, {"name": "Qualité", "value": "Haute qualité"}, {"name": "Utilisation spécifique", "value": "Table à manger"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Mobilier de salle à manger"}, {"name": "Taille", "value": "30 po de hauteur x 48 po de diamètre, 30 po de hauteur x 60 po de diamètre"}],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["/produits/table-ronde-chene/1.webp","/produits/table-ronde-chene/2.webp","/produits/table-ronde-chene/3.webp","/produits/table-ronde-chene/4.webp","/produits/table-ronde-chene/5.webp","/produits/table-ronde-chene/6.webp"],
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
      images: ["/produits/tabouret-comptoir/1.webp","/produits/tabouret-comptoir/2.webp","/produits/tabouret-comptoir/3.webp","/produits/tabouret-comptoir/4.webp","/produits/tabouret-comptoir/5.webp","/produits/tabouret-comptoir/6.webp"],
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
        "Fiche publiée : Cadre de lit de rangement relevable en tissu bouclé Teddy, tailles Queen et King, personnalisable, mobilier de chambre OEM, vente en gros.",
      dimensions: { largeur: 160, hauteur: 120, profondeur: 200 },
      materials: ["Tissu", "Bois"],
      specs: [{"name": "Style de conception", "value": "Italien"}, {"name": "Dispositif", "value": "Réglable, Écologique, Durable, stockage, Rembourré, Confortable, Lit de rangement, LUXUEUX"}, {"name": "Point d'origine", "value": "Hebei, China"}, {"name": "Plié", "value": "NON"}, {"name": "Matériau de rembourrage", "value": "velours/tissu/chenille"}, {"name": "Taille du lit", "value": "Pleine, Tailles spéciales, Plein XL, JUMEAU, Roi californie, Double XL, KING, Reine"}, {"name": "Type de cadre de lit", "value": "Réglable, Printemps boîte"}, {"name": "Dimensions du matelas", "value": "160*190/140*190/80*190CM"}, {"name": "Structure de support", "value": "métal/bois/mousse/OEM"}, {"name": "Tissu", "value": "PU/velours/Bacos/chenille"}, {"name": "Design", "value": "personnalisable"}, {"name": "Autres dimensions", "value": "personnalisables"}, {"name": "Dimensions du lit", "value": "personnalisées"}, {"name": "Taille", "value": "OEM/SINGLE/DOUBLE/QUEEN/KING"}, {"name": "Couleur", "value": "Ardoisé, Marron, Gris clair, Bleu marine"}],
      colors: [
        { name: "Sable", hex: "#E7DED1" },
        { name: "Écru", hex: "#F3EDE3" },
      ],
      images: ["/produits/lit-coffre/1.webp","/produits/lit-coffre/2.webp","/produits/lit-coffre/3.webp","/produits/lit-coffre/4.webp","/produits/lit-coffre/5.webp"],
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
        "Fiche publiée : Tête de lit moderne Queen/King Size Boucle rembourrée en bois massif Cadre de lit populaire en mousse haute densité Meubles de chambre à coucher Double taille.",
      dimensions: { largeur: 160, hauteur: 125, profondeur: 210 },
      materials: ["Bouclé", "Bois massif"],
      specs: [{"name": "Dispositif", "value": "Personnalisé"}, {"name": "Matériel", "value": "Bois"}, {"name": "Application", "value": "Chambre"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Point d'origine", "value": "Binh Duong, Vietnam"}, {"name": "Utilisation spécifique", "value": "Garniture de Chambre à Coucher"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Mobilier de chambre à coucher"}, {"name": "Couleur", "value": "Ardoisé"}, {"name": "Size", "value": "87,5 \"L X 86,5\" L X 51 \"H"}],
      colors: [
        { name: "Écru", hex: "#F3EDE3" },
        { name: "Brun naturel", hex: "#8A6F55" },
      ],
      images: ["/produits/lit-boucle/1.webp","/produits/lit-boucle/2.webp","/produits/lit-boucle/3.webp","/produits/lit-boucle/4.webp","/produits/lit-boucle/5.webp","/produits/lit-boucle/6.webp"],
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
      specs: [{"name": "Matériel de la monture", "value": "Bois"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Dispositif", "value": "Écologique, Durable, Housse amovible, Confortable, Rembourré, LUXUEUX"}, {"name": "Type en bois", "value": "bois"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Modèle", "value": "Chambre doux"}, {"name": "Plié", "value": "NON"}, {"name": "Type de Panneau", "value": "Panneau de particules"}, {"name": "Matériau de rembourrage", "value": "Tissu"}, {"name": "Taille du lit", "value": "Pleine, KING, Reine, Double XL, Tailles spéciales"}, {"name": "Garantie", "value": "1"}, {"name": "Type de cadre de lit", "value": "Réglable"}, {"name": "Nom du produit", "value": "cadre de lit"}, {"name": "Couleur", "value": "gris"}, {"name": "Taille", "value": "Taille réelle, Très grand lit : 193*203CM, Queen size : 152*203 cm"}],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["/produits/lit-courbe/1.webp", "/produits/lit-courbe/2.webp"],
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
      specs: [{"name": "Dispositif", "value": "Portable, Imperméable, Écologique, Durable, Concrescence, Housse amovible"}, {"name": "Matériel", "value": "Tissu"}, {"name": "Application", "value": "Salon, Chambre, Salle à manger, Hôtel, Appartement, Cour, Hall, Sous-sol, Villa, Home"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Modèle", "value": "Chaise de loisirs"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Guangdong"}, {"name": "Matière d'agrégation", "value": "Mousse de mémoire"}, {"name": "Matériau de revêtement", "value": "Coton"}, {"name": "Jambes", "value": "Métal"}, {"name": "Garantie", "value": "5YEARS"}, {"name": "Recommandation de surface", "value": "Tapis"}, {"name": "Est électrique", "value": "NON"}, {"name": "Style arrière", "value": "Dos touffeté"}, {"name": "Inclinaison", "value": "NON"}, {"name": "OEM", "value": "YES"}, {"name": "Product name", "value": "Bean Bag Sofa"}, {"name": "Style", "value": "Mordern"}, {"name": "Color", "value": "Customized Color"}, {"name": "Frame", "value": "100% Solid Wood"}, {"name": "Utilisation spécifique", "value": "Chaise de chambre"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Meubles de salon"}, {"name": "Couleur", "value": "gris"}, {"name": "Taille", "value": "simple : 91*95*73 cm"}],
      colors: [
        { name: "Terracotta", hex: "#C46A45" },
        { name: "Brun", hex: "#5C3A2E" },
      ],
      images: ["/produits/fauteuil-petale/1.webp", "/produits/fauteuil-petale/2.webp"],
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
      specs: [{"name": "Dispositif", "value": "Moderne"}, {"name": "Matériel", "value": "Métal"}, {"name": "Application", "value": "Bureau à la maison, Salon, Chambre, Salle à manger, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Sites sportifs, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Other, Stockage et Placard, Cave à vin, Entrée, Hall, Barre à la maison, Escalier, Sous-sol, Garage et Abri, Salle de sport, Blanchisserie, Villa, Maison"}, {"name": "Style de conception", "value": "Contemporain"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Type en métal", "value": "Acier inoxydable + velours"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Jambes", "value": "Métal"}, {"name": "Matériau de rembourrage", "value": "Velours"}, {"name": "Nom du produit", "value": "Table de salle à manger"}, {"name": "Couleur", "value": "Argenté, doré ou or rose, Argent, Or"}, {"name": "Utilisation", "value": "Salle à manger"}, {"name": "Style", "value": "Mobilier moderne"}, {"name": "Forme", "value": "Rectangulaire"}, {"name": "Taille", "value": "standard"}],
      colors: [{ name: "Ivoire", hex: "#F3EDE3" }],
      images: ["/produits/chaise-lion/1.webp", "/produits/chaise-lion/2.webp"],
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
      specs: [{"name": "Dispositif", "value": "Convertible"}, {"name": "Matériel", "value": "Métal"}, {"name": "Application", "value": "Salle à manger, Hôtel, House"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Type en métal", "value": "Acier inoxydable"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Forme", "value": "Rectangle"}, {"name": "Jambes", "value": "Métal"}, {"name": "Places assises", "value": "6"}, {"name": "Assemblage Requis", "value": "OUI"}, {"name": "Matériau du plateau", "value": "Marbre"}, {"name": "Product name", "value": "Dinning Table"}, {"name": "Color", "value": "Silver, gold or rose gold"}, {"name": "Usage", "value": "Dinning Room"}, {"name": "Style", "value": "Modern Furniture"}, {"name": "Shape", "value": "Rectangular"}, {"name": "Utilisation spécifique", "value": "Table à manger"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Mobilier de salle à manger"}, {"name": "Couleur", "value": "Argent, Or, Or rose"}, {"name": "Taille", "value": "150x90x75cm, 180x90x75cm, 200x100x75CM"}],
      colors: [{ name: "Blanc veiné", hex: "#F4F1EC" }],
      images: ["/produits/table-marbre/1.webp", "/produits/table-marbre/2.webp"],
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
      images: ["/produits/tabouret-ilot/1.webp", "/produits/tabouret-ilot/2.webp", "/produits/tabouret-ilot/3.webp"],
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
      specs: [{"name": "Dispositif", "value": "Other"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Salon, Salle à manger, Retaurant, Cafe"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Type de mouvement", "value": "stationnaire"}, {"name": "Modèle en bois", "value": "Bois massif"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Jambes", "value": "Other"}, {"name": "Matériau de rembourrage", "value": "Other"}, {"name": "Taille", "value": "Standard"}, {"name": "Couleur", "value": "01, 02, 03, 04"}],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["/produits/chaise-cordage/1.webp","/produits/chaise-cordage/2.webp","/produits/chaise-cordage/3.webp","/produits/chaise-cordage/4.webp","/produits/chaise-cordage/5.webp","/produits/chaise-cordage/6.webp"],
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
      specs: [{"name": "Dispositif", "value": "Concrescence"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Bureau à la maison"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Modèle", "value": "Chaise de loisirs"}, {"name": "Plié", "value": "NON"}, {"name": "Modèle en bois", "value": "Bois massif"}, {"name": "Point d'origine", "value": "Zhejiang, China"}, {"name": "Matière d'agrégation", "value": "Coton"}, {"name": "Matériau de revêtement", "value": "Coton"}, {"name": "Nom du produit", "value": "chaise"}, {"name": "Utilisation spécifique", "value": "Chaise de chambre"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Meubles de salon"}, {"name": "Couleur", "value": "Oem"}, {"name": "Taille", "value": "87X50X45 cm"}],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["/produits/chaise-boucle/1.webp","/produits/chaise-boucle/2.webp","/produits/chaise-boucle/3.webp","/produits/chaise-boucle/4.webp","/produits/chaise-boucle/5.webp","/produits/chaise-boucle/6.webp"],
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
      specs: [{"name": "Dispositif", "value": "Écologique, Durable, Dossier"}, {"name": "Matériel", "value": "Bois"}, {"name": "Application", "value": "Salle à manger, Hôtel / restaurant / salle à manger"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Jiangsu, China"}, {"name": "Jambes", "value": "Bois"}, {"name": "Garantie", "value": "5 ans"}, {"name": "Matériau de rembourrage", "value": "En cuir"}, {"name": "Essence de bois", "value": "Chêne"}, {"name": "Matériau du dossier", "value": "Cannage de rotin (incurvé)"}, {"name": "Matériau de l’assise", "value": "Cuir"}, {"name": "Style", "value": "Vintage français"}, {"name": "Assemblage du cadre", "value": "Assemblage traditionnel à tenon et mortaise"}, {"name": "Dimensions hors tout (L x P x H)", "value": "21.75\" largeur x 23.5\" profondeur x 32\" hauteur"}, {"name": "Hauteur de l’assise", "value": "19.5\""}, {"name": "Personnalisation", "value": "Dimensions / cuir / finition du bois"}, {"name": "Taille", "value": "21,75\" L x 23,5\" P x 32\" H"}, {"name": "Couleur", "value": "MOCCA & CHOCOLAT, MOCHA&CAMEL"}],
      colors: [{ name: "Brun naturel", hex: "#8A6F55" }],
      images: ["/produits/fauteuil-cannage/1.webp","/produits/fauteuil-cannage/2.webp","/produits/fauteuil-cannage/3.webp","/produits/fauteuil-cannage/4.webp","/produits/fauteuil-cannage/5.webp","/produits/fauteuil-cannage/6.webp"],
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
      images: ["/produits/table-travertin/1.webp","/produits/table-travertin/2.webp","/produits/table-travertin/3.webp"],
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
      specs: [{"name": "Matériel", "value": "Bois"}, {"name": "Application", "value": "Hôtel"}, {"name": "Style de conception", "value": "Traditionnel"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Propinsi Jawa Tengah, Indonesia"}, {"name": "Dispositif", "value": "Écologique"}, {"name": "Base", "value": "Bois"}, {"name": "Matériel de la monture", "value": "Bois"}, {"name": "Nom du produit", "value": "Tabouret de bar Neva"}, {"name": "Couleur", "value": "Noyer, Marron"}, {"name": "Matériau principal", "value": "Bois massif + revêtement"}, {"name": "Qualité", "value": "Haut de gamme"}, {"name": "Dimensions", "value": "52*56*96 cm"}, {"name": "Matériau", "value": "Bois de teck"}, {"name": "Structure", "value": "Bois massif"}, {"name": "Utilisation spécifique", "value": "Tabouret de Bar"}, {"name": "Utilisation Générale", "value": "Mobilier de bureau"}, {"name": "Type", "value": "Meubles de Barre"}, {"name": "Taille", "value": "52*56*96 cm"}],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["/produits/tabouret-bois/1.webp","/produits/tabouret-bois/2.webp","/produits/tabouret-bois/3.webp","/produits/tabouret-bois/4.webp","/produits/tabouret-bois/5.webp"],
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
      specs: [{"name": "Dispositif", "value": "Portable, Imperméable, Réglable, Écologique, Durable, Pliable, Extensible, STABLE, Autre, Convertible, Multi-fonctionnel"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Salle à manger, Appartement, Immeuble de bureaux"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "OUI"}, {"name": "Modèle en bois", "value": "Bois massif"}, {"name": "Point d'origine", "value": "Jiangxi, China"}, {"name": "Forme", "value": "Rectangle"}, {"name": "Places assises", "value": "6"}, {"name": "Assemblage Requis", "value": "OUI"}, {"name": "Matériau du plateau", "value": "Bois, Panneau de particules avec finition à veinage imitation chêne blanc"}, {"name": "Type de produit", "value": "Table à manger extensible"}, {"name": "Plage de longueur", "value": "160 cm en position fermée à 200 cm en position déployée"}, {"name": "Dimensions de la table", "value": "90 W x 75 H cm"}, {"name": "Épaisseur du bord", "value": "Bord épais de 12 cm"}, {"name": "Structure du piètement", "value": "Pieds blancs avec panneau de soutien central et socle ton chêne"}, {"name": "Nom du produit", "value": "Ensemble de meubles de salle à manger - table à manger"}, {"name": "Utilisation", "value": "Salle à manger"}, {"name": "Style", "value": "Mobilier moderne"}, {"name": "Fonction", "value": "Table de salle à manger"}, {"name": "Taille", "value": "200*90*75CM"}],
      colors: [{ name: "Chêne clair", hex: "#C4A574" }],
      images: ["/produits/table-allonge/1.webp","/produits/table-allonge/2.webp","/produits/table-allonge/3.webp","/produits/table-allonge/4.webp","/produits/table-allonge/5.webp","/produits/table-allonge/6.webp"],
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
      specs: [{"name": "Dispositif", "value": "Inclinable"}, {"name": "Matériel", "value": "Tissu"}, {"name": "Application", "value": "Salle de bain, Bureau à la maison, Salon, Chambre, Hôtel, Appartement, Villa"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Modèle", "value": "Chaise de loisirs"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Nom du produit", "value": "Petit canapé-fauteuil une place en bouclé effet teddy"}, {"name": "Description", "value": "Fauteuil d’appoint moderne"}, {"name": "Structure", "value": "Structure en bois massif et contreplaqué"}, {"name": "Style", "value": "Style nordique et épuré"}, {"name": "Caractéristiques", "value": "Inclinable, confortable et durable"}, {"name": "Revêtement", "value": "Mousse avec revêtement en tissu cuir"}, {"name": "Domaine d’activité", "value": "OEM,ODM,Distribution,Personnalisation de projets"}, {"name": "Type d’entreprise", "value": "Fabricant, usine"}, {"name": "Garantie", "value": "3 ans"}, {"name": "Utilisation spécifique", "value": "Chaise de chambre"}, {"name": "Utilisation Générale", "value": "Moblilier maison"}, {"name": "Type", "value": "Meubles de salon"}, {"name": "Couleur", "value": "Blanc"}, {"name": "Taille", "value": "80*81*71 (CM)"}],
      colors: [{ name: "Écru", hex: "#F3EDE3" }],
      images: ["/produits/fauteuil-boucle/1.webp","/produits/fauteuil-boucle/2.webp","/produits/fauteuil-boucle/3.webp","/produits/fauteuil-boucle/4.webp"],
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
      specs: [{"name": "Dispositif", "value": "Convertible, Extensible"}, {"name": "Matériel", "value": "En bois"}, {"name": "Application", "value": "Salle à manger, Hôtel, Center commercial"}, {"name": "Style de conception", "value": "Moderne"}, {"name": "Aspect", "value": "Moderne"}, {"name": "Plié", "value": "NON"}, {"name": "Point d'origine", "value": "Guangdong, China"}, {"name": "Forme", "value": "Rectangle, Rectangulaire"}, {"name": "Assemblage Requis", "value": "OUI"}, {"name": "Nom du produit", "value": "Table rectangulaire en bois de 63 pouces"}, {"name": "Utilisation", "value": "Cuisine, salon, salle à manger"}, {"name": "Style", "value": "Vintage"}, {"name": "Caractéristique", "value": "Facile à nettoyer"}, {"name": "OEM", "value": "Fournir le service OEM"}, {"name": "Couleur", "value": "Couleur personnalisée, Marron"}, {"name": "Qualité", "value": "Excellente"}, {"name": "Matériau principal", "value": "Bois"}, {"name": "Mots-clés", "value": "Modèles de tables à manger en bois"}, {"name": "Taille", "value": "31.5\"D x 63\"W x 29.5\"H"}],
      colors: [{ name: "Brun naturel", hex: "#8A6F55" }],
      images: ["/produits/table-rectangle/1.webp","/produits/table-rectangle/2.webp","/produits/table-rectangle/3.webp","/produits/table-rectangle/4.webp","/produits/table-rectangle/5.webp","/produits/table-rectangle/6.webp"],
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
    {
      "id": "chaise-argent",
      "slug": "chaise-argent",
      "name": "Chaise Argent",
      "category": "chaises",
      "price": 280,
      "rentPerDay": 0,
      "description": "Cuir PU capitonné sur un piètement en acier inoxydable brillant.",
      "details": "Fiche publiée : Chaises de salle à manger modernes, chaises de jardin, chaises pour événements, hôtels et restaurants, chaise de pédicure pour table à manger.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Acier inoxydable",
        "Cuir PU"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable"
        },
        {
          "name": "Matériel",
          "value": "Acier inoxydable"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Salle à manger, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Entrepôt, Supermarché, Atelier, Ferme, Cour, Autre, Stockage et Placard, Entrée, Hall, Barre à la maison, Sous-sol, Salle de sport, Villa"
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
          "value": "NON"
        },
        {
          "name": "Type de mouvement",
          "value": "stationnaire"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "Cuir PU"
        },
        {
          "name": "Nom du produit",
          "value": "Chaise de salle à manger"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Argent, Doré, Or rose, Comme sur la photo"
        },
        {
          "name": "Cadre",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Taille",
          "value": "Taille standard"
        },
        {
          "name": "Fonction",
          "value": "Hôtel .restaurant .banquet .maison"
        },
        {
          "name": "Matériau principal",
          "value": "Acier inoxydable + cuir PU"
        },
        {
          "name": "Couleurs",
          "value": "Optionnel"
        }
      ],
      "colors": [
        {
          "name": "Argent",
          "hex": "#C9CBCC"
        },
        {
          "name": "Doré",
          "hex": "#C8A45C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hc0dfb7bb08e04f998a1581e6e049af55D.jpg",
        "https://sc04.alicdn.com/kf/H3d536a18f37e47c781621ffd1b1943a0q.jpg",
        "https://sc04.alicdn.com/kf/Hca32685d2f1c4aa7ad89215ca3aaf3d8b.jpg",
        "https://sc04.alicdn.com/kf/Hd1eb7c22f21c4284814f9548abb8c110k.jpg",
        "https://sc04.alicdn.com/kf/He38386827ab84c518b45850119a5f26fb.jpg",
        "https://sc04.alicdn.com/kf/Hcbc040a754a44b79b3e038d387e27614m.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Modern-Dining-Chairs_1602038962065.html",
        "productId": "1602038962065",
        "subject": "Chaises de salle à manger modernes, chaises de jardin, chaises pour événements, hôtels et restaurants, chaise de pédicure pour table à manger",
        "wholesale": "28,21-42,32 € / pièce",
        "purchase": 42.32,
        "transport": 65,
        "moq": 6
      }
    },
    {
      "id": "chaise-trone",
      "slug": "chaise-trone",
      "name": "Chaise Trône",
      "category": "chaises",
      "price": 440,
      "rentPerDay": 0,
      "description": "Un dossier haut, des accoudoirs, une présence de cérémonie.",
      "details": "Fiche publiée : Mobilier commercial, chaise moderne de salle à manger avec accoudoirs, chaise de banquet pour restaurant, chaise trône pour fêtes, mariages et cérémonies, chaises d’hôtel pour événements.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Acier inoxydable",
        "Cuir PU"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Acier inoxydable"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Chambre, Salle à manger, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Sites sportifs, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Autre, Stockage et Placard, Entrée, Hall, Barre à la maison, Sous-sol, Garage et Abri, Salle de sport, Blanchisserie, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Dispositif",
          "value": "Pliable, Portable, Réglable, Écologique, Durable, Preuve de l'eau, STABLE, Fait main, Empilable, Démontable, Facile à transporter, Fauteuil inclinable"
        },
        {
          "name": "Type en bois",
          "value": "Teck"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Éponge"
        },
        {
          "name": "Type de Panneau",
          "value": "MDF"
        },
        {
          "name": "Modèle de jambe",
          "value": "Jambe sabre"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Coton"
        },
        {
          "name": "Utilisation intérieure/extérieure",
          "value": "Intérieur, Extérieur"
        },
        {
          "name": "Coussin",
          "value": "Éponge"
        },
        {
          "name": "Style arrière",
          "value": "Dos solide"
        },
        {
          "name": "Inclinaison",
          "value": "NON"
        },
        {
          "name": "Nom du produit",
          "value": "Chaise de salle à manger"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Argenté, doré, rose doré, Blanc"
        },
        {
          "name": "Structure",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Dimensions",
          "value": "Dimensions standard"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, restaurant, banquet, maison"
        },
        {
          "name": "Matériau principal",
          "value": "Acier inoxydable + cuir PU"
        },
        {
          "name": "Couleurs",
          "value": "Optionnel"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise d'hôtel"
        },
        {
          "name": "Utilisation Générale",
          "value": "Mobilier de bureau"
        },
        {
          "name": "Type",
          "value": "Meubles d'Hôtel"
        },
        {
          "name": "Taille",
          "value": "Or"
        }
      ],
      "colors": [
        {
          "name": "Doré",
          "hex": "#C8A45C"
        },
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Haa40c0093c4a4eef80ca74b6fcec9ab2L.jpg",
        "https://sc04.alicdn.com/kf/Heb69ed00c36b4bdf94909f5c2ce66b993.jpg",
        "https://sc04.alicdn.com/kf/H4f93e54a18774968ba9a521b98ee1641g.jpg",
        "https://sc04.alicdn.com/kf/H983d74a1acdd4f88a510c2262e80a34aU.jpg",
        "https://sc04.alicdn.com/kf/H93eb5b6c6978476ea11a5d928fd0f5b3v.jpg",
        "https://sc04.alicdn.com/kf/H90e57d60940d4d6b95b2170359e485d7d.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Commercial-Furniture-Modern-Dining-Chair-Armchair_1601941017908.html",
        "productId": "1601941017908",
        "subject": "Mobilier commercial, chaise moderne de salle à manger avec accoudoirs, chaise de banquet pour restaurant, chaise trône pour fêtes, mariages et cérémonies, chaises d’hôtel pour événements",
        "wholesale": "56,42-103,44 € / pièce",
        "purchase": 103.44,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "chaise-arc-dore",
      "slug": "chaise-arc-dore",
      "name": "Chaise Arc doré",
      "category": "chaises",
      "price": 410,
      "rentPerDay": 0,
      "description": "Accoudoirs incurvés, velours, structure dorée.",
      "details": "Fiche publiée : Chaise de salle à manger moderne de luxe Xuanzhen, structure dorée en acier inoxydable, fauteuil à accoudoirs incurvés, chaise rembourrée pour hôtel et restaurant à vendre.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Acier inoxydable",
        "Velours"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable"
        },
        {
          "name": "Matériel",
          "value": "Acier inoxydable"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Salle à manger, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Entrepôt, Supermarché, Atelier, Ferme, Cour, Autre, Stockage et Placard, Entrée, Hall, Barre à la maison, Sous-sol, Salle de sport, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "Velours"
        },
        {
          "name": "Nom du produit",
          "value": "Chaise de salle à manger"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Argenté, doré, or rose, Comme sur la photo, Argent"
        },
        {
          "name": "Structure",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Dimensions",
          "value": "Dimensions standard"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, restaurant, banquet, maison"
        },
        {
          "name": "Matériau principal",
          "value": "Acier inoxydable + cuir PU"
        },
        {
          "name": "Couleurs",
          "value": "En option"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Taille",
          "value": "Taille standard"
        }
      ],
      "colors": [
        {
          "name": "Doré",
          "hex": "#C8A45C"
        },
        {
          "name": "Argent",
          "hex": "#C9CBCC"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H7fd3ebdaf4074718b7025a8b9313ec89b.jpg",
        "https://sc04.alicdn.com/kf/H93696491ad084f95a33f227104a7dd08i.jpg",
        "https://sc04.alicdn.com/kf/H1a666339d96843f18921c8ac6a6d6179v.jpg",
        "https://sc04.alicdn.com/kf/H185fee2cf7834d61b23c14f13eaca10fA.jpg",
        "https://sc04.alicdn.com/kf/H1145742c2c844b9aae8243f35473bd681.jpg",
        "https://sc04.alicdn.com/kf/H700c0859d17746b0b590ef2c480a030ao.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Xuanzhen-Modern-Luxury-Dining-Chair-Gold_1601827545203.html",
        "productId": "1601827545203",
        "subject": "Chaise de salle à manger moderne de luxe Xuanzhen, structure dorée en acier inoxydable, fauteuil à accoudoirs incurvés, chaise rembourrée pour hôtel et restaurant à vendre",
        "wholesale": "61,13-89,33 € / pièce",
        "purchase": 89.33,
        "transport": 65,
        "moq": 2
      }
    },
    {
      "id": "chaise-pivot-cuir",
      "slug": "chaise-pivot-cuir",
      "name": "Chaise Pivot",
      "category": "chaises",
      "price": 1070,
      "rentPerDay": 0,
      "description": "Bois massif et cuir sur une base pivotante en métal.",
      "details": "Fiche publiée : Chaise de salle à manger de style nordique en bois massif et en cuir avec base pivotante en métal pour salle à manger moderne, meubles de luxe.",
      "dimensions": {
        "largeur": 56,
        "hauteur": 76,
        "profondeur": 62
      },
      "materials": [
        "Cuir italien",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Portable, Imperméable, Écologique, Durable, Convertible, Léger, Extensible, Rotation, Slipcovered, Refroidissement, Housse amovible, Ergonomique, Amovible"
        },
        {
          "name": "Matériel",
          "value": "Acier inoxydable, Cuir italien"
        },
        {
          "name": "Application",
          "value": "Salon, Salle à manger, Appartement, Hôtel, Center commercial, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "GuangDong"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Garantie",
          "value": "5 ANS"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "En cuir"
        },
        {
          "name": "Utilisation",
          "value": "Mobilier de salon"
        },
        {
          "name": "Cadre",
          "value": "Acier inoxydable"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Couleur personnalisée, Blanc"
        },
        {
          "name": "Conception",
          "value": "Morden Mobilier"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Taille",
          "value": "1 PLACE : 56*62*76CM"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H80b71b1ac8124220ba833a62ab4245dcZ.png",
        "https://sc04.alicdn.com/kf/H9602edccd3b6404fb4812e0e34754228X.png",
        "https://sc04.alicdn.com/kf/H1f3450d4b9c64e50af105fd23e688da15.jpg",
        "https://sc04.alicdn.com/kf/Hf4a00f9c94184dfa9b990b5191f00e87n.jpg",
        "https://sc04.alicdn.com/kf/H70331d6c462a4d85aac3d47a90728898R.jpg",
        "https://sc04.alicdn.com/kf/H5acdfd878c064d60b2c5379b96bbcd437.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Nordic-Style-Solid-Wood-and-Leather_1601688094875.html",
        "productId": "1601688094875",
        "subject": "Chaise de salle à manger de style nordique en bois massif et en cuir avec base pivotante en métal pour salle à manger moderne, meubles de luxe",
        "wholesale": "300,90-338,52 € / jeu",
        "purchase": 338.52,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "chaise-cuir-noyer",
      "slug": "chaise-cuir-noyer",
      "name": "Chaise Cuir brun",
      "category": "chaises",
      "price": 990,
      "rentPerDay": 0,
      "description": "Cuir souple et pieds en bois massif, une assise de café.",
      "details": "Fiche publiée : Chaises de salle à manger modernes et durables, pieds en bois massif, cuir de qualité supérieure, meubles écologiques pour salon, café.",
      "dimensions": {
        "largeur": 63,
        "hauteur": 75,
        "profondeur": 59
      },
      "materials": [
        "Cuir",
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable, Écologique, Imperméable, STABLE, Ergonomique"
        },
        {
          "name": "Matériel",
          "value": "En cuir"
        },
        {
          "name": "Application",
          "value": "Salon, Salle à manger, Hôtel, Appartement, Installations de loisirs, Hall, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "GUANGDONG"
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
          "value": "En cuir"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Couleur",
          "value": "Marron"
        },
        {
          "name": "Taille",
          "value": "1 place 63*59*75cm"
        }
      ],
      "colors": [
        {
          "name": "Marron",
          "hex": "#6B4A33"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H08f5012f408f4c5ab6f3e0b062fd4427j.png",
        "https://sc04.alicdn.com/kf/Hf4f5b1975e4346528c20e4e526acd583M.png",
        "https://sc04.alicdn.com/kf/H4e6eba6e4c88416d97fbbe340ca710eem.png",
        "https://sc04.alicdn.com/kf/He2cae9d1abd548e8aa98a77afabe8a5bs.jpg",
        "https://sc04.alicdn.com/kf/H87f2e06ada084a5a9b50cf948f10699dl.jpg",
        "https://sc04.alicdn.com/kf/Hc383ef5ec73444ab8022c74a83aa4c82D.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Durable-Dining-Chairs-Solid-Wood_1601692573117.html",
        "productId": "1601692573117",
        "subject": "Chaises de salle à manger modernes et durables, pieds en bois massif, cuir de qualité supérieure, meubles écologiques pour salon, café",
        "wholesale": "291,50-310,31 € / pièce",
        "purchase": 310.31,
        "transport": 65,
        "moq": 1
      }
    },
    {
      "id": "chaise-villa",
      "slug": "chaise-villa",
      "name": "Chaise Villa",
      "category": "chaises",
      "price": 310,
      "rentPerDay": 0,
      "description": "Bois massif et cuir pour les tables longues.",
      "details": "Fiche publiée : Chaises de salle à manger en bois massif de style luxueux Evergo, chaise de salle à manger en cuir de haute qualité pour villas, hôtels et projets de design.",
      "dimensions": {
        "largeur": 48,
        "hauteur": 83,
        "profondeur": 52
      },
      "materials": [
        "Bois massif",
        "Cuir PU"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable, Écologique, Rembourré"
        },
        {
          "name": "Matériel",
          "value": "Cuir PU"
        },
        {
          "name": "Application",
          "value": "Salon, Salle à manger, Hôtel, Appartement, Hall, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "GUANGDONG"
        },
        {
          "name": "Jambes",
          "value": "Bois"
        },
        {
          "name": "Garantie",
          "value": "1YEARS"
        },
        {
          "name": "Matériau de rembourrage",
          "value": "En cuir"
        },
        {
          "name": "Usage",
          "value": "Hotel .restaurant.home Dining Area"
        },
        {
          "name": "Color",
          "value": "Optional"
        },
        {
          "name": "Style",
          "value": "Luxury Modern"
        },
        {
          "name": "Main material",
          "value": "Solid Wood / Metal / Fabric / Leather"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Taille",
          "value": "48.3*51.5*82.5*47cm(19*20.3* 32.5*18.5in)"
        },
        {
          "name": "Couleur",
          "value": "Beige, Taupe, customized"
        }
      ],
      "colors": [
        {
          "name": "Beige",
          "hex": "#D9CBB4"
        },
        {
          "name": "Taupe",
          "hex": "#8B7D6F"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hcd1a626cf1df49a8a37962ed64f5c499H.jpeg",
        "https://sc04.alicdn.com/kf/H9431dccfc4804548b152d2ae55075c69B.jpg",
        "https://sc04.alicdn.com/kf/Hef7f3661775d43d99434ae55d1bc62bda.jpeg",
        "https://sc04.alicdn.com/kf/Hdbaa268457f04a579d63977d75185e03G.jpeg",
        "https://sc04.alicdn.com/kf/H2fbbf10531bd4a0c9887da35dcd6625bn.jpg",
        "https://sc04.alicdn.com/kf/Hc8392cb75c434b63aa98d31d5b93f9f5a.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Evergo-Luxury-Style-Dining-Room-Solid_1601839385472.html",
        "productId": "1601839385472",
        "subject": "Chaises de salle à manger en bois massif de style luxueux Evergo, chaise de salle à manger en cuir de haute qualité pour villas, hôtels et projets de design",
        "wholesale": "47,02-51,72 € / douzaine",
        "purchase": 51.72,
        "transport": 65,
        "moq": 20
      }
    },
    {
      "id": "fauteuil-velours-acier",
      "slug": "fauteuil-velours-acier",
      "name": "Fauteuil Velours acier",
      "category": "chaises",
      "price": 750,
      "rentPerDay": 0,
      "description": "Velours épais et accents en acier inoxydable.",
      "details": "Fiche publiée : Fauteuil de salon moderne en velours luxueux avec accents en acier inoxydable, chaise longue de chambre, chaise longue de bain pour hôtel, fauteuil de loisirs.",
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
          "name": "Dispositif",
          "value": "poids ajustable, Portable, Imperméable, Écologique, Durable, Pliable, Réglable (other), Convertible, Léger, Extensible, Modulaire, Rotation, Massage, stockage, Inclinable, Canapé-Lit, Slipcovered, Concrescence, Autre, Refroidissement, Housse amovible, Logiciel, Fait main, PIVOTANT, Multi-Fonction, Empilable, Ergonomique, Balancement"
        },
        {
          "name": "Matériel",
          "value": "PU"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Chambre, Salle à manger, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Sites sportifs, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Autre, Stockage et Placard, Entrée, Hall, Barre à la maison, Sous-sol, Garage et Abri, Salle de sport, Blanchisserie, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Éponge"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Velours"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Recommandation de surface",
          "value": "Sol dur"
        },
        {
          "name": "Est électrique",
          "value": "NON"
        },
        {
          "name": "Mode de fonctionnement de linclinaison du siège",
          "value": "Poignée"
        },
        {
          "name": "Style arrière",
          "value": "Flèche arrière"
        },
        {
          "name": "Inclinaison",
          "value": "NON"
        },
        {
          "name": "Nom du produit",
          "value": "Fauteuils"
        },
        {
          "name": "Couleur",
          "value": "Argent, or ou or rose, Blanc"
        },
        {
          "name": "Utilisation",
          "value": "Meubles de maison"
        },
        {
          "name": "Taille",
          "value": "taille standard ou personnalisée, standard"
        },
        {
          "name": "Style",
          "value": "Moderne et élégant"
        },
        {
          "name": "OEM",
          "value": "Accepté"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H40a82ca618164a349a4995e21bcc3709N.jpg",
        "https://sc04.alicdn.com/kf/Hc0c17723708f47d39c09951c9cc109e3S.jpg",
        "https://sc04.alicdn.com/kf/H92cbbc76b9cf4d35a8bca9bf29aa3865a.jpg",
        "https://sc04.alicdn.com/kf/H4ad674300aef415c848cf14fc93911f29.jpg",
        "https://sc04.alicdn.com/kf/H4f33921dd27a4ca7b5eb6bad67bb80c58.jpg",
        "https://sc04.alicdn.com/kf/Ha5d4e2d365c24814b0f868e7f7b8e79ay.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Living-Room-Furniture-Modern-Velvet-Luxurious_1600650186714.html",
        "productId": "1600650186714",
        "subject": "Fauteuil de salon moderne en velours luxueux avec accents en acier inoxydable, chaise longue de chambre, chaise longue de bain pour hôtel, fauteuil de loisirs",
        "wholesale": "108,14-188,07 € / pièce",
        "purchase": 188.07,
        "transport": 95,
        "moq": 2
      }
    },
    {
      "id": "fauteuil-salon-tissu",
      "slug": "fauteuil-salon-tissu",
      "name": "Fauteuil Salon",
      "category": "chaises",
      "price": 1240,
      "rentPerDay": 0,
      "description": "Une assise de canapé à une place, en tissu.",
      "details": "Fiche publiée : Meubles de salon en tissu moderne, chaises de salon, loisirs modernes, canapé simple, chaises de canapé.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Tissu",
        "Métal"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Canapé-Lit, Stainless steel"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salon, Chambre, Hôtel, Appartement, Hôpital, École, Center commercial, Sites sportifs, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Other, Stockage et Placard, Cave à vin, Entrée, Hall, Salle de sport, Blanchisserie, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Product name",
          "value": "Sofa chairs"
        },
        {
          "name": "Color",
          "value": "Silver, gold or rose gold"
        },
        {
          "name": "Usage",
          "value": "Home Funiture"
        },
        {
          "name": "Size",
          "value": "standard size or customized"
        },
        {
          "name": "Style",
          "value": "Modern Stylish"
        },
        {
          "name": "OEM",
          "value": "Accpeted"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise-lit"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Couleur",
          "value": "Comme sur la photo"
        },
        {
          "name": "Taille",
          "value": "Taille standard"
        }
      ],
      "colors": [
        {
          "name": "Écru",
          "hex": "#F3EDE3"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H1e2a4f75afa143ae8029fecdcab994b1e.jpg",
        "https://sc04.alicdn.com/kf/H71cbbd038bf149c0a1db97594825f7c1g.jpg",
        "https://sc04.alicdn.com/kf/Hfa652fc603dd4e9fabd80101d1412cc28.jpg",
        "https://sc04.alicdn.com/kf/Ha0ca4c324615451fb94e19f25bb1fd97D.jpg",
        "https://sc04.alicdn.com/kf/Hcb11bff153ec4b52aa7dca48acb53c9by.jpg",
        "https://sc04.alicdn.com/kf/Hf856c44869264a2797c8c631e46d14a5v.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Living-Room-Furniture-Modern-Fabric-Lazy_1600650135025.html",
        "productId": "1600650135025",
        "subject": "Meubles de salon en tissu moderne, chaises de salon, loisirs modernes, canapé simple, chaises de canapé",
        "wholesale": "324,41-374,25 € / pièce",
        "purchase": 374.25,
        "transport": 95,
        "moq": 2
      }
    },
    {
      "id": "fauteuil-pivotant-velours",
      "slug": "fauteuil-pivotant-velours",
      "name": "Fauteuil pivotant Velours",
      "category": "chaises",
      "price": 830,
      "rentPerDay": 0,
      "description": "Fauteuil de détente pivotant, velours capitonné.",
      "details": "Fiche publiée : Nouveau design de chaises longues de luxe rotatives chaise de canapé en velours de style moderne bouton velours pouf salon chaise de loisirs.",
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
          "name": "Dispositif",
          "value": "Luxury"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Chambre, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Sites sportifs, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Other, Stockage et Placard, Entrée, Hall, Barre à la maison, Sous-sol, Garage et Abri, Salle de sport, Blanchisserie, Villa"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Éponge"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Velours"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Recommandation de surface",
          "value": "Tapis"
        },
        {
          "name": "Mode de fonctionnement de linclinaison du siège",
          "value": "Poignée"
        },
        {
          "name": "Inclinaison",
          "value": "NON"
        },
        {
          "name": "Product name",
          "value": "Leisure chair"
        },
        {
          "name": "Color",
          "value": "Optional"
        },
        {
          "name": "Usage",
          "value": "Indoor"
        },
        {
          "name": "Cover Material",
          "value": "Long wool, Fabric, PU, Leather"
        },
        {
          "name": "Size",
          "value": "Standard Sized"
        },
        {
          "name": "Frame",
          "value": "Stainless Steel"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Taille",
          "value": "Taille standard"
        },
        {
          "name": "Couleur",
          "value": "Noir, Blanc"
        }
      ],
      "colors": [
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H1fbdd9713df14d1290e2a06e5e38d3323.jpg",
        "https://sc04.alicdn.com/kf/Hf184bd730e424f0585f6d65ebf2973067.jpg",
        "https://sc04.alicdn.com/kf/H17b873b834894fb38df6c00ec6609d10M.jpg",
        "https://sc04.alicdn.com/kf/Hebe4b4e5fcea4023a6a2fe22d420e6deL.jpg",
        "https://sc04.alicdn.com/kf/Hf097e1f765ba4478b3b3eba085f0a5b8S.jpg",
        "https://sc04.alicdn.com/kf/Hdc3d048305ab44bbb7f48059ef733f63g.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/New-Design-Rotatable-Luxury-Lounge-Chairs_62521109089.html",
        "productId": "62521109089",
        "subject": "Nouveau design de chaises longues de luxe rotatives chaise de canapé en velours de style moderne bouton velours pouf salon chaise de loisirs",
        "wholesale": "126,95-220,98 € / pièce",
        "purchase": 220.98,
        "transport": 95,
        "moq": 2
      }
    },
    {
      "id": "fauteuil-lin",
      "slug": "fauteuil-lin",
      "name": "Fauteuil Lin",
      "category": "chaises",
      "price": 1540,
      "rentPerDay": 0,
      "description": "Lin gris clair, accoudoirs ronds, assise profonde.",
      "details": "Fiche publiée : Fauteuil d’appoint moderne en tissu de lin, à accoudoirs incurvés et rembourré, une place, pour le salon ou la chambre, mobilier de décoration intérieure.",
      "dimensions": {
        "largeur": 85,
        "hauteur": 110,
        "profondeur": 87
      },
      "materials": [
        "Lin",
        "Mousse"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Réglable (other), Imperméable, Écologique, Durable"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Chambre, Hôtel, Appartement, Center commercial, Installations de loisirs, Hall, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Mousse"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Coton"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Garantie",
          "value": "3 ans"
        },
        {
          "name": "Recommandation de surface",
          "value": "Tapis"
        },
        {
          "name": "Est électrique",
          "value": "NON"
        },
        {
          "name": "Style arrière",
          "value": "Lamelle arrière"
        },
        {
          "name": "Utilisation",
          "value": "Mobilier de salon"
        },
        {
          "name": "Mot-clé",
          "value": "Fauteuil d’appoint wabi-sabi"
        },
        {
          "name": "Nom du produit",
          "value": "Fauteuil canapé, fauteuil de détente"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Couleur",
          "value": "Gris clair"
        },
        {
          "name": "Taille",
          "value": "1 place : 85*87*110CM"
        }
      ],
      "colors": [
        {
          "name": "Gris clair",
          "hex": "#C9C6C0"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H05a23b716a6e4224859f6ec8e73104efC.jpg",
        "https://sc04.alicdn.com/kf/Hc114a885375a4dcfb5c412faeab0dda3P.jpg",
        "https://sc04.alicdn.com/kf/H960bde4d1445465c80e7b6c341d5b075q.jpg",
        "https://sc04.alicdn.com/kf/Hcc54a6e0a67f4a0a8652321bbb412ed7r.jpg",
        "https://sc04.alicdn.com/kf/H77f88c8c2fd14dbd86a2efdade4d0eb94.jpg",
        "https://sc04.alicdn.com/kf/H116f43f7806c4da3a2e69cb1932a841fl.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Linen-Fabric-Accent-Chair-Curved_1601790389850.html",
        "productId": "1601790389850",
        "subject": "Fauteuil d’appoint moderne en tissu de lin, à accoudoirs incurvés et rembourré, une place, pour le salon ou la chambre, mobilier de décoration intérieure",
        "wholesale": "451,35-488,97 € / pièce",
        "purchase": 488.97,
        "transport": 95,
        "moq": 1
      }
    },
    {
      "id": "fauteuil-nordique",
      "slug": "fauteuil-nordique",
      "name": "Fauteuil Nordique",
      "category": "chaises",
      "price": 860,
      "rentPerDay": 0,
      "description": "Un fauteuil d'appoint en tissu sur pieds métal.",
      "details": "Fiche publiée : Fauteuil simple en tissu de style nordique moderne, fauteuil d'appoint rembourré avec pieds en métal pour le salon.",
      "dimensions": {
        "largeur": 78,
        "hauteur": 69,
        "profondeur": 79
      },
      "materials": [
        "Tissu",
        "Métal"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Réglable (other), Imperméable, Écologique, Durable"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Chambre, Hôtel, Appartement, Center commercial, Installations de loisirs, Parc, Cour, Autre, Hall, Villa"
        },
        {
          "name": "Style de conception",
          "value": "Accent"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Mousse"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Coton"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Garantie",
          "value": "5 ANS"
        },
        {
          "name": "Recommandation de surface",
          "value": "Tapis"
        },
        {
          "name": "Est électrique",
          "value": "OUI"
        },
        {
          "name": "Style arrière",
          "value": "Lamelle arrière"
        },
        {
          "name": "Utilisation",
          "value": "Mobilier de salon"
        },
        {
          "name": "Mot-clé",
          "value": "Fauteuil d'appoint Wabi-Sabi"
        },
        {
          "name": "Nom du produit",
          "value": "Canapé Fauteuil Fauteuil de détente"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Couleur",
          "value": "Gris clair"
        },
        {
          "name": "Taille",
          "value": "1 siège : 78*79*69CM"
        }
      ],
      "colors": [
        {
          "name": "Gris clair",
          "hex": "#C9C6C0"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H1e1bf82636b548a1a3efbe3a2bac1bf22.jpg",
        "https://sc04.alicdn.com/kf/H07bf66c25e2549a2b1948eb8ade1b849c.png",
        "https://sc04.alicdn.com/kf/Hfb40c8f98dc74f97a11bc1af8d206d0fm.png",
        "https://sc04.alicdn.com/kf/H3617e7cae0114d0d9e8bb2cb46f9f71cV.jpg",
        "https://sc04.alicdn.com/kf/H5f305b660adc4cdb918c0ed760c42fbdc.jpg",
        "https://sc04.alicdn.com/kf/Hf2ccab363703413b921cd9a26291c7ebQ.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Nordic-Fabric-Single-Sofa-Chair_1601694252001.html",
        "productId": "1601694252001",
        "subject": "Fauteuil simple en tissu de style nordique moderne, fauteuil d'appoint rembourré avec pieds en métal pour le salon",
        "wholesale": "203,11-230,38 € / pièce",
        "purchase": 230.38,
        "transport": 95,
        "moq": 1
      }
    },
    {
      "id": "fauteuil-bordeaux",
      "slug": "fauteuil-bordeaux",
      "name": "Fauteuil Bordeaux",
      "category": "chaises",
      "price": 870,
      "rentPerDay": 0,
      "description": "Velours lie-de-vin et structure en bois massif.",
      "details": "Fiche publiée : Fauteuil canapé moderne en velours, fauteuil de relaxation en bois massif, fauteuil rond de style français R pour chambres, hôtels, appartements et villas.",
      "dimensions": {
        "largeur": 96,
        "hauteur": 72,
        "profondeur": 87
      },
      "materials": [
        "Velours",
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Réglable (other), Imperméable, Écologique, Durable, Extensible, Concrescence, Housse amovible, PIVOTANT, Ergonomique"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Chambre, Hôtel, Appartement, Center commercial, Installations de loisirs, Parc, Cour, Hall, Villa, Autre"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Mousse"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Coton"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Garantie",
          "value": "5 ans"
        },
        {
          "name": "Recommandation de surface",
          "value": "Tapis"
        },
        {
          "name": "Est électrique",
          "value": "NON"
        },
        {
          "name": "Style arrière",
          "value": "Lamelle arrière"
        },
        {
          "name": "Utilisation",
          "value": "Mobilier de salon"
        },
        {
          "name": "Mot-clé",
          "value": "Fauteuil d’appoint wabi-sabi"
        },
        {
          "name": "Nom du produit",
          "value": "Fauteuil canapé, fauteuil de détente"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Structure",
          "value": "100 % bois massif"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Chaise de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Couleur",
          "value": "Vin rouge"
        },
        {
          "name": "Taille",
          "value": "1 place : 96*87*72CM"
        }
      ],
      "colors": [
        {
          "name": "Vin rouge",
          "hex": "#6E1F2B"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H9ff9e95267e74f0cb70fc063c3745fd6o.png",
        "https://sc04.alicdn.com/kf/H2d5cc4d41211414fa5952c045bf0243bh.png",
        "https://sc04.alicdn.com/kf/Habf8cf9aabd64204932503c5feb431f5p.jpg",
        "https://sc04.alicdn.com/kf/Hcb504a7e94dc43af96b9ee6e3902e955j.jpg",
        "https://sc04.alicdn.com/kf/H9c9b7e27b283478f91c7e30b80e21e4es.jpg",
        "https://sc04.alicdn.com/kf/Hf446d8d962f145ca86c1778a4be91732O.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Velvet-Sofa-Chair-Relaxing-Solid_1601689872336.html",
        "productId": "1601689872336",
        "subject": "Fauteuil canapé moderne en velours, fauteuil de relaxation en bois massif, fauteuil rond de style français R pour chambres, hôtels, appartements et villas",
        "wholesale": "205,93-235,08 € / jeu",
        "purchase": 235.08,
        "transport": 95,
        "moq": 1
      }
    },
    {
      "id": "table-ronde-pierre",
      "slug": "table-ronde-pierre",
      "name": "Table ronde Pierre",
      "category": "tables",
      "price": 1460,
      "rentPerDay": 0,
      "description": "Plateau rond en pierre frittée, base en acier inoxydable.",
      "details": "Fiche publiée : Meubles de salle à manger, table ronde en marbre, ensemble de table à manger 6 places, table à manger de luxe, ensemble de table et chaises 4-6 places.",
      "dimensions": {
        "largeur": 150,
        "hauteur": 75,
        "profondeur": 90
      },
      "materials": [
        "Pierre frittée",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "moderne"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel, Appartement, École, Center commercial, Supermarché, Entrepôt, Atelier, Parc, Autre, Entrée, Immeuble de bureaux, Hôpital, Cour, Ferme, Hall, Stockage et Placard, Garage et Abri, Salle de sport, Blanchisserie, Villa, Installations de loisirs, Sites sportifs"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rond"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Places assises",
          "value": "6"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Pierre frittée"
        },
        {
          "name": "Nom du produit",
          "value": "Ensemble de meubles de salle à manger - table à manger"
        },
        {
          "name": "Style",
          "value": "Table de salle à manger moderne en marbre"
        },
        {
          "name": "Couleur",
          "value": "Couleur personnalisée, Table noire uniquement, Table uniquement en or"
        },
        {
          "name": "Matériau principal",
          "value": "Plateau en pierre frittée + base en acier inoxydable"
        },
        {
          "name": "Fonction",
          "value": "Hôtel .restaurant .banquet.salle à manger à domicile"
        },
        {
          "name": "Cadre",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Taille",
          "value": "Accepter la taille personnalisée, 150x90x75cm 59.06x35.43x29.53 pouces"
        },
        {
          "name": "Design",
          "value": "Mobilier de salle à manger moderne"
        }
      ],
      "colors": [
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Doré",
          "hex": "#C8A45C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H017ae53d2c17492d92cb31a836a9e64bb.jpg",
        "https://sc04.alicdn.com/kf/Ha601399766b64dd9a7f9ca9640ca1b1dI.jpg",
        "https://sc04.alicdn.com/kf/H5fb5e009852745e2913886e837cc5761V.jpg",
        "https://sc04.alicdn.com/kf/H7696242a116d42efa4a243b60ffcf74fe.jpg",
        "https://sc04.alicdn.com/kf/H79ec9b7bf4cd4366b6ca4aa5906a0675D.jpg",
        "https://sc04.alicdn.com/kf/H72d746bb4c28490dad3a54e4b04d9546a.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Marble-Round-Dining_1602049841425.html",
        "productId": "1602049841425",
        "subject": "Meubles de salle à manger, table ronde en marbre, ensemble de table à manger 6 places, table à manger de luxe, ensemble de table et chaises 4-6 places",
        "wholesale": "252,01-371,43 € / pièce",
        "purchase": 371.43,
        "transport": 180,
        "moq": 2
      }
    },
    {
      "id": "table-lune",
      "slug": "table-lune",
      "name": "Table Lune",
      "category": "tables",
      "price": 1110,
      "rentPerDay": 0,
      "description": "Pierre frittée veinée, six places, piètement acier.",
      "details": "Fiche publiée : Ensemble de salle à manger moderne en pierre frittée, table de salle à manger 6-8 places, ensemble de salle à manger en marbre lunaire, table de salle à manger 4-6 chaises.",
      "dimensions": {
        "largeur": 150,
        "hauteur": 75,
        "profondeur": 90
      },
      "materials": [
        "Pierre frittée",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "moderne"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel, Appartement, École, Center commercial, Supermarché, Entrepôt, Atelier, Parc, Autre, Entrée, Immeuble de bureaux, Hôpital, Cour, Ferme, Hall, Stockage et Placard, Garage et Abri, Salle de sport, Blanchisserie, Villa, Installations de loisirs, Sites sportifs"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rectangle"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Places assises",
          "value": "6"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Pierre frittée"
        },
        {
          "name": "Nom du produit",
          "value": "Ensemble de meubles de salle à manger - table à manger"
        },
        {
          "name": "Style",
          "value": "Table de salle à manger moderne en marbre"
        },
        {
          "name": "Couleur",
          "value": "Couleur personnalisée, Table uniquement en or, Table argent uniquement"
        },
        {
          "name": "Matériau principal",
          "value": "Plateau en pierre frittée + base en acier inoxydable"
        },
        {
          "name": "Fonction",
          "value": "Hôtel .restaurant .banquet.salle à manger à domicile"
        },
        {
          "name": "Cadre",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Taille",
          "value": "Accepter la taille personnalisée, 150x90x75cm 59,06x35,43x29,53 pouces"
        },
        {
          "name": "Design",
          "value": "Mobilier de salle à manger moderne"
        }
      ],
      "colors": [
        {
          "name": "Doré",
          "hex": "#C8A45C"
        },
        {
          "name": "Argent",
          "hex": "#C9CBCC"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H158a7053a7fe4fb6bc1698dd53b51ad8U.jpg",
        "https://sc04.alicdn.com/kf/H04abb1fc29ed456cba9fca3c808f7f5c3.jpg",
        "https://sc04.alicdn.com/kf/Hf7eb1eb904594aaa8422638b22201f1fi.jpg",
        "https://sc04.alicdn.com/kf/H0e57aaece0ad4cf7b724acedd5ff5ecaT.jpg",
        "https://sc04.alicdn.com/kf/H5864608634ca46ee9e0c405034f81c8aP.jpg",
        "https://sc04.alicdn.com/kf/H303ed9a2eb8d40f4a4fb3807e43fd5712.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Sintered-Stone-Modern_1602046656966.html",
        "productId": "1602046656966",
        "subject": "Ensemble de salle à manger moderne en pierre frittée, table de salle à manger 6-8 places, ensemble de salle à manger en marbre lunaire, table de salle à manger 4-6 chaises",
        "wholesale": "164,56-239,78 € / pièce",
        "purchase": 239.78,
        "transport": 180,
        "moq": 2
      }
    },
    {
      "id": "table-verre-noir-ronde",
      "slug": "table-verre-noir-ronde",
      "name": "Table ronde Verre noir",
      "category": "tables",
      "price": 910,
      "rentPerDay": 0,
      "description": "Verre trempé noir sur une structure en acier inoxydable.",
      "details": "Fiche publiée : Table de salle à manger italienne moderne et ronde, avec plateau en verre noir de luxe et structure en acier inoxydable, gain de place.",
      "dimensions": {
        "largeur": 120,
        "hauteur": 75,
        "profondeur": 120
      },
      "materials": [
        "Verre trempé",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel, Appartement, École, Center commercial, Supermarché, Entrepôt, Atelier, Parc, Autre, Entrée, Immeuble de bureaux, Hôpital, Cour, Ferme, Hall, Stockage et Placard, Garage et Abri, Salle de sport, Blanchisserie, Villa, Installations de loisirs, Sites sportifs"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rond"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Places assises",
          "value": "4"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Verre trempé"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Argenté, doré, or rose, Table argent uniquement, Table uniquement en or"
        },
        {
          "name": "Matériau principal",
          "value": "Plateau en marbre + pieds en métal"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, restaurant, salle de banquet et salle à manger à domicile"
        },
        {
          "name": "Structure",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Dimensions",
          "value": "150*90*75 180*90*75 200*100*75"
        },
        {
          "name": "Garantie",
          "value": "5 à 10 ans"
        },
        {
          "name": "Taille",
          "value": "D120x75 cm, D130x75 cm"
        }
      ],
      "colors": [
        {
          "name": "Argent",
          "hex": "#C9CBCC"
        },
        {
          "name": "Doré",
          "hex": "#C8A45C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H575ea42d263a43919fc8ad20cc0b8137J.jpg",
        "https://sc04.alicdn.com/kf/H9b2dcf285510463785a834c4c41d0e88R.jpg",
        "https://sc04.alicdn.com/kf/H69d251e5575b433a80fe297eb1fb755fr.jpg",
        "https://sc04.alicdn.com/kf/H43c1a90a2af24e86ae368cdad44d08917.jpg",
        "https://sc04.alicdn.com/kf/Ha17c213c30844bdea1ec1c6476a69256i.jpg",
        "https://sc04.alicdn.com/kf/H57621a4ca1584aa08dda31fe19431cb72.png"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Italian-Furniture-Modern-Stainless-Steel-Round_1602039982850.html",
        "productId": "1602039982850",
        "subject": "Table de salle à manger italienne moderne et ronde, avec plateau en verre noir de luxe et structure en acier inoxydable, gain de place",
        "wholesale": "94,04-164,56 € / pièce",
        "purchase": 164.56,
        "transport": 180,
        "moq": 2
      }
    },
    {
      "id": "table-marbre-villa",
      "slug": "table-marbre-villa",
      "name": "Table Marbre villa",
      "category": "tables",
      "price": 1340,
      "rentPerDay": 0,
      "description": "Plateau en marbre pour six à huit couverts.",
      "details": "Fiche publiée : Table de salle à manger de luxe en marbre, ensemble moderne pour 6 à 8 personnes avec 4/6 chaises, pour villa.",
      "dimensions": {
        "largeur": 150,
        "hauteur": 75,
        "profondeur": 90
      },
      "materials": [
        "Marbre",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Moderne"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel, Appartement, École, Center commercial, Supermarché, Entrepôt, Atelier, Parc, Autre, Entrée, Immeuble de bureaux, Hôpital, Cour, Ferme, Hall, Stockage et Placard, Garage et Abri, Salle de sport, Blanchisserie, Villa, Installations de loisirs, Sites sportifs"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rectangle"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Places assises",
          "value": "6"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Marbre"
        },
        {
          "name": "Style",
          "value": "Mobilier moderne"
        },
        {
          "name": "Couleur",
          "value": "Argenté, doré, or rose, Table argent uniquement, Table uniquement en or"
        },
        {
          "name": "Matériau principal",
          "value": "Plateau en marbre + pieds en métal"
        },
        {
          "name": "Fonction",
          "value": "Salle à manger d’hôtel, de restaurant, de banquet et à domicile"
        },
        {
          "name": "Structure",
          "value": "Pieds en acier inoxydable"
        },
        {
          "name": "Garantie",
          "value": "10 à 20 ans"
        },
        {
          "name": "Type de métal",
          "value": "Acier inoxydable 201"
        },
        {
          "name": "Taille",
          "value": "150x90x75cm (59.06x35.43x29.53in), 180x90x75cm(70.87x35.43x29.53in), 200x100x75cm(78.74x39.37x29.53in)"
        }
      ],
      "colors": [
        {
          "name": "Argent",
          "hex": "#C9CBCC"
        },
        {
          "name": "Doré",
          "hex": "#C8A45C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H7cf2269701114a69b658bc075b6163668.jpg",
        "https://sc04.alicdn.com/kf/H6277a60adb264a6c9441daa8eee3174bY.jpg",
        "https://sc04.alicdn.com/kf/H5853f3e3af6e45aa92cc7155eb24d1e3P.jpg",
        "https://sc04.alicdn.com/kf/Hbad6385f5f7140c98888b2d99ec6ef52C.jpg",
        "https://sc04.alicdn.com/kf/H845fad7f5df04dc39f19ab447fd48f50T.jpg",
        "https://sc04.alicdn.com/kf/H63330da012de42c08e659571e742f3f5N.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Luxury-Marble-Dining_1602031694081.html",
        "productId": "1602031694081",
        "subject": "Table de salle à manger de luxe en marbre, ensemble moderne pour 6 à 8 personnes avec 4/6 chaises, pour villa",
        "wholesale": "188,07-329,11 € / pièce",
        "purchase": 329.11,
        "transport": 180,
        "moq": 2
      }
    },
    {
      "id": "table-travertin-extensible",
      "slug": "table-travertin-extensible",
      "name": "Table Travertin extensible",
      "category": "tables",
      "price": 1480,
      "rentPerDay": 0,
      "description": "Table ronde extensible, plateau effet travertin.",
      "details": "Fiche publiée : Table de salle à manger extensible moderne et luxueuse avec plateau en pierre de travertin, pour appartement et maison.",
      "dimensions": {
        "largeur": 120,
        "hauteur": 75,
        "profondeur": 120
      },
      "materials": [
        "Pierre frittée",
        "Bois massif"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Durable, STABLE"
        },
        {
          "name": "Matériel",
          "value": "Pierre"
        },
        {
          "name": "Application",
          "value": "Appartement, Salle à manger"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rond"
        },
        {
          "name": "Jambes",
          "value": "Bois massif + acier au carbone"
        },
        {
          "name": "Places assises",
          "value": "8"
        },
        {
          "name": "Garantie",
          "value": "1 an"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Pierre frittée, Pierre"
        },
        {
          "name": "Caractéristiques",
          "value": "Écologique, durable, résistant à l’eau, facile à nettoyer"
        },
        {
          "name": "Matériau du support",
          "value": "Dalle en pierre imitation travertin"
        },
        {
          "name": "Extension",
          "value": "Oui"
        },
        {
          "name": "Fonction extensible",
          "value": "Oui"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Table à manger"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Mobilier de salle à manger"
        },
        {
          "name": "Taille",
          "value": "120*120 cm (47*47 pouces)"
        },
        {
          "name": "Couleur",
          "value": "Travertin blanc, Motif floral blanc, Bleu Montagne Enneigée, Platine Sable, Lauren Or noir, Jazz blanc, Breccia violette, Pierre de quartz, Travertin rouge"
        }
      ],
      "colors": [
        {
          "name": "Travertin blanc",
          "hex": "#E8DFD0"
        },
        {
          "name": "Travertin rouge",
          "hex": "#B9826A"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H6a866c8780a74e8dbd9ffddb57719396M.jpeg",
        "https://sc04.alicdn.com/kf/Ha7ece0159b8b4f2faa78bc26354632car.jpg",
        "https://sc04.alicdn.com/kf/Hdc231a5d18184872ab8d5e20041abf02U.jpg",
        "https://sc04.alicdn.com/kf/H00dae7023a904326bfbd4bbbbc22ff0ct.jpeg",
        "https://sc04.alicdn.com/kf/H2eee97b5fcef4c6c99df3a2db306bb45h.jpg",
        "https://sc04.alicdn.com/kf/H1a7ebf1955754235bbe8b883e5603868e.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Expandable-Modern-Luxury-Dining-Table-Home_1601844962691.html",
        "productId": "1601844962691",
        "subject": "Table de salle à manger extensible moderne et luxueuse avec plateau en pierre de travertin, pour appartement et maison",
        "wholesale": "380,83 € / pièce",
        "purchase": 380.83,
        "transport": 180,
        "moq": 10
      }
    },
    {
      "id": "table-verre-noir",
      "slug": "table-verre-noir",
      "name": "Table Verre noir",
      "category": "tables",
      "price": 1210,
      "rentPerDay": 0,
      "description": "Verre trempé noir, six places, base en acier.",
      "details": "Fiche publiée : Meubles de salle à manger, table à manger en verre noir, ensemble de table à manger moderne de luxe, 6 places, ensemble de table à manger de haute qualité, 4 à 6 chaises.",
      "dimensions": {
        "largeur": 150,
        "hauteur": 75,
        "profondeur": 90
      },
      "materials": [
        "Verre trempé",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "moderne"
        },
        {
          "name": "Matériel",
          "value": "Métal"
        },
        {
          "name": "Application",
          "value": "Salle à manger, Hôtel, Appartement, École, Center commercial, Supermarché, Entrepôt, Atelier, Parc, Autre, Entrée, Immeuble de bureaux, Hôpital, Cour, Ferme, Hall, Stockage et Placard, Garage et Abri, Salle de sport, Blanchisserie, Villa, Installations de loisirs, Sites sportifs"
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
          "value": "NON"
        },
        {
          "name": "Type en métal",
          "value": "Acier inoxydable"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Forme",
          "value": "Rectangle"
        },
        {
          "name": "Jambes",
          "value": "Métal"
        },
        {
          "name": "Places assises",
          "value": "6"
        },
        {
          "name": "Assemblage Requis",
          "value": "OUI"
        },
        {
          "name": "Matériau du plateau",
          "value": "Verre trempé"
        },
        {
          "name": "Nom du produit",
          "value": "Ensemble de meubles de salle à manger - table à manger"
        },
        {
          "name": "Matériau principal",
          "value": "Plateau en verre + base en acier inoxydable"
        },
        {
          "name": "Fonction",
          "value": "Hôtel, Restaurant, Banquet, Maison, Salle à manger"
        },
        {
          "name": "Capacité de personnalisation",
          "value": "La couleur, la taille et le matériau du bureau sont tous personnalisables."
        },
        {
          "name": "Taille",
          "value": "Accepter la taille personnalisée, 150x90x75cm 59.06x35.43x29.53inches"
        },
        {
          "name": "Avantage",
          "value": "Professionnel"
        },
        {
          "name": "Qualité",
          "value": "Matériaux de haute qualité"
        },
        {
          "name": "Couleur",
          "value": "Gold only table, Black only table"
        }
      ],
      "colors": [
        {
          "name": "Doré",
          "hex": "#C8A45C"
        },
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H160dca8ff4bd432fbdb735ff11e545ebg.jpg",
        "https://sc04.alicdn.com/kf/H7773f7cdfc254fc9974894498082fecb5.jpg",
        "https://sc04.alicdn.com/kf/Hcd8ded4f065a433184ecc7aebcb8cec0t.jpg",
        "https://sc04.alicdn.com/kf/H69f91774dd45489b94a1081080a8b637q.jpg",
        "https://sc04.alicdn.com/kf/Hac6fe5cf02874384b85c0cc2fbbb7e07y.jpg",
        "https://sc04.alicdn.com/kf/Hb21ac693a94646128740acf9c8a490f3C.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Dining-Room-Furniture-Black-Glass-Dining_1602053027490.html",
        "productId": "1602053027490",
        "subject": "Meubles de salle à manger, table à manger en verre noir, ensemble de table à manger moderne de luxe, 6 places, ensemble de table à manger de haute qualité, 4 à 6 chaises",
        "wholesale": "186,19-280,22 € / pièce",
        "purchase": 280.22,
        "transport": 180,
        "moq": 2
      }
    },
    {
      "id": "canape-ovale",
      "slug": "canape-ovale",
      "name": "Canapé Ovale",
      "category": "canapes",
      "price": 1430,
      "rentPerDay": 0,
      "description": "Tissu, dossier coussin, pieds en acier inoxydable.",
      "details": "Fiche publiée : Canapé de salon, canapé-lit, canapés de salon de luxe modernes, canapés pour enfants, canapé en tissu Finger Garden pour salon.",
      "dimensions": {
        "largeur": 0,
        "hauteur": 0,
        "profondeur": 0
      },
      "materials": [
        "Tissu",
        "Acier inoxydable"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Chambre, Hôtel"
        },
        {
          "name": "Dispositif",
          "value": "Confortable"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "NON"
        },
        {
          "name": "Type de canapé",
          "value": "Fixé"
        },
        {
          "name": "Modèle",
          "value": "Canapé"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matériel de couverture",
          "value": "Tissu"
        },
        {
          "name": "Forme",
          "value": "Ovale"
        },
        {
          "name": "Style arrière",
          "value": "Dos oreiller"
        },
        {
          "name": "Matériau des pieds",
          "value": "Acier inoxydable"
        },
        {
          "name": "Style de bras",
          "value": "Roulé"
        },
        {
          "name": "Type inclinable",
          "value": "1"
        },
        {
          "name": "Type",
          "value": "Living Room Furniture"
        },
        {
          "name": "Product name",
          "value": "Modern Fabric Sofa"
        },
        {
          "name": "Color",
          "value": "Optional"
        },
        {
          "name": "Usage",
          "value": "Indoor"
        },
        {
          "name": "Cover Material",
          "value": "Fabric, PU, Leather"
        },
        {
          "name": "Size",
          "value": "Standard Sized"
        },
        {
          "name": "Couleur",
          "value": "Noir, Blanc"
        },
        {
          "name": "Taille",
          "value": "One seat sofa, Two seat sofa, Three seat sofa"
        }
      ],
      "colors": [
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H4733338f2ee24e649437b9fd3e2c9f042.jpg",
        "https://sc04.alicdn.com/kf/H3d09c4b205cc45378b0e89208756bcd8W.png",
        "https://sc04.alicdn.com/kf/H51d0b20146254affa6616780b5af2263n.jpg",
        "https://sc04.alicdn.com/kf/H4872f9f8333248b6a13aa1b33171af6bz.jpg",
        "https://sc04.alicdn.com/kf/H58f76e635b3e45819961fa8d9ebe41feC.jpg",
        "https://sc04.alicdn.com/kf/H9fc3df3bbd364b36bad34ba4cda0449c7.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Living-Room-Furniture-Sofa-Couch-Living_1600301977773.html",
        "productId": "1600301977773",
        "subject": "Canapé de salon, canapé-lit, canapés de salon de luxe modernes, canapés pour enfants, canapé en tissu Finger Garden pour salon",
        "wholesale": "141,05-280,22 € / pièce",
        "purchase": 280.22,
        "transport": 260,
        "moq": 2
      }
    },
    {
      "id": "banquette-capitonnee",
      "slug": "banquette-capitonnee",
      "name": "Banquette capitonnée",
      "category": "canapes",
      "price": 1180,
      "rentPerDay": 0,
      "description": "Banquette en velours capitonné sur pieds métalliques.",
      "details": "Fiche publiée : Ensemble de mobilier de luxe avec canapé, banquette capitonnée à boutons et pouf en velours à pieds métalliques, en vente – BH001.",
      "dimensions": {
        "largeur": 130,
        "hauteur": 45,
        "profondeur": 50
      },
      "materials": [
        "Velours",
        "Métal"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Confortable"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Extérieur, Hôtel, Appartement, Immeuble de bureaux, Hôpital, École, Center commercial, Installations de loisirs, Supermarché, Entrepôt, Atelier, Parc, Ferme, Cour, Autres, Stockage et Placard, Cave à vin, Entrée, Hall, Barre à la maison, Escalier, Sous-sol, Garage et Abri, Salle de sport, Blanchisserie, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "China"
        },
        {
          "name": "Nom du produit",
          "value": "Canapé moderne en tissu"
        },
        {
          "name": "Couleur",
          "value": "En option, Noir, Blanc"
        },
        {
          "name": "Utilisation",
          "value": "Intérieur"
        },
        {
          "name": "Matière de revêtement",
          "value": "Tissu, PU, cuir"
        },
        {
          "name": "Dimensions",
          "value": "Taille standard"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Tabouret et ottoman de maison"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Taille",
          "value": "130x50x45cm, Customzied"
        }
      ],
      "colors": [
        {
          "name": "Noir",
          "hex": "#1F1F1F"
        },
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hf4875bd7e20b4598ac1f2ae6e558d4e4g.jpg",
        "https://sc04.alicdn.com/kf/H840cf7be5ba8419daaacce42726d8c2di.jpg",
        "https://sc04.alicdn.com/kf/H033f4ff1d0774add848b91d3f00f619ch.jpg",
        "https://sc04.alicdn.com/kf/H22cd3ff55eb24cba9ff1b1fc328c0053k.jpg",
        "https://sc04.alicdn.com/kf/Hd95e646a20314f449cefdce2b06c63e5S.jpg",
        "https://sc04.alicdn.com/kf/He2c75b7d93f34ba99445236da8be8fbbQ.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Xuanzhen Furniture",
          "storeUrl": "https://xuanzhenfurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Luxury-Furniture-Sofa-Set-Bench-Tufted_62488207458.html",
        "productId": "62488207458",
        "subject": "Ensemble de mobilier de luxe avec canapé, banquette capitonnée à boutons et pouf en velours à pieds métalliques, en vente – BH001",
        "wholesale": "112,84-188,07 € / pièce",
        "purchase": 188.07,
        "transport": 260,
        "moq": 2
      }
    },
    {
      "id": "canape-angle-boucle",
      "slug": "canape-angle-boucle",
      "name": "Canapé d'angle Bouclé",
      "category": "canapes",
      "price": 2890,
      "rentPerDay": 0,
      "description": "Grand canapé d'angle en L, bouclé et mousse haute densité.",
      "details": "Fiche publiée : Canapé sectionnel moderne en bouclé, ensemble de canapés d’angle de luxe en L pour le salon, la maison et la villa.",
      "dimensions": {
        "largeur": 375,
        "hauteur": 65,
        "profondeur": 125
      },
      "materials": [
        "Bouclé",
        "Bois"
      ],
      "specs": [
        {
          "name": "Matériel",
          "value": "Boucle"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel, Appartement, Immeuble de bureaux, Hôpital, Installations de loisirs, Atelier, Entrepôt, Ferme, Cour, Stockage et Placard, Entrée, Hall, Sous-sol, Salle de sport, Blanchisserie, Villa"
        },
        {
          "name": "Dispositif",
          "value": "Modulaire, Écologique, Confortable, Rembourré, Combinaison, DÉCOR, Loisir"
        },
        {
          "name": "Style de conception",
          "value": "Moderne"
        },
        {
          "name": "Gonflable",
          "value": "NON"
        },
        {
          "name": "Type de canapé",
          "value": "Fixé"
        },
        {
          "name": "Modèle",
          "value": "Canapé"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Matière d'agrégation",
          "value": "Éponge"
        },
        {
          "name": "Matériel de couverture",
          "value": "Tissu"
        },
        {
          "name": "Forme",
          "value": "Incurvée"
        },
        {
          "name": "Garantie",
          "value": "3 ans"
        },
        {
          "name": "Style arrière",
          "value": "Coussin arrière"
        },
        {
          "name": "Matériau des pieds",
          "value": "Bois"
        },
        {
          "name": "Style de bras",
          "value": "Carré"
        },
        {
          "name": "Type",
          "value": "Mobilier de salon"
        },
        {
          "name": "Matière du revêtement",
          "value": "Velours"
        },
        {
          "name": "Fonction",
          "value": "Mobilier pour la maison – ensemble de canapés"
        },
        {
          "name": "Couleur",
          "value": "En option, Blanc"
        },
        {
          "name": "Mousse",
          "value": "Mousse haute densité"
        },
        {
          "name": "Taille",
          "value": "3 places : 375*125*65 cm"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Hae37203908e442479db1c3f156342f92E.jpeg",
        "https://sc04.alicdn.com/kf/H522fc9c4055b42188a5fdb9d522329137.jpg",
        "https://sc04.alicdn.com/kf/Hc1ca823d6ce3471e9566e879518a6d3eV.jpg",
        "https://sc04.alicdn.com/kf/Hdd55afb33a9b493fb8b6f4b86356b2c71.jpg",
        "https://sc04.alicdn.com/kf/H44d626ba13a74a6b976848ff283a7c96O.jpg",
        "https://sc04.alicdn.com/kf/H662a9d9f5e7d473d86ec8acfc3ebe6f8M.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Sectional-Boucle-Sofa-Living-Room_1601867685729.html",
        "productId": "1601867685729",
        "subject": "Canapé sectionnel moderne en bouclé, ensemble de canapés d’angle de luxe en L pour le salon, la maison et la villa",
        "wholesale": "766,36-835 € / jeu",
        "purchase": 835,
        "transport": 260,
        "moq": 2
      }
    },
    {
      "id": "canape-velours-deux-places",
      "slug": "canape-velours-deux-places",
      "name": "Canapé Velours deux places",
      "category": "canapes",
      "price": 2890,
      "rentPerDay": 0,
      "description": "Assise profonde, structure en teck massif.",
      "details": "Fiche publiée : Canapé d'angle en velours pour deux personnes, canapé profond avec structure en teck massif, mobilier de salon OEM.",
      "dimensions": {
        "largeur": 200,
        "hauteur": 92,
        "profondeur": 101
      },
      "materials": [
        "Velours",
        "Teck massif"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Convertible, Modulaire, Écologique, Réglable, Confortable, Installation facile, ARTICLES À MAIN, Haut-classe, Bois sculpté"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel, Appartement, Hall, Barre à la maison, Salle à manger, École, Cour, Villa, Salle de sport, Blanchisserie"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Color",
          "value": "Optional"
        },
        {
          "name": "Frame",
          "value": "Solid Wooden Frame"
        },
        {
          "name": "Product name",
          "value": "LIiving Room Furniture"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Ensemble de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Taille",
          "value": "2 places : 200*101*92cm"
        },
        {
          "name": "Couleur",
          "value": "Blanc, L'AUTRE"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/Ha8a6c04f861444c785608325172b0449o.jpeg",
        "https://sc04.alicdn.com/kf/H06609a3f1d294c04a3a9aca905bae1932.jpg",
        "https://sc04.alicdn.com/kf/H10cf4bcfdf804e4dbccbf98b3b36afedb.jpg",
        "https://sc04.alicdn.com/kf/H5494c5b1558b437e8a957b021d71a5f7T.jpeg",
        "https://sc04.alicdn.com/kf/H25b47d44404d49c9ab7672170d0bda0af.jpeg",
        "https://sc04.alicdn.com/kf/H65dd665d70354e62a74e858287cb9f868.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Wholesale-Small-Loveseat-Velvet-Sectional-Sofa_1601858174638.html",
        "productId": "1601858174638",
        "subject": "Canapé d'angle en velours pour deux personnes, canapé profond avec structure en teck massif, mobilier de salon OEM",
        "wholesale": "766,36-835 € / pièce",
        "purchase": 835,
        "transport": 260,
        "moq": 1
      }
    },
    {
      "id": "canape-cuir-capitonne",
      "slug": "canape-cuir-capitonne",
      "name": "Canapé Cuir capitonné",
      "category": "canapes",
      "price": 2740,
      "rentPerDay": 0,
      "description": "Trois places en cuir véritable capitonné.",
      "details": "Fiche publiée : Canapé capitonné 3 places en cuir véritable, mobilier de salon vendu en gros.",
      "dimensions": {
        "largeur": 227,
        "hauteur": 73,
        "profondeur": 94
      },
      "materials": [
        "Cuir véritable"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Concrescence, Écologique, Durable, Modulaire, Installation facile, Confortable"
        },
        {
          "name": "Matériel",
          "value": "En cuir"
        },
        {
          "name": "Application",
          "value": "Salon, Hôtel, Appartement, Immeuble de bureaux, Autre, Hall, Villa"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Type",
          "value": "Mobilier de salon, Meubles de salon"
        },
        {
          "name": "Matériau de revêtement",
          "value": "Cuir véritable"
        },
        {
          "name": "Couleur",
          "value": "Couleur personnalisée, Blanc, Gris"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Ensemble de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Taille",
          "value": "3 places : 227**94*73cm, 2 places : 175*94*73cm, 1 place : 110*94*73cm"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        },
        {
          "name": "Gris",
          "hex": "#8E8E8E"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H30e05cf0071f4f6abda64f8dd5277466g.jpg",
        "https://sc04.alicdn.com/kf/H8e2652b4e30d4e2989d0aa241838f36aB.jpg",
        "https://sc04.alicdn.com/kf/H4fd55f5446674a9c8fdb6699e9da1719T.jpg",
        "https://sc04.alicdn.com/kf/H268e4139e17c4c3b8412ae2fa47833c6s.jpg",
        "https://sc04.alicdn.com/kf/H1bb5ddb415bb423385f39bdab919100cr.jpg",
        "https://sc04.alicdn.com/kf/H3cfeb5c3929a40cea7d9100ca479a7c8W.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Wholesale-Tufted-Genuine-Leather-3-Seater_1601860205298.html",
        "productId": "1601860205298",
        "subject": "Canapé capitonné 3 places en cuir véritable, mobilier de salon vendu en gros",
        "wholesale": "432,55-776,70 € / pièce",
        "purchase": 776.7,
        "transport": 260,
        "moq": 5
      }
    },
    {
      "id": "canape-nuage",
      "slug": "canape-nuage",
      "name": "Canapé Nuage",
      "category": "canapes",
      "price": 2250,
      "rentPerDay": 0,
      "description": "Modulaire, bouclé crème, assise large et profonde.",
      "details": "Fiche publiée : Ensemble de canapé modulaire d’angle moderne Cloud, en tissu bouclé crème, à assise large et profonde, style bulle, pour salon et villa.",
      "dimensions": {
        "largeur": 234,
        "hauteur": 78,
        "profondeur": 118
      },
      "materials": [
        "Bouclé",
        "Mousse haute densité"
      ],
      "specs": [
        {
          "name": "Dispositif",
          "value": "Écologique, Confortable, Installation facile"
        },
        {
          "name": "Matériel",
          "value": "Tissu"
        },
        {
          "name": "Application",
          "value": "Bureau à la maison, Salon, Appartement, Immeuble de bureaux, Hall, Villa, Hôtel, Hôpital, École, Center commercial, Supermarché, Cour, Entrée, Barre à la maison, Salle de sport, Blanchisserie"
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
          "value": "NON"
        },
        {
          "name": "Point d'origine",
          "value": "Guangdong, China"
        },
        {
          "name": "Nom du produit",
          "value": "Ensemble de canapés"
        },
        {
          "name": "Mousse",
          "value": "Mousse haute densité"
        },
        {
          "name": "Couleur",
          "value": "Plusieurs couleurs, Blanc, Orange, Bleu"
        },
        {
          "name": "Garantie",
          "value": "5 ans"
        },
        {
          "name": "Style",
          "value": "Canapés de salon"
        },
        {
          "name": "Utilisation spécifique",
          "value": "Ensemble de chambre"
        },
        {
          "name": "Utilisation Générale",
          "value": "Moblilier maison"
        },
        {
          "name": "Type",
          "value": "Meubles de salon"
        },
        {
          "name": "Taille",
          "value": "3 places 234*118*78cm, 4 places : 294*116*72 cm, 2 places : 218*116*72 cm, 1 PLACE : 123*116*72CM"
        }
      ],
      "colors": [
        {
          "name": "Blanc",
          "hex": "#F4F1EA"
        },
        {
          "name": "Bleu",
          "hex": "#5B6F8C"
        }
      ],
      "images": [
        "https://sc04.alicdn.com/kf/H2431d8f1f2c94271b4f12b9601321ce1n.jpeg",
        "https://sc04.alicdn.com/kf/Heaebaea7ca3b482e9f3fbe106513b1a3t.jpeg",
        "https://sc04.alicdn.com/kf/H29d1fa41b53c42f38863a64b5c4332d6m.jpg",
        "https://sc04.alicdn.com/kf/Hd5912615975c423a964047641d94d09bW.jpg",
        "https://sc04.alicdn.com/kf/Hea052d78b8e646ddbf155f4d011369c8I.jpg",
        "https://sc04.alicdn.com/kf/H1fa9e377dd554dc4a52c104161ee71d34.jpg"
      ],
      "availability": "sur_commande",
      "stock": 0,
      "popular": false,
      "isNew": true,
      "source": {
        "marketplace": "Alibaba",
        "supplier": {
          "name": "Evergo Furniture",
          "storeUrl": "https://evergofurniture.en.alibaba.com/",
          "origin": "Guangdong, Chine"
        },
        "url": "https://www.alibaba.com/product-detail/Modern-Living-Room-Villa-Large-Deep_1601904300458.html",
        "productId": "1601904300458",
        "subject": "Ensemble de canapé modulaire d’angle moderne Cloud, en tissu bouclé crème, à assise large et profonde, style bulle, pour salon et villa",
        "wholesale": "277,40-592,40 € / pièce",
        "purchase": 592.4,
        "transport": 260,
        "moq": 5
      }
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
      id: "fauteuils",
      name: "Fauteuils",
      tagline: "Une assise profonde, pour lire et recevoir.",
      description: "Fauteuils bouclés, en velours ou en bois, pour le salon, la chambre ou le coin lecture.",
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
    {
      id: "canapes",
      name: "Canapés",
      tagline: "Le salon, autour d'une assise.",
      description: "Canapés d'angle, deux et trois places, banquettes. Bouclé, velours et cuir.",
      image: "https://sc04.alicdn.com/kf/H2431d8f1f2c94271b4f12b9601321ce1n.jpeg",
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
      text: "La table Horizon a tenu le dîner, puis elle est restée. C'est exactement ce que l'on voulait.",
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

  // 2026-12-15 : le catalogue repart de zéro, avec seulement la sélection de chaises ci-dessous.
  // Les fiches ci-dessus ne servent plus qu'aux commandes et devis de démonstration.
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
  const catalog: Product[] = arrange([...trendChairs, ...trendSofas, ...homePieces]);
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
    newsletter: [],
    contacts: [],
  };
}

/**
 * How the shop is organised: each seed piece gets its department, its collection and its photos.
 * `photos` keeps only the pictures of the piece itself (first = cover): no other model, no other
 * colour that is not sold, no supplier logo. `fix` corrects a name or colours that did not match the photos.
 */
type Layout = {
  category: CategoryId;
  collection: CollectionId;
  coverPosition?: string;
  fix?: Partial<Pick<Product, "name" | "description" | "colors" | "materials">>;
  photos: string[];
};

export const catalogueLayout: Record<string, Layout> = {
  "fauteuil-repas-noyer": {
    category: "chaises",
    collection: "douceur-couleur",
    fix: { colors: [{ name: "Cognac", hex: "#9A6A48", image: "https://sc04.alicdn.com/kf/H685472e13e104b54ab9871871305535bX.jpg" }, { name: "Taupe", hex: "#A89886", image: "https://sc04.alicdn.com/kf/Hb6b171a19ba44ae68fa74c520e80af34K.jpg" }, { name: "Noir", hex: "#2A2A2A", image: "https://sc04.alicdn.com/kf/Ha8277641e9b2403186621beb71ea6e6bp.jpg" }, { name: "Gris anthracite", hex: "#55575A", image: "https://sc04.alicdn.com/kf/H95e5afc7731f4ac1aed82c6d426ddbd5b.jpg" }], materials: ["Bois massif", "Similicuir"] },
    photos: [
      "https://sc04.alicdn.com/kf/Hda284404bba843e0ab1ffa93f82b9ab5J.jpg",
      "https://sc04.alicdn.com/kf/H657a2067e3aa4f95bc2a6aad25dce3ca3.jpg",
      "https://sc04.alicdn.com/kf/Hfd300dbdc7a04d5b832ca88aec2c3f5fY.jpg",
      "https://sc04.alicdn.com/kf/Hf900d2450b0549468e42f5c47b6408e5f.jpg",
      "https://sc04.alicdn.com/kf/H6f8cac883aa840f6b5b42aaa1f090fc4d.jpg",
    ],
  },
  "chaise-cannage-lin": {
    category: "chaises",
    collection: "bois-nature",
    fix: { colors: [{ name: "Noyer", hex: "#5A3B28", image: "https://sc04.alicdn.com/kf/H042f05da17204fd2942532fe9a5921a9t.jpg" }, { name: "Chêne naturel", hex: "#C39A63", image: "https://sc04.alicdn.com/kf/H8e87d50bebd64f79bdb3e2dd94133395i.jpg" }, { name: "Noir", hex: "#222222", image: "https://sc04.alicdn.com/kf/Hb6cb2e0719614194b05fd1a5e4136d79n.jpg" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Hb112cf2339854b36abf9f3cd196b0b175.jpg",
      "https://sc04.alicdn.com/kf/Hb9aebae5fa654954af603bef9f3a2e48a.jpg",
      "https://sc04.alicdn.com/kf/Hff22aff89e7f4ae8a8e278d1235de8b9P.jpg",
      "https://sc04.alicdn.com/kf/H8a92cad6d8c741d5b6738840b3229b6fo.jpg",
      "https://sc04.alicdn.com/kf/Hffaccf240d134b4598ce26e63a6fa51cu.jpg",
    ],
  },
  "chaise-nordique-frene": {
    category: "chaises",
    collection: "bois-nature",
    fix: { colors: [{ name: "Frêne naturel", hex: "#C8A27A" }, { name: "Noyer", hex: "#6B4A33" }] },
    photos: [
      "https://sc04.alicdn.com/kf/H247503f082264a809bf3ac5e606e218f6.png",
      "https://sc04.alicdn.com/kf/Hb24173eb60974229a21b96637930941aX.jpg",
      "https://sc04.alicdn.com/kf/Hd62d73e4700f4a179f3fe55acaa995d9f.png",
    ],
  },
  "chaise-arrondie-moutarde": {
    category: "chaises",
    collection: "douceur-couleur",
    photos: [
      "https://sc04.alicdn.com/kf/Hdffe05086f9a447993e812922b31aaack.png",
      "https://sc04.alicdn.com/kf/H922396c58cfa4fc880d5e51d9d190eaeh.png",
      "https://sc04.alicdn.com/kf/Hefef627a2054410f85f7003f8ac9d06ae.png",
    ],
  },
  "chaise-bistrot-croisee": {
    category: "chaises",
    collection: "reception",
    fix: { colors: [{ name: "Bois naturel", hex: "#B98A5E" }, { name: "Blanc", hex: "#F4F2EE" }, { name: "Noir", hex: "#1F1F1F" }, { name: "Doré", hex: "#C8A45C" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Hace6149add834d8a81635adb90529d798.jpeg",
      "https://sc04.alicdn.com/kf/Hd4245a2c305140e3a7719d02994f3324F.png",
    ],
  },
  "chaise-rotin-retro": {
    category: "chaises",
    collection: "reception",
    fix: { colors: [{ name: "Bois naturel", hex: "#B98A5E" }, { name: "Blanc", hex: "#F4F2EE" }, { name: "Noir", hex: "#1F1F1F" }, { name: "Doré", hex: "#C8A45C" }] },
    photos: [
      "https://sc04.alicdn.com/kf/H573747851e0a490c9debd09d28f56653e.jpg",
      "https://sc04.alicdn.com/kf/H42091c6879c140e9884d7a58b65eeb43f.jpg",
      "https://sc04.alicdn.com/kf/H535688f44b4a4922a83bb6bb7a90031cX.jpg",
    ],
  },
  "chaise-louis-campagne": {
    category: "chaises",
    collection: "reception",
    fix: { description: "Dossier en rotin tressé, assise rembourrée et bois massif : le charme d’une chaise de campagne française.", colors: [{ name: "Bois naturel", hex: "#B98A5E" }, { name: "Blanc", hex: "#F4F2EE" }, { name: "Noir", hex: "#1F1F1F" }, { name: "Doré", hex: "#C8A45C" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Ha6beaf28917c4198b8ced0690c150d66I.jpg",
      "https://sc04.alicdn.com/kf/Hf506588fb1f54b0195fde5a5e1c954efg.jpeg",
      "https://sc04.alicdn.com/kf/H10ece7bd1e0b4d3e84c0af98e503e264o.jpg",
    ],
  },
  "chaise-galbee-doree": {
    category: "chaises",
    collection: "reception",
    fix: { colors: [{ name: "Gris anthracite", hex: "#6B6D70", image: "https://sc04.alicdn.com/kf/H0fe5b182f0874ee8a323a2ca475a4859v.jpg" }, { name: "Crème et orange", hex: "#E9E2D6", image: "https://sc04.alicdn.com/kf/Hbd10163bfb8045f9ac9f46f0c9e59a30Q.jpg" }, { name: "Gris clair", hex: "#B9BBBD", image: "https://sc04.alicdn.com/kf/Hb92201bd542447ed8a8bc512dfad21dbv.jpg" }, { name: "Crème", hex: "#EEE8DE", image: "https://sc04.alicdn.com/kf/H398e959dd59d4c229c27a5a985c6890bg.jpg" }, { name: "Caramel", hex: "#B07A4E", image: "https://sc04.alicdn.com/kf/Hdc4efaca75e94ce79f3bbe6a43ee75caL.jpg" }, { name: "Taupe et marron", hex: "#8E6A55", image: "https://sc04.alicdn.com/kf/H87f6a498fe224a7384d9614ecdb8f6810.jpg" }, { name: "Rose poudré", hex: "#D8BFB2", image: "https://sc04.alicdn.com/kf/H0e2cdb0764d3449aa1546bc07ed8c0a1r.jpg" }] },
    photos: [
      "https://sc04.alicdn.com/kf/H1966e43552764d9eae7c3d161fe0431bV.jpg",
      "https://sc04.alicdn.com/kf/H807cbd9e212348c19c9e7350a148e6e0V.jpg",
      "https://sc04.alicdn.com/kf/Hbbadfdf3a0e842e3b4ba2b9ea08a5ba6k.jpg",
      "https://sc04.alicdn.com/kf/H79457b5f388848cb80e01e5235e01578r.jpg",
      "https://sc04.alicdn.com/kf/H9d587ca63e0c4c278caf68fcbb613988J.jpg",
    ],
  },
  "fauteuil-agneau": {
    category: "fauteuils",
    collection: "douceur-couleur",
    fix: { colors: [{ name: "Blanc cassé", hex: "#F0EBE1", image: "https://sc04.alicdn.com/kf/H0a873f07c6444dc48194d5f749e0fc79S.jpg" }, { name: "Noir", hex: "#2B2B2B", image: "https://sc04.alicdn.com/kf/Ha0d22550576a45968cd2c6651d10e82bK.jpg" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Hd37055ba91e742048c21bb1f745091ccu.jpg",
      "https://sc04.alicdn.com/kf/H68bfd4aa66a1419cabe2cc3018ad7e6cD.jpg",
      "https://sc04.alicdn.com/kf/H743002a5042e49dea2581960172f7823v.jpg",
      "https://sc04.alicdn.com/kf/H335e860751c2413abb951ccf9ba30a203.jpg",
    ],
  },
  "fauteuil-lounge-bois": {
    category: "fauteuils",
    collection: "bois-nature",
    fix: { colors: [{ name: "Vert kaki", hex: "#5F6B45", image: "https://sc04.alicdn.com/kf/H84dfb6ac7a3c425580c442786b295c78Y.jpg" }, { name: "Ardoise", hex: "#5A6068", image: "https://sc04.alicdn.com/kf/H8cf84f81aa304ad78a8b5b75802857087.jpg" }, { name: "Marron", hex: "#6B4A33", image: "https://sc04.alicdn.com/kf/H81bc1744a46f4dcca9ffe961deadd205I.jpg" }] },
    photos: [
      "https://sc04.alicdn.com/kf/H2fbf3a335861473fb4318817f2ba3ab7c.jpg",
      "https://sc04.alicdn.com/kf/H3d6da27d5525434087beb05d36601d8az.jpg",
      "https://sc04.alicdn.com/kf/H6b7a992176b4430cb4932f1a743514cf7.jpg",
      "https://sc04.alicdn.com/kf/H590c3538e3884c03a1d95b022858704cd.jpg",
      "https://sc04.alicdn.com/kf/H434d4bd104374c4ea37033551a6b7cd9u.jpg",
      "https://sc04.alicdn.com/kf/Hcb05343b661f4d3abb8048d7baff95ac8.jpg",
    ],
  },
  "fauteuil-inclinable-velours": {
    category: "fauteuils",
    collection: "douceur-couleur",
    fix: { name: "Fauteuil Lecture", description: "Accoudoirs en bois et tissu au choix : bouclé, pied-de-poule ou rayé, pour le coin lecture.", colors: [{ name: "Crème", hex: "#EFE6D6" }, { name: "Gris", hex: "#9A9A96" }, { name: "Noir et blanc", hex: "#3A3A3A" }], materials: ["Bois", "Tissu"] },
    photos: [
      "https://sc04.alicdn.com/kf/Hdb103319ffb7440cac655074dca5ddc6A.jpg",
      "https://sc04.alicdn.com/kf/Hc05f3b3d234345d3959b8f2de711a4f2l.jpg",
      "https://sc04.alicdn.com/kf/Hb3b2e2dd131f4a2ba4fe91d5eeec9ea7B.jpg",
      "https://sc04.alicdn.com/kf/H4d07d19924c54d148f4570ba6933aa7bs.jpg",
    ],
  },
  "tabouret-cuir-italien": {
    category: "tabourets",
    collection: "douceur-couleur",
    fix: { colors: [{ name: "Taupe", hex: "#A39684", image: "https://sc04.alicdn.com/kf/Hf6c4d389c6044b7798f0a3f9994cb47eO.jpg" }, { name: "Gris perle", hex: "#CFCBC4", image: "https://sc04.alicdn.com/kf/Hc51d0a9e94ea4ff3a6909bfa1edce437c.jpg" }, { name: "Gris", hex: "#8D9093", image: "https://sc04.alicdn.com/kf/H9f97e823d29b42f19f8e8a5f25110ae1r.jpg" }, { name: "Noir", hex: "#2E2E30", image: "https://sc04.alicdn.com/kf/H52ad0e387d5349f38089b7df755d35d02.jpg" }, { name: "Orange", hex: "#D9772F", image: "https://sc04.alicdn.com/kf/H0b2272528bbc4168abb487b913f678046.jpg" }, { name: "Bleu", hex: "#3F4F8C", image: "https://sc04.alicdn.com/kf/H5d554c9fc59048bc82983bd27e997dceW.jpg" }, { name: "Vert sauge", hex: "#A7B08A", image: "https://sc04.alicdn.com/kf/Hbd295f82626f46a094a04cfcac0654b7e.jpg" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Hc20b3508a1964aa8adfd8f180d8dda4bd.jpg",
      "https://sc04.alicdn.com/kf/H06ae6c4b1f1f46d5b235bc7f09dae86dx.jpg",
      "https://sc04.alicdn.com/kf/Hdfdc5db60f0f438698acb38d98178d5a3.jpg",
      "https://sc04.alicdn.com/kf/H4c6d2f692dc84928a99a75d1d3a3b78bx.jpg",
    ],
  },
  "tabouret-vintage-bois": {
    category: "tabourets",
    collection: "douceur-couleur",
    fix: { name: "Tabouret Jacquard", description: "Assise et dossier en tissu jacquard à motifs sur un piétement en bois massif noir ou noyer : le tabouret de bar sculptural.", colors: [{ name: "Jacquard noir, cadre noir", hex: "#2E2E2E", image: "https://sc04.alicdn.com/kf/He9ce2b48ddcd467cb8f7aae7773395144.jpg" }, { name: "Jacquard pin, cadre noir", hex: "#6B6440", image: "https://sc04.alicdn.com/kf/H5709f80475b04aed9c835651097e8eedR.jpg" }, { name: "Jacquard tigre, cadre noir", hex: "#7A5A2E", image: "https://sc04.alicdn.com/kf/H8a59986cb900400b8295e5816c31c309v.jpg" }, { name: "Jacquard noir, cadre noyer", hex: "#3A2E28", image: "https://sc04.alicdn.com/kf/H4811d50e086c434d902c4bd8fe1a7c78u.jpg" }, { name: "Jacquard pin, cadre noyer", hex: "#6B5A3A", image: "https://sc04.alicdn.com/kf/Ha41ae0320d764c46b4a0cac57eab1d67b.jpg" }, { name: "Jacquard érable, cadre noyer", hex: "#CFC6B3", image: "https://sc04.alicdn.com/kf/H07ec245e9ab24bf28e8d32b4341f0202e.jpg" }, { name: "Jacquard tigre, cadre noyer", hex: "#8A6A3E", image: "https://sc04.alicdn.com/kf/Hf743aba3b4544478a6e23b517b1772eel.jpg" }], materials: ["Bois massif", "Tissu jacquard"] },
    photos: [
      "https://sc04.alicdn.com/kf/H04c684b277c44dd28e23f0ad7ee63b08g.jpg",
      "https://sc04.alicdn.com/kf/H033ad621af384612b23e036f75e74ee3x.jpg",
      "https://sc04.alicdn.com/kf/Hb0951d15acf34b77b70246095be02b1fe.jpg",
    ],
  },
  "canape-cannage-chene": {
    category: "canapes",
    collection: "bois-nature",
    fix: { description: "Structure en bois, joues en cannage et coussins moelleux : le canapé trois places aux matières naturelles.", colors: [{ name: "Crème", hex: "#EFE6D6" }], materials: ["Bois", "Rotin", "Tissu"] },
    photos: [
      "https://sc04.alicdn.com/kf/H3085fee3861d4114a05f53b6829fa6f2C.jpg",
      "https://sc04.alicdn.com/kf/Hbea85dd6d8924781a754ca9048a98d880.jpg",
    ],
  },
  "canape-jardin-corde": {
    category: "canapes",
    collection: "bois-nature",
    fix: { description: "Rotin tressé et coussins épais, pour la terrasse ou le balcon.", colors: [{ name: "Rotin naturel, coussins écrus", hex: "#C8A97A" }, { name: "Rotin brun, coussins gris", hex: "#5B4636" }] },
    photos: [
      "https://sc04.alicdn.com/kf/H26cfcbc07748452e99cc6a5ec9017f1cE.jpg",
      "https://sc04.alicdn.com/kf/Hef0c11c48eb549a28a25b4aa2f29cee1J.jpg",
    ],
  },
  "canape-angle-gris": {
    category: "canapes",
    collection: "douceur-couleur",
    photos: [
      "https://sc04.alicdn.com/kf/HTB1.fRhpqmWBuNjy1Xaq6xCbXXaL.jpg",
      "https://sc04.alicdn.com/kf/HTB1CTDzg_dYBeNkSmLyq6xfnVXal.jpg",
      "https://sc04.alicdn.com/kf/HTB1Cj03pCtYBeNjSspaq6yOOFXal.jpg",
    ],
  },
  "canape-modulable-pouf": {
    category: "canapes",
    collection: "douceur-couleur",
    photos: [
      "https://sc04.alicdn.com/kf/Hac5f77f9ba9e4fdd81b97af9d9689b8cQ.png",
      "https://sc04.alicdn.com/kf/Hce78b9a03c97467fbe6df53ebecc8ab0j.png",
      "https://sc04.alicdn.com/kf/H6b1d65b8b05043a3baf0bb70ea05b1f0G.png",
    ],
  },
  "canape-meridienne-bleu": {
    category: "canapes",
    collection: "douceur-couleur",
    fix: { colors: [{ name: "Bleu canard", hex: "#1E8A8A" }, { name: "Bleu ciel", hex: "#8FB4C9" }, { name: "Gris", hex: "#6E7073" }] },
    photos: [
      "https://sc04.alicdn.com/kf/Hb55ae468cf2b4cf0ab6ce9eb17c29b01G.png",
      "https://sc04.alicdn.com/kf/H8ecac838a07b479b8819f42c5535e004N.png",
      "https://sc04.alicdn.com/kf/Hcf9ed97665e844eb8c545730715d2049I.png",
    ],
  },
  "canape-courbe-vert": {
    category: "canapes",
    collection: "reception",
    fix: { description: "Velours vert, dossier tout en courbes et pieds en acier inoxydable : la pièce forte du salon.", colors: [{ name: "Vert émeraude", hex: "#1F6B52" }, { name: "Rose poudré", hex: "#D9B2A9" }, { name: "Blanc", hex: "#F4F2EE" }] },
    coverPosition: "80% 50%",
    photos: [
      "https://sc04.alicdn.com/kf/H753591b5d0b34641aef83625b51c4658F.jpg",
    ],
  },
  "canape-courbe-terracotta": {
    category: "canapes",
    collection: "reception",
    fix: { colors: [{ name: "Terracotta", hex: "#B5652E" }, { name: "Jaune moutarde", hex: "#D1A43C" }, { name: "Blanc", hex: "#F4F2EE" }] },
    coverPosition: "80% 50%",
    photos: [
      "https://sc04.alicdn.com/kf/Hd2ae0744e48a4ea5b3ab315c38ab3810o.jpg",
    ],
  },
};

/** Applies the layout to a piece (seed or already stored). */
export function withLayout(product: Product): Product {
  const layout = catalogueLayout[product.id];
  if (!layout) return product;
  return {
    ...product,
    ...layout.fix,
    category: layout.category,
    collection: layout.collection,
    images: layout.photos,
    ...(layout.coverPosition ? { coverPosition: layout.coverPosition } : {}),
  };
}

/** Applies the layout to the seed pieces, and sorts them by department. */
function arrange(products: Product[]): Product[] {
  const order = ["chaises", "fauteuils", "canapes", "tabourets", "tables", "lits", "matelas"];
  return products.map((product) => withFixes(withLayout(product))).sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}
