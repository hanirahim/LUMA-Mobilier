# App LUMA : ce qu'il reste à brancher

Le code est prêt. Les fonctions ci-dessous attendent seulement un compte ou une clé.
Tant qu'une clé manque, l'app cache le bouton concerné : rien ne casse.

| Fonction | État | Ce qu'il faut |
| --- | --- | --- |
| Recherche et filtres | Prêt | Rien |
| Favoris et alertes (baisse de prix, retour en stock) | Prêt | Rien |
| Suivi de commande dans l'app | Prêt | Rien (l'atelier change le statut et le numéro de suivi dans /admin/commandes) |
| Avis clients | Prêt | Rien (l'atelier publie les avis dans /admin/avis) |
| Photos dans les avis | Prêt | Stockage Vercel Blob « luma-avis-photos » créé le 16/12/2026 |
| Paiement en ligne | En attente | Un compte Stripe |
| Notifications de commande (push) | En attente | Un compte Expo (gratuit) et une app compilée |
| Voir la pièce chez soi (réalité augmentée) | En attente | Un modèle 3D par pièce |
| App Store et Google Play | En attente | Comptes Apple Developer et Google Play |

## 1. Photos dans les avis (Vercel Blob)

Fait le 16/12/2026 : le stockage « luma-avis-photos » (public, Paris) est relié au projet « web »,
et `BLOB_READ_WRITE_TOKEN` est en place. Pour le refaire sur un autre projet :

1. Vercel, projet « web », onglet **Storage**, **Create Database**, choisir **Blob**, accès public, région Paris (cdg1).
2. Le connecter au projet pour Production et Preview. Vercel ajoute la variable `BLOB_READ_WRITE_TOKEN`.
3. Redéployer. Le bouton « Prendre une photo » apparaît dans le formulaire d'avis de l'app.

## 2. Paiement en ligne (Stripe)

1. Créer le compte sur stripe.com et activer les moyens de paiement voulus :
   carte, Apple Pay / Google Pay, et le paiement en 3 ou 4 fois (Klarna, ou Alma).
   L'app utilise Stripe Checkout : tous les moyens activés dans le tableau de bord sont proposés.
2. Dans Vercel, ajouter `STRIPE_SECRET_KEY` (clé secrète `sk_live_…`, ou `sk_test_…` pour essayer).
3. Dans Stripe, **Développeurs > Webhooks**, ajouter le point de terminaison
   `https://<adresse du site>/api/stripe/webhook` avec les événements
   `checkout.session.completed`, `checkout.session.async_payment_succeeded` et `checkout.session.async_payment_failed`.
   Copier le secret de signature (`whsec_…`) dans Vercel sous `STRIPE_WEBHOOK_SECRET`.
4. Redéployer. Après une commande, l'app propose « Payer maintenant ». La commande passe à « Payée en ligne » dans l'atelier.

## 3. Notifications push (Expo)

Le site envoie déjà une notification quand l'atelier passe une commande à « En préparation »,
« Expédiée », « En livraison », « Livrée » ou « Annulée ». Il faut que le téléphone ait un jeton :

1. Créer un compte sur expo.dev.
2. Dans `mobile/`, lancer `npx eas-cli@latest init`. Cela ajoute `extra.eas.projectId` dans `app.json`.
3. iPhone : les clés APNs sont créées par `eas build` avec le compte Apple Developer.
   Android : créer un projet Firebase (le même que le site convient), y ajouter l'app Android `fr.luma.mobilier`,
   puis envoyer la clé du compte de service FCM V1 avec `npx eas-cli@latest credentials`.
4. Les notifications ne marchent pas dans Expo Go sur Android : il faut une build (`eas build --profile development` ou `preview`).

Les alertes de favoris (baisse de prix, retour en stock) sont des notifications locales : elles marchent sans tout cela,
dès que la personne les autorise.

## 4. Voir la pièce chez soi (réalité augmentée)

L'app ouvre Google Scene Viewer (Android) ou AR Quick Look (iPhone), sans bibliothèque en plus.
Il faut pour chaque pièce un modèle 3D : un fichier `.glb` (Android) et un fichier `.usdz` (iPhone), hébergés en https.
Les fournisseurs Alibaba en fournissent parfois sur demande ; sinon un studio 3D ou une app de scan (Polycam, Luma AI…).
On les enregistre sur la pièce, dans le champ `model3d` (`{ "glb": "https://…", "usdz": "https://…" }`).
Le bouton « Voir chez moi » n'apparaît que sur les pièces qui ont leur modèle.

## 5. Publication sur l'App Store et Google Play

Prérequis : compte Apple Developer (99 $ par an) et compte Google Play Console (25 $ une fois),
plus une page de politique de confidentialité (le site a déjà /confidentialite).

1. `npx eas-cli@latest login`, puis `npx eas-cli@latest init` (si pas déjà fait au point 3).
2. Build : `npx eas-cli@latest build --platform all --profile production`.
   L'identifiant de l'app est `fr.luma.mobilier` sur les deux stores (dans `app.json`).
3. Envoi : `npx eas-cli@latest submit --platform ios` puis `--platform android`.
   Google demande un premier envoi manuel du fichier .aab dans la Play Console.
4. Dans chaque store : captures d'écran (le dossier `captures-app/` du projet peut servir de base), description,
   catégorie « Shopping », questionnaire sur les données (e-mail, nom, adresse, photos des avis), classification d'âge.
5. Délais habituels : Apple 1 à 3 jours de relecture, Google quelques heures à quelques jours
   (les nouveaux comptes Google personnels doivent d'abord faire un test fermé avec des testeurs pendant 14 jours).
