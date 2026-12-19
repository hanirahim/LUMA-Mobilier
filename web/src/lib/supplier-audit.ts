/**
 * Relevé de fiabilité des fournisseurs Alibaba (Atelier > Fiabilité fournisseurs).
 *
 * Chiffres lus sur les fiches alibaba.com (carte du fournisseur et onglet des avis) le 19/12/2026 depuis le
 * navigateur de l'atelier : rien n'a été modifié ni envoyé aux fournisseurs. Les chiffres bougent : refaire
 * le relevé avant une grosse commande.
 */

export const SUPPLIER_AUDIT_DATE = "2026-12-19";

export type SupplierStats = {
  name: string;
  /** Sous-domaine de la boutique (<sub>.en.alibaba.com). */
  shop?: string;
  years: number;
  /** Type annoncé : fabricant, négociant… */
  kind: string;
  /** Type d'entreprise vérifié par Alibaba (badge « Verified »). */
  verified: boolean;
  /** Audit sur site par un organisme tiers (SGS, TÜV…) visible sur Alibaba. */
  assessed: boolean;
  /** Membre payant « Gold Plus ». */
  goldPlus: boolean;
  /** Note de la boutique sur 5 et nombre de notes. */
  rating?: number;
  ratings?: number;
  /** Avis écrits sur la boutique. */
  reviews: number;
  /** Expédition dans les délais (%). */
  onTime?: number;
  /** Délai moyen d'expédition annoncé par Alibaba (jours). */
  shipDays?: number;
  /** Taux de litiges (%). */
  disputes?: number;
  responseTime: string;
  /** Commandes Alibaba sur les 6 derniers mois et montant. */
  orders6m?: number;
  amount6m?: string;
  /** Certificats affichés sur la fiche (produit ou rapports d'essai). */
  certificates: string[];
  /** Remarque de l'atelier (logo sur les photos, copie…). */
  note?: string;
};

export type Verdict = "fiable" | "surveiller" | "risque";

export type VerdictResult = { verdict: Verdict; reasons: string[] };

/**
 * Règle simple et lisible :
 * - risque : historique trop maigre (moins de 10 avis et moins de 20 commandes), litiges ≥ 8 %, ponctualité < 80 %;
 * - à surveiller : litiges ≥ 4 %, note < 4,3, moins de 20 notes, ponctualité < 90 %, expédition moyenne > 30 jours;
 * - fiable sinon.
 */
export function verdictFor(s: SupplierStats): VerdictResult {
  const risk: string[] = [];
  const watch: string[] = [];
  const ratings = s.ratings ?? 0;
  if (ratings < 10 && s.reviews < 10 && (s.orders6m ?? 0) < 20) risk.push("très peu d’historique (avis et commandes)");
  if (s.disputes != null && s.disputes >= 8) risk.push(`litiges ${pct(s.disputes)}`);
  else if (s.disputes != null && s.disputes >= 4) watch.push(`litiges ${pct(s.disputes)}`);
  if (s.onTime != null && s.onTime < 80) risk.push(`ponctualité ${pct(s.onTime)}`);
  else if (s.onTime != null && s.onTime < 90) watch.push(`ponctualité ${pct(s.onTime)}`);
  if (s.rating != null && s.rating < 4.3) watch.push(`note ${s.rating.toFixed(1).replace(".", ",")}/5`);
  if (!risk.length && ratings < 20) watch.push(`seulement ${ratings} note${ratings > 1 ? "s" : ""}`);
  if (s.shipDays != null && s.shipDays > 30) watch.push(`expédition moyenne ${s.shipDays} j`);
  if (s.note) watch.push(s.note);
  if (risk.length) return { verdict: "risque", reasons: [...risk, ...watch] };
  if (watch.length) return { verdict: "surveiller", reasons: watch };
  return { verdict: "fiable", reasons: [] };
}

const pct = (value: number) => `${String(value).replace(".", ",")} %`;

export const suppliers = {
  tierMingpin: { name: "Foshan Tier Mingpin Furniture Co., Ltd.", shop: "diermingpin", years: 1, kind: "Fabricant", verified: false, assessed: false, goldPlus: false, reviews: 0, onTime: 0, responseTime: "≤ 3 h", certificates: [] },
  liuTai: { name: "Langfang Liu Tai Furniture Co., Ltd.", shop: "lfliutaifurniture", years: 13, kind: "Fabricant et négociant", verified: true, assessed: true, goldPlus: true, rating: 5, ratings: 3113, reviews: 3113, onTime: 100, shipDays: 46, disputes: 0.8, responseTime: "≤ 5 h", orders6m: 205, amount6m: "6 500 000 $+", certificates: ["CE", "RoHS", "EN 1725", "BS 5852 (feu)", "BS 7177 (feu)", "SVHC"] },
  songkang: { name: "Foshan Songkang Furniture Co., Ltd.", shop: "songkangjiaju", years: 1, kind: "Non précisé", verified: false, assessed: false, goldPlus: false, reviews: 0, onTime: 80, shipDays: 33, disputes: 0, responseTime: "≤ 1 h", orders6m: 16, amount6m: "10 000 $+", certificates: [] },
  shilieWei: { name: "Shilie Wei Furniture (Langfang) Co., Ltd.", shop: "siliwei", years: 2, kind: "Fabricant", verified: true, assessed: false, goldPlus: false, rating: 5, ratings: 1, reviews: 1, onTime: 100, responseTime: "≤ 2 h", orders6m: 2, amount6m: "100 $+", certificates: [] },
  henanWeiyuan: { name: "Henan Weiyuan Greentech Eco Co., Ltd.", shop: "hnwylk", years: 2, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4.2, ratings: 53, reviews: 166, onTime: 100, shipDays: 15, disputes: 8.1, responseTime: "≤ 1 h", orders6m: 147, amount6m: "50 000 $+", certificates: [], note: "logo « Wayon » sur des photos" },
  xingtaiTaixin: { name: "Xingtai Taixin Technology Co., Ltd.", shop: "xingtaitaixin", years: 1, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4.6, ratings: 8, reviews: 9, onTime: 87, shipDays: 10, disputes: 9, responseTime: "≤ 2 h", orders6m: 85, amount6m: "20 000 $+", certificates: [] },
  hezeXindesheng: { name: "Heze Xindesheng Wood Industry Co., Ltd.", shop: "xdswood", years: 2, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: false, rating: 4.1, ratings: 56, reviews: 62, onTime: 89.7, shipDays: 3, disputes: 4.7, responseTime: "≤ 2 h", orders6m: 126, amount6m: "20 000 $+", certificates: [] },
  sensairunsi: { name: "Hebei Sensairunsi Import & Export Trading Co., Ltd.", shop: "hbxingjuhong", years: 4, kind: "Négociant", verified: true, assessed: false, goldPlus: true, rating: 4.5, ratings: 233, reviews: 445, onTime: 100, shipDays: 9, disputes: 0.7, responseTime: "≤ 2 h", orders6m: 534, amount6m: "580 000 $+", certificates: ["GPSR"] },
  ailefan: { name: "Foshan Ailefan Home Furnishing Co., Ltd.", shop: "fsaifan", years: 1, kind: "Fabricant", verified: false, assessed: false, goldPlus: false, reviews: 0, onTime: 100, shipDays: 22, disputes: 0, responseTime: "≤ 1 h", orders6m: 5, amount6m: "6 000 $+", certificates: [] },
  blackHole: { name: "Foshan Black Hole Space Furniture Co., Ltd.", shop: "fsheidong", years: 1, kind: "Fabricant et négociant", verified: false, assessed: false, goldPlus: false, rating: 5, ratings: 2, reviews: 2, onTime: 100, responseTime: "≤ 1 h", orders6m: 3, amount6m: "2 000 $+", certificates: [] },
  tongshen: { name: "Foshan Tongshen Furniture Manufacturing Co., Ltd.", shop: "tosenfurnishing", years: 1, kind: "Fabricant", verified: false, assessed: false, goldPlus: false, rating: 5, ratings: 1, reviews: 12, onTime: 85.7, shipDays: 34, disputes: 3.7, responseTime: "≤ 1 h", orders6m: 38, amount6m: "60 000 $+", certificates: [], note: "logo « TOSEN » sur des photos" },
  shungong: { name: "Jiangxi Shungong Jiejiang Furniture Co., Ltd.", shop: "jxsgjj", years: 3, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: false, rating: 4.2, ratings: 306, reviews: 592, onTime: 100, shipDays: 4, disputes: 1.9, responseTime: "≤ 3 h", orders6m: 315, amount6m: "80 000 $+", certificates: [] },
  yanminqiao: { name: "Chongqing Yanminqiao Technology Co., Ltd.", shop: "ymqkj", years: 2, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4.9, ratings: 4, reviews: 5, onTime: 93.8, shipDays: 20, disputes: 4.3, responseTime: "≤ 4 h", orders6m: 34, amount6m: "20 000 $+", certificates: [] },
  huiYouna: { name: "Foshan Hui Youna Furniture Co., Ltd.", shop: "huiyouna", years: 3, kind: "Fabricant et négociant", verified: false, assessed: false, goldPlus: false, rating: 4.8, ratings: 28, reviews: 33, onTime: 80, shipDays: 25, disputes: 0, responseTime: "≤ 2 h", orders6m: 15, amount6m: "20 000 $+", certificates: [] },
  yaodong: { name: "Ganzhou Yaodong Technology Co., Ltd.", shop: "gzydkj", years: 3, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4, ratings: 32, reviews: 41, onTime: 100, shipDays: 12, disputes: 4.3, responseTime: "≤ 1 h", orders6m: 64, amount6m: "40 000 $+", certificates: [] },
  lightBoat: { name: "Yiwu Light Boat Import And Export Firm", shop: "cn1569690046uccg", years: 2, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4.8, ratings: 12, reviews: 15, onTime: 100, shipDays: 10, disputes: 2.3, responseTime: "≤ 3 h", orders6m: 118, amount6m: "30 000 $+", certificates: [] },
  mufang: { name: "Foshan Mufang Home Furnishing Co., Ltd.", shop: "mufang", years: 2, kind: "Fabricant et négociant", verified: false, assessed: false, goldPlus: false, rating: 4.6, ratings: 11, reviews: 42, onTime: 50, shipDays: 23, disputes: 0, responseTime: "≤ 4 h", orders6m: 7, amount6m: "10 000 $+", certificates: [] },
  granto: { name: "Foshan Granto Furniture Co., Ltd.", shop: "fsgranto", years: 6, kind: "Négociant", verified: true, assessed: false, goldPlus: true, rating: 4, ratings: 97, reviews: 102, onTime: 94.4, shipDays: 19, disputes: 0, responseTime: "≤ 1 h", orders6m: 27, amount6m: "40 000 $+", certificates: ["CE"] },
  oeHome: { name: "Dongguan Oe Home Furniture Co., Ltd.", shop: "oehome", years: 15, kind: "Fabricant et négociant", verified: true, assessed: true, goldPlus: true, rating: 4.9, ratings: 139, reviews: 174, onTime: 85.7, shipDays: 12, disputes: 8.7, responseTime: "≤ 2 h", orders6m: 62, amount6m: "210 000 $+", certificates: ["LVD", "IEC 62321"] },
  forever: { name: "Jiangsu Forever Furniture Co., Ltd.", shop: "forever-furniture", years: 6, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: false, rating: 4.9, ratings: 76, reviews: 77, onTime: 100, shipDays: 4, disputes: 6.5, responseTime: "≤ 4 h", orders6m: 29, amount6m: "7 000 $+", certificates: [], note: "logo sur certaines photos" },
  yicun: { name: "YICUN Import and Export Trading Co., Limited", shop: "yicungroup", years: 1, kind: "Négociant", verified: true, assessed: false, goldPlus: false, rating: 4.6, ratings: 2, reviews: 2, onTime: 87, shipDays: 10, disputes: 2, responseTime: "≤ 2 h", orders6m: 36, amount6m: "20 000 $+", certificates: [] },
  shinyto: { name: "Foshan Shinyto Sleep Technology Co., Ltd.", shop: "xiyuetu2014", years: 2, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: true, rating: 4.9, ratings: 16, reviews: 23, onTime: 100, shipDays: 7, disputes: 2.6, responseTime: "≤ 2 h", orders6m: 73, amount6m: "40 000 $+", certificates: ["CE"] },
  angkelei: { name: "Foshan Angkelei Furniture Co., Ltd.", shop: "angkelei", years: 9, kind: "Négociant", verified: true, assessed: true, goldPlus: true, rating: 4, ratings: 38, reviews: 43, onTime: 100, shipDays: 38, disputes: 12.5, responseTime: "≤ 3 h", orders6m: 18, amount6m: "50 000 $+", certificates: [] },
  xinyuemei: { name: "Qingdao Xinyuemei Trading Co., Ltd.", shop: "qdxinyuemei", years: 3, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: true, rating: 4.9, ratings: 24, reviews: 32, onTime: 93.3, shipDays: 14, disputes: 4.7, responseTime: "≤ 2 h", orders6m: 47, amount6m: "30 000 $+", certificates: ["CE", "REACH", "RoHS"] },
  yuelicheng: { name: "Foshan Yuelicheng Furniture Co., Ltd.", shop: "ansonmattress", years: 2, kind: "Fabricant et négociant", verified: true, assessed: false, goldPlus: true, rating: 4.8, ratings: 124, reviews: 130, onTime: 95.9, shipDays: 10, disputes: 1.1, responseTime: "≤ 3 h", orders6m: 187, amount6m: "50 000 $+", certificates: ["CE"] },
  // Fournisseurs de secours (pièces proches de celles en ligne)
  mengzhiyuan: { name: "Foshan Mengzhiyuan Furniture Co., Ltd.", shop: "1smallgoal", years: 2, kind: "Fabricant et négociant", verified: false, assessed: false, goldPlus: false, rating: 4.8, ratings: 97, reviews: 100, onTime: 97, shipDays: 7, disputes: 1.6, responseTime: "≤ 1 h", orders6m: 493, amount6m: "250 000 $+", certificates: [] },
  kunya: { name: "Guanxian Kunya Import And Export Trade Co., Ltd.", shop: "sdkygroup", years: 1, kind: "Négociant", verified: true, assessed: false, goldPlus: true, rating: 5, ratings: 1, reviews: 28, onTime: 100, shipDays: 10, disputes: 5.3, responseTime: "≤ 2 h", orders6m: 17, amount6m: "300 000 $+", certificates: [] },
  lanwei: { name: "Kaifeng Lanwei Smart Home Co., Ltd.", shop: "lanweismarthome", years: 6, kind: "Fabricant et négociant", verified: true, assessed: true, goldPlus: false, rating: 5, ratings: 26, reviews: 33, onTime: 100, responseTime: "≤ 1 h", orders6m: 6, amount6m: "10 000 $+", certificates: [] },
  fomecion: { name: "Fomecion Group Limited", years: 2, kind: "Négociant", verified: false, assessed: false, goldPlus: false, rating: 4.4, ratings: 15, reviews: 19, onTime: 78.2, shipDays: 14, disputes: 5.3, responseTime: "≤ 10 h", orders6m: 113, amount6m: "360 000 $+", certificates: [] },
} satisfies Record<string, SupplierStats>;

export type SupplierKey = keyof typeof suppliers;

export type Backup = {
  supplier: SupplierKey;
  productId: string;
  title: string;
  /** Prix d'achat en € (haut de fourchette $ × 0,86, comme pour les propositions). */
  purchase: number;
  note?: string;
};

export type LiveAudit = {
  /** Id de la pièce sur le site. */
  productId: string;
  name: string;
  supplier: SupplierKey;
  alibabaId: string;
  purchase: number;
  backups: Backup[];
  /** Quand aucun secours n'est sûr. */
  noBackup?: string;
};

/** Les 11 pièces en ligne au 19/12/2026. */
export const liveAudit: LiveAudit[] = [
  {
    productId: "prd_0b0774f8",
    name: "Canapé en U Côtelé modulable",
    supplier: "tierMingpin",
    alibabaId: "1602012425257",
    purchase: 306.16,
    backups: [
      { supplier: "kunya", productId: "1602045109188", title: "Canapé en U côtelé modulable 400 × 180 cm", purchase: 330.24, note: "même forme ; une seule note, litiges 5,3 %" },
      { supplier: "mengzhiyuan", productId: "1601796418389", title: "Canapé d’angle modulable tissu compressé", purchase: 215.69, note: "pas en côtelé, mais le fournisseur le plus sûr des canapés compressés" },
    ],
  },
  {
    productId: "prd_7750e081",
    name: "Matelas mémoire de forme et latex",
    supplier: "liuTai",
    alibabaId: "1600206278252",
    purchase: 51.51,
    backups: [{ supplier: "yuelicheng", productId: "1601583664729", title: "Matelas hybride latex et mémoire de forme 180 × 200", purchase: 67.94 }],
  },
  {
    productId: "prd_616a95f8",
    name: "Matelas hybride compressé",
    supplier: "songkang",
    alibabaId: "1601849244960",
    purchase: 89.55,
    backups: [
      { supplier: "yuelicheng", productId: "1601530112153", title: "Matelas hybride ressorts ensachés 35 cm, compressé", purchase: 67.94 },
      { supplier: "shinyto", productId: "1601573768603", title: "Matelas ressorts ensachés compressé en boîte", purchase: 73.45 },
    ],
  },
  {
    productId: "prd_8187be89",
    name: "Matelas hybride une place",
    supplier: "shilieWei",
    alibabaId: "1601984632448",
    purchase: 59.74,
    backups: [
      { supplier: "shinyto", productId: "1601852868817", title: "Matelas hybride ressorts ensachés (existe en 90 × 191)", purchase: 46.44, note: "vérifier que 90 × 200 existe" },
      { supplier: "fomecion", productId: "1601785774237", title: "Matelas une place 90 × 200 ressorts et mousse", purchase: 20.63 },
    ],
  },
  {
    productId: "prd_df8fe879",
    name: "Matelas mémoire de forme roulé",
    supplier: "henanWeiyuan",
    alibabaId: "1601724907148",
    purchase: 74.99,
    backups: [
      { supplier: "shinyto", productId: "1601895492878", title: "Matelas mousse orthopédique roulé", purchase: 62.2 },
      { supplier: "sensairunsi", productId: "1601951508622", title: "Matelas mémoire de forme en boîte 160 × 200", purchase: 38.7 },
    ],
  },
  {
    productId: "prd_ddb256c9",
    name: "Canapé courbe semi-circulaire",
    supplier: "xingtaiTaixin",
    alibabaId: "1601781813929",
    purchase: 169.51,
    backups: [{ supplier: "sensairunsi", productId: "1600857441216", title: "Canapé courbe bouclé blanc", purchase: 257.14, note: "plus cher : refaire le contrôle des 20 %" }],
  },
  {
    productId: "prd_8cad0379",
    name: "Canapé d'angle lin avec pouf",
    supplier: "hezeXindesheng",
    alibabaId: "1602011239502",
    purchase: 201.24,
    backups: [{ supplier: "mengzhiyuan", productId: "1601410232262", title: "Canapé d’angle en L tissu, mousse 45D", purchase: 191.56 }],
  },
  {
    productId: "prd_06dddc3d",
    name: "Canapé Modulable crème",
    supplier: "sensairunsi",
    alibabaId: "1601393005573",
    purchase: 343.14,
    backups: [
      { supplier: "lanwei", productId: "1601522617128", title: "Canapé modulable carré velours capitonné", purchase: 249.4 },
      { supplier: "granto", productId: "1601553410487", title: "Canapé capitonné nuage crème modulable", purchase: 291.54 },
    ],
  },
  {
    productId: "prd_bd59df17",
    name: "Canapé Velours modulable",
    supplier: "ailefan",
    alibabaId: "1601786902328",
    purchase: 229.62,
    backups: [{ supplier: "shungong", productId: "1601758579121", title: "Canapé d’angle velours trois places", purchase: 237.17 }],
  },
  {
    productId: "prd_92d8ade5",
    name: "Méridienne Chenille",
    supplier: "blackHole",
    alibabaId: "1601946695584",
    purchase: 343.14,
    backups: [{ supplier: "mengzhiyuan", productId: "1601796418389", title: "Canapé modulable en L tissu, compressé", purchase: 215.69 }],
  },
  {
    productId: "canape-cannage-chene",
    name: "Canapé Cannage",
    supplier: "tongshen",
    alibabaId: "1602037575103",
    purchase: 473.2,
    backups: [],
    noBackup:
      "Aucun canapé cannage en achat direct n’a été trouvé chez un autre fournisseur (4 résultats pour « cane sofa »). Rappel : ce modèle reprend le Fisher Cane Back Sofa d’Arhaus.",
  },
];

/** Les 14 fournisseurs de la liste « fournisseurs-concept » (Propositions). */
export const conceptAudit: { supplier: SupplierKey; alibabaId: string }[] = [
  { supplier: "shungong", alibabaId: "1601760397458" },
  { supplier: "yanminqiao", alibabaId: "1601703279386" },
  { supplier: "huiYouna", alibabaId: "1601966838732" },
  { supplier: "yaodong", alibabaId: "1601662559390" },
  { supplier: "lightBoat", alibabaId: "1601593839280" },
  { supplier: "mufang", alibabaId: "1601573496348" },
  { supplier: "granto", alibabaId: "1601553410487" },
  { supplier: "oeHome", alibabaId: "1601941070997" },
  { supplier: "forever", alibabaId: "1600226105947" },
  { supplier: "yicun", alibabaId: "1601924275796" },
  { supplier: "shinyto", alibabaId: "1601895492878" },
  { supplier: "angkelei", alibabaId: "1601059258429" },
  { supplier: "xinyuemei", alibabaId: "1601808188468" },
  { supplier: "yuelicheng", alibabaId: "1601527910727" },
];

/** Fiches écartées comme secours pendant le relevé, avec la raison. */
export const rejectedBackups: { name: string; reason: string }[] = [
  { name: "Shenzhen Ida Furniture (canapé d’angle tissu)", reason: "taux de litiges 60 %" },
  { name: "Ganzhou Yog Furniture (canapés côtelé et chenille)", reason: "litiges 10,9 %, 1 an, 4 notes" },
  { name: "Kaifeng Futian Furniture (matelas hybrides)", reason: "note 3,7/5" },
  { name: "Foshan Lelaikang Latex (matelas latex)", reason: "note 3,8/5" },
  { name: "Yunxi Xiang’an, Foshan Coolmeiyou, Henan Dinglong (canapés côtelés et velours)", reason: "aucun ou un seul avis" },
];
