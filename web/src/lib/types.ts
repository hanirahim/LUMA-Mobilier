export type CategoryId = "chaises" | "fauteuils" | "tables" | "tabourets" | "lits" | "matelas" | "canapes";

/** Shop collections: a style that groups pieces across categories. */
export type CollectionId = "bois-nature" | "douceur-couleur" | "reception";

export type Availability = "en_stock" | "sur_commande" | "indisponible";

export type ProductColor = {
  name: string;
  hex: string;
  /** Photo of this colour, from the supplier's listing: shown as the swatch and in the gallery when chosen. */
  image?: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  collection?: CollectionId;
  /** CSS object-position of the cover photo, to frame out a supplier mark in a corner. */
  coverPosition?: string;
  price: number;
  rentPerDay: number;
  description: string;
  details: string;
  dimensions: {
    largeur: number;
    hauteur: number;
    profondeur: number;
  };
  materials: string[];
  /** Characteristics shown on the product page, e.g. from the Alibaba listing (no shipping details). */
  specs?: { name: string; value: string }[];
  /** 3D models for "Voir chez moi" in augmented reality: .glb (Android) and .usdz (iPhone). */
  model3d?: { glb?: string; usdz?: string };
  /** AI 3D model being made from the photos (Meshy), until it is stored in model3d. Atelier only. */
  model3dJob?: Model3dJob;
  /** Turntable video made from the 3D model in the atelier (MP4 in the Vercel Blob store). */
  video360?: { url: string; createdAt: string };
  colors: ProductColor[];
  images: string[];
  availability: Availability;
  stock: number;
  popular: boolean;
  isNew: boolean;
  source?: {
    marketplace: "Alibaba";
    url: string;
    productId?: string;
    subject?: string;
    wholesale: string;
    purchase?: number;
    transport?: number;
    moq?: number;
    attributes?: { name: string; value: string }[];
    supplier?: {
      name: string;
      storeUrl?: string;
      origin?: string;
    };
  };
};

export type Model3dJob = {
  taskId: string;
  status: "PENDING" | "IN_PROGRESS" | "SUCCEEDED" | "FAILED" | "CANCELED";
  progress: number;
  images: string[];
  startedAt: string;
  error?: string;
};

export type Category = {
  id: CategoryId;
  name: string;
  tagline: string;
  description: string;
  image: string;
};

export type CartMode = "achat" | "location";

export type CartItem = {
  lineId: string;
  productId: string;
  mode: CartMode;
  quantity: number;
  color: string;
  material?: string;
  finish?: string;
  rentalStart?: string;
  rentalEnd?: string;
};

export type Address = {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
};

export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
};

export type OrderStatus =
  | "confirmee"
  | "en_preparation"
  | "expediee"
  | "en_livraison"
  | "livree"
  | "annulee";

export type OrderLine = {
  productId: string;
  name: string;
  color: string;
  quantity: number;
  unitPrice: number;
  image: string;
};

export type Order = {
  id: string;
  createdAt: string;
  email: string;
  customer: Profile;
  items: OrderLine[];
  delivery: Address;
  shipping: number;
  discount: number;
  promoCode?: string;
  total: number;
  status: OrderStatus;
  note: string;
  shippingMethod?: string;
  paymentLabel?: string;
  /** Online payment (Stripe Checkout), when STRIPE_SECRET_KEY is set. */
  payment?: { status: "en_attente" | "payee" | "echouee"; sessionId?: string; paidAt?: string };
  /** Each status change, so the app can show the order's journey. */
  statusHistory?: { status: OrderStatus; at: string }[];
  /** Carrier tracking number, filled in by the atelier. */
  tracking?: string;
  /** Expo push token of the phone that placed the order (never sent back to clients). */
  pushToken?: string;
  /** Check of each line against its Alibaba listing, made just before the order was accepted (atelier only). */
  supplierCheck?: SupplierCheck;
  /** Orders to pass to the suppliers so the customer's order can be fulfilled (atelier only). */
  supplierOrders?: SupplierOrder[];
};

/** blocking: the customer cannot order this line. warning: the order goes through, the atelier must look. */
export type SupplierCheckIssue = { level: "blocking" | "warning"; message: string; code?: "gone" };

export type SupplierCheckLine = {
  productId: string;
  name: string;
  color: string;
  quantity: number;
  /** verifie: the listing was read and the line can be ordered; bloque: it cannot; non_verifie: the listing could not be read. */
  state: "verifie" | "bloque" | "non_verifie" | "sans_fournisseur";
  issues: SupplierCheckIssue[];
  /** What to order at the supplier: listing, variant, quantity (at least the supplier's minimum). */
  supplier?: {
    name: string;
    storeUrl?: string;
    url: string;
    productId?: string;
    skuId?: string;
    variant?: string;
    variantImage?: string;
    quantity: number;
    moq?: number;
    unitCost?: number;
    stock?: number;
    leadDays?: number;
    /** The supplier sells it with « Commander maintenant » (Alibaba Trade Assurance) rather than on request. */
    buyNow?: boolean;
  };
};

export type SupplierCheck = {
  checkedAt: string;
  ok: boolean;
  lines: SupplierCheckLine[];
};

export type SupplierOrderStatus = "a_commander" | "commandee" | "payee" | "expediee" | "recue_entrepot" | "probleme" | "annulee";

export type SupplierOrder = {
  id: string;
  supplier: string;
  storeUrl?: string;
  status: SupplierOrderStatus;
  lines: {
    productId: string;
    name: string;
    color: string;
    url: string;
    alibabaProductId?: string;
    skuId?: string;
    variant?: string;
    variantImage?: string;
    quantity: number;
    unitCost?: number;
  }[];
  /** Alibaba order number, once the order is passed. */
  alibabaOrderId?: string;
  /** Tracking from the supplier to the carrier's warehouse in China. */
  tracking?: string;
  note?: string;
  history: { status: SupplierOrderStatus; at: string; note?: string }[];
};

/** Where suppliers deliver: the carrier's warehouse in China. Set in the atelier. */
export type Warehouse = {
  contact: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  zip: string;
  country: string;
  /** Mark or code the carrier asks for on each parcel (customer number, shipping mark). */
  mark: string;
};

/** LUMA's Alibaba buyer account, connected from the atelier (tokens of the Alibaba.com Open Platform). */
export type AlibabaConnection = {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  refreshExpiresAt?: number;
  account: string;
  connectedAt: string;
};

/** A piece found on Alibaba and proposed for the shop, shown in Atelier > Propositions. */
export type ProposalItem = {
  productId: string;
  /** Rayon proposé : lits, matelas, chaises, canapés… */
  category: string;
  /** Nom proposé en français. */
  name: string;
  /** Titre de la fiche Alibaba. */
  title: string;
  url: string;
  images: string[];
  supplier?: string;
  /** Prix Alibaba en dollars (fourchette). */
  priceUsd: { min: number; max: number };
  /** Prix d'achat retenu en euros (haut de la fourchette converti). */
  purchase: number;
  /** Transport estimé jusqu'en France, en euros. */
  transport: number;
  moq: number;
  colors?: string[];
  size?: string;
  note?: string;
};

export type ProposalList = {
  id: string;
  title: string;
  createdAt: string;
  /** Critères de la recherche, en une phrase. */
  criteria?: string;
  items: ProposalItem[];
};

/** Same or similar piece sold by a French shop, to compare with LUMA's price (Atelier > Comparaison). */
export type CompetitorOffer = {
  /** Nom de la boutique : Meubex, Maisons du Monde, La Redoute… */
  site: string;
  /** Nom de la pièce sur ce site. */
  name: string;
  url: string;
  /** Prix TTC affiché, en euros (prix soldé si la pièce est en promotion). */
  price: number;
  image?: string;
  /** Proche, mais pas le même modèle (taille, matière…). */
  similar?: boolean;
};

export type PriceComparison = {
  /** Id de la pièce LUMA. */
  productId: string;
  offers: CompetitorOffer[];
  checkedAt: string;
  note?: string;
};

export type AtelierSettings = {
  warehouse?: Warehouse;
  /** Recherches de produits à ajouter, les plus récentes d'abord. */
  proposals?: ProposalList[];
  /** Prix des sites français pour les pièces du catalogue. */
  comparisons?: PriceComparison[];
  alibaba?: AlibabaConnection;
  /** One-time value that ties Alibaba's callback to the connection started in the atelier. */
  alibabaState?: string;
};

export type RentalStatus = "confirmee" | "en_cours" | "terminee" | "annulee";

export type RentalLine = {
  productId: string;
  name: string;
  color: string;
  quantity: number;
  unitPerDay: number;
  days: number;
  lineTotal: number;
  start: string;
  end: string;
  image: string;
};

export type Rental = {
  id: string;
  createdAt: string;
  email: string;
  customer: Profile;
  items: RentalLine[];
  delivery: Address;
  pickup: Address;
  note: string;
  shipping: number;
  total: number;
  status: RentalStatus;
};

export type ReservationStatus = "demandee" | "confirmee" | "annulee";

export type Reservation = {
  id: string;
  createdAt: string;
  email: string;
  customerName: string;
  phone: string;
  productId: string;
  productName: string;
  quantity: number;
  date: string;
  note: string;
  status: ReservationStatus;
};

export type QuoteStatus =
  | "nouveau"
  | "en_cours"
  | "envoye"
  | "accepte"
  | "refuse";

export type QuoteItem = {
  productId: string;
  name: string;
  quantity: number;
};

export type Quote = {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  items: QuoteItem[];
  desiredDate: string;
  message: string;
  address: string;
  status: QuoteStatus;
  projectType?: string;
  budget?: string;
};

export type ReviewStatus = "publie" | "en_attente" | "masque";

export type Review = {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number;
  text: string;
  status: ReviewStatus;
  createdAt: string;
  verified?: boolean;
  /** Customer photos (public Vercel Blob URLs). */
  photos?: string[];
};

export type Promotion = {
  id: string;
  code: string;
  label: string;
  percent: number;
  active: boolean;
};

export type Client = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  orders: number;
  rentals: number;
  quotes: number;
};

export type Database = {
  products: Product[];
  categories: Category[];
  reviews: Review[];
  promotions: Promotion[];
  orders: Order[];
  rentals: Rental[];
  reservations: Reservation[];
  quotes: Quote[];
  newsletter: string[];
  contacts: { id: string; name: string; email: string; message: string; createdAt: string }[];
  settings?: AtelierSettings;
};

export type AccountSnapshot = {
  orders: Order[];
  rentals: Rental[];
  reservations: Reservation[];
  quotes: Quote[];
};
