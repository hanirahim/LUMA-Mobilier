/**
 * The shop is in test: no order can be placed or paid, on the site or in the app.
 * To open orders, set NEXT_PUBLIC_LUMA_ORDERS_OPEN=1 on Vercel and redeploy.
 */
export const ORDERS_OPEN = process.env.NEXT_PUBLIC_LUMA_ORDERS_OPEN === "1";

export const ORDERS_CLOSED_MESSAGE =
  "Le site est en test : les commandes et les paiements sont fermés pour le moment. Aucun paiement n'est demandé.";
