# CLAUDE.md · Site OS STUDIO©

Fiche de référence pour toute personne (ou session Claude) qui modifie ce dépôt.
À lire avant chaque changement. Si une règle ici contredit une demande récente de Charley, c'est la demande de Charley qui gagne : mettre ce fichier à jour dans la même PR.

## 1. Le projet en bref

- Site de **OS STUDIO©** (écrit ainsi, avec ©, et `OS&nbsp;STUDIO©` en HTML pour qu'il ne soit jamais coupé en fin de ligne).
- Activité : tech packs, barèmes de mesures et nomenclatures pour que de **jeunes créateurs** lancent une petite série chez un fournisseur. Ton : industrialisation et normalisation du vêtement, niveau luxe.
- Parcours client : demande de devis gratuite (réponse 48 h) → acceptation du devis → paiement en ligne → espace client. Pas de paiement direct sans devis.
- C'est un **site de test** : tout ce qui envoie, paie, connecte ou stocke est une **démo** (rien ne part, aucune donnée réelle). Les vrais services (Supabase, paiement, e-mails, prise de rendez-vous, statistiques) ne sont pas encore créés.
- En ligne : https://jjarley.github.io/site-techpack/ (GitHub Pages, branche `main`, racine).

## 2. Structure du dépôt

Site statique : pas de framework, pas de `npm`, pas d'étape de build. Chaque page est un fichier HTML complet (styles en ligne).

| Fichiers | Rôle |
|---|---|
| `index.html`, `offres.html`, `process.html`, `a-propos.html`, `commande.html`, `contact.html` | Pages publiques |
| `connexion.html`, `espace-client.html`, `compte.html`, `rendez-vous.html`, `paiement.html` | Parcours client (démo ; `paiement.html` s'ouvre seulement avec `?devis=…`) |
| `cgv.html`, `confidentialite.html`, `mentions-legales.html` | Modèles juridiques, champs `[entre crochets]` à compléter et à faire relire par un juriste |
| `devis.html`, `tous-les-devis.html`, `clients.html`, `messagerie.html`, `stats.html` | **Espace atelier, chiffré** (voir §4). Ne jamais les éditer à la main |
| `xp.css`, `xp.js` | Styles et comportements communs, en sections numérotées. Ajouter une fonction = ajouter une section à la fin, avec un commentaire titre |
| `site.js` | Formulaires (demande de devis : tailles, estimation du prix, champs obligatoires) |
| `docs/` | Exemples de livrables (robe FSS9-WDR001) affichés en iframe |
| `images/` | **Uniquement les photos de Charley** (voir §5) |
| `video/` | Vidéo du process (1080 et 720), sans lecture automatique |
| `robots.txt`, `sitemap.xml`, `.nojekyll` | Site de test : `Disallow: /` et `noindex` restent tant que Charley n'a pas dit de lancer le vrai site |

## 3. Comment modifier une page

- **Les fichiers HTML de ce dépôt font foi.** Les PR 4 à 9 ont été faites directement dans `index.html`, `xp.css` et `xp.js`.
- Ne **pas** relancer `convert.py` (dans `/mnt/project-files/site-src/`) : ses sources de maquette sont incomplètes et il écraserait les changements faits depuis. Les autres scripts de ce dossier (`apropos.py`, `connexion.py`, `compte.py`, `legal.py`, `add_video.py`, `titres.py`…) ont déjà été appliqués : ne pas les relancer sur les pages actuelles (`titres.py` réduirait encore les titres).
- Un changement commun à plusieurs pages (menu, pied de page, cookies, assistant) doit être fait sur **toutes** les pages concernées, y compris les pages juridiques et client.
- Voir le site en local : `python3 -m http.server 8000` à la racine, puis ouvrir http://localhost:8000.

## 4. Espace atelier (pages chiffrées)

- Les 5 pages atelier sont chiffrées (AES-256-GCM, clé PBKDF2) et demandent un mot de passe. Le fichier du dépôt ne contient que la version chiffrée.
- Sources en clair : `/mnt/project-files/site-src/atelier/` (avec `.salt`). On modifie là, puis on re-chiffre :
  `python3 -I /mnt/project-files/site-src/protect.py /mnt/project-files/site-src/atelier /chemin/vers/site-techpack <fichier_mot_de_passe>`
- **Le mot de passe n'est écrit nulle part** (ni ici, ni dans le dépôt, ni dans les notes). Il faut le demander à Charley, ou en générer un nouveau avec son accord et re-chiffrer toutes les pages. Supprimer le fichier temporaire du mot de passe après usage.
- Pages atelier : `noindex`, hors menu public, données **fictives** uniquement. Ne jamais y mettre de vraies données clients tant qu'il n'y a pas de vraie connexion sécurisée.

## 5. Style

- Polices : **Unbounded** (titres, capitales larges) et **Manrope** (texte, petites capitales espacées), via Google Fonts.
- Couleurs principales : encre `#1B1410`, crème `#F2EEE7`, brun `#7A5230`, taupe `#6B5D50`, sable `#CFC3B4` / `#E6DED2`. **Pas de jaune.**
- Sobriété : « la qualité plutôt que la quantité ». Textes courts, détails secondaires repliables, le client ne doit pas être noyé d'informations. Titres déjà réduits de 25 % : ne pas les regrossir.
- Animations sobres seulement (`xp.css` / `xp.js`, section « Animations sobres ») ; tout est coupé avec « réduire les animations » et rien n'est masqué sans JavaScript.
- Images : **uniquement les photos fournies par Charley** (dans `images/`). Aucune image de banque d'images, générée par IA ou ajoutée sans son accord, ni personne générée par IA.
- Vidéo : jamais de lecture automatique (elle a une musique), `preload="none"`.

## 6. Contenus et chiffres

Prix **confirmés par Charley** (HT) :

| Élément | Prix |
|---|---|
| Essentiel | 300 € |
| Standard | 690 € |
| Atelier | 1 190 € |
| Modèle supplémentaire | 60 % du prix de l'offre |
| Taille gradée en plus | 40 € |
| Corrections supplémentaires | 90 € |
| Express | + 30 % |

- Un prix, un délai, un chiffre ou une coordonnée **non confirmé** s'écrit **entre crochets** (ex. `[X] ans`, `[@compte]`) et se signale dans la PR. Ne jamais inventer un prix, un identifiant Instagram, une adresse, un SIRET ou un chiffre d'activité.
- Hypothèses encore **non confirmées** à garder comme telles : acompte 50 %, TVA 20 %.
- Les prix sont écrits en dur dans `site.js` (calcul de l'estimation), `xp.js` et dans la plupart des pages HTML : un changement de prix se fait partout (chercher `300`, `690`, `1190` et `1 190`).
- Toute nouvelle page ou option qui affiche un prix doit reprendre ce tableau ; si Charley change un prix, mettre à jour le tableau ici dans la même PR.

## 7. Langues (FR / EN)

- Aujourd'hui le site est **en français uniquement** (`lang="fr"`). Le bouton « EN » du menu est un lien `#en` qui ne fait rien encore ; la vidéo n'existe qu'en français.
- Le site doit devenir bilingue français + anglais. Tant que la méthode n'est pas décidée avec Charley, écrire les nouveaux textes en français et ne pas publier de traduction anglaise sans son accord.
- Sur les pages juridiques, la version française prévaut.

## 8. À ne jamais faire

- Écrire, committer ou laisser traîner le mot de passe atelier (ni dans le code, ni dans un commit, ni dans une PR).
- Inventer un prix, un identifiant Instagram, une coordonnée ou un chiffre.
- Ajouter une image qui ne vient pas de Charley.
- Mettre de vraies données clients dans les pages atelier ou de démo.
- Retirer `noindex` ou `Disallow` sans demande explicite.
- Publier ou modifier les CGV / politique de confidentialité comme si elles étaient définitives : ce sont des modèles à faire relire.
- Brancher un vrai service payant ou un compte externe (Stripe, Supabase, Cal.com, Umami…) sans que Charley ait créé le compte et donné son accord.

## 9. Vérifier avant d'ouvrir une PR

- Ouvrir les pages modifiées en local à **1440 px** (ordinateur) et **390 px** (téléphone) : pas de débordement, pas d'élément resté invisible, aucune erreur dans la console.
- Vérifier les liens du menu et du pied de page sur toutes les pages touchées.
- Relire les textes : orthographe, `OS&nbsp;STUDIO©`, prix conformes au §6.

## 10. PR et mise en ligne

- Une branche par sujet, nom court en minuscules avec tirets (ex. `offres-sobre`, `connexion`). Jamais de commit direct sur `main`.
- Titre et description de PR **en français** : ce qui change, pourquoi, ce qui a été vérifié (tailles d'écran), et les points `[entre crochets]` à confirmer.
- Mise en ligne : GitHub Pages publie `main` automatiquement (1 à 2 minutes après la fusion).
- Fusion : Charley autorise la fusion automatique des PR de ce dépôt, **sauf** quand elle dit vouloir relire d'abord (comme pour ce fichier). En cas de doute, ne pas fusionner et lui demander.
- Après fusion, vérifier la page en ligne.
