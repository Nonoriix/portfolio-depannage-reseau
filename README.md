# Noura B. — Carnet de dépannage réseau

Portfolio de dépannage sur une maquette **Cisco Packet Tracer** : un réseau livré en panne, dix corrections documentées, de la couche physique jusqu'à la sortie Internet.

**Formation :** Administratrice Système et Réseaux · **Périmètre :** 2 routeurs, 2 switches, 5 VLAN, une sortie FAI.

![Topologie avec pannes](src/assets/topologie-pannes.png)
![Topologie après réparation](src/assets/topologie-corrigee.png)

## Ce que fait le site

- **Topologie interactive** : bascule avant / après, nœuds cliquables, liens marqués en panne ou rétablis.
- **Captures originales** de la maquette Packet Tracer, avec sélecteur « avec pannes » / « pannes résolues ».
- **Dix fiches de réparation** : symptôme, diagnostic, correction, résultat, commandes de contrôle, extrait avant/après, validation.
- **Filtres par catégorie** (câblage, commutation, routage & services) et **URL partageable** pour chaque correction.
- **Export du rapport** en Markdown, en un clic.
- Mise en page adaptée aux mobiles et aux écrans larges.

## Méthode

Le dépannage suit le modèle OSI de bas en haut :

| Étape | Couche | Ce qui a été traité |
| --- | --- | --- |
| I | 1 — physique | câblage repris sur le plan |
| II | 2 — liaison | VLAN, ports d'accès, trunk 802.1Q |
| III | 3 — réseau | encapsulations, passerelles, route par défaut |
| IV | 4+ — transport et au-delà | DHCP, DNS, NAT, sortie FAI |

## Les dix corrections

| № | Équipement | Correction | Réglages |
| --- | --- | --- | --- |
| 01 | SW2 | Reprendre le câblage physique | reprise physique |
| 02 | SW1 | Réaffecter les ports aux bons VLAN | 18 |
| 03 | SW1 | Fixer les ports utilisateurs en mode access | 22 |
| 04 | SW1 | Autoriser les VLAN sur le trunk | 1 |
| 05 | RT1 | Corriger les identifiants 802.1Q | 4 |
| 06 | RT1 | Centraliser les relais DHCP | 4 |
| 07 | RT1 | Réactiver les passerelles désactivées | 3 |
| 08 | RT1 | Replacer les interfaces NAT inside | 2 |
| 09 | RT1 | Ajouter la route vers le FAI | 1 |
| 10 | FAI | Corriger le masque du lien WAN | 1 |

**Total : 56 réglages de configuration ajustés**, plus la reprise du câblage.

## Stack

TanStack Start (React 19, TypeScript), Tailwind CSS v4, Vitest. Bun comme gestionnaire de paquets.

## Démarrer

```sh
bun install
bun run dev      # http://localhost:8080
```

```sh
bun run test     # parcours et données du portfolio
bun run lint
bun run build
```

## Structure du dépôt

```text
.
├── rapport-depannage-noura-b.md   rapport complet, exporté depuis le site
├── configs/                       running-config avant/après, secrets masqués
├── public/                        favicon, robots.txt
├── src/
│   ├── assets/                    captures Packet Tracer
│   ├── components/portfolio/      topologie SVG, schémas, en-tête, bloc de code
│   ├── data/incidents.ts          les dix corrections, une entrée par fiche
│   ├── lib/report.ts              génération du rapport Markdown
│   ├── routes/                    / et /reparations/$slug
│   └── test/                      tests des données et du routage
└── .github/workflows/ci.yml       lint, tests et build à chaque push
```

## Rapport et configurations

- `rapport-depannage-noura-b.md` reprend les dix fiches ; il est produit par `src/lib/report.ts`, le même code que le bouton « Télécharger le rapport » du site.
- `configs/` contient les huit exports `show running-config` (avant / après, par équipement). Les `enable secret`, `username … secret` et `password` y sont remplacés par `<hidden>` : les empreintes de mots de passe n'ont rien à faire dans un dépôt public.
- **Point de revue assumé** : le routeur FAI est en `94.100.0.2/30` alors que RT1 conserve `94.100.0.1/24`. La connectivité fonctionne, mais les deux extrémités devraient être harmonisées.

## Publier

### GitHub Pages (site interactif)

Le dépôt GitHub stocke le code ; GitHub Pages doit publier le site généré, **pas le README**.

1. Déposer tous les fichiers du dossier corrigé dans le dépôt, y compris `.github/workflows/pages.yml`, puis envoyer les changements avec GitHub Desktop.
2. Dans le dépôt GitHub : **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Dans **Actions**, ouvrir **Publier le portfolio sur GitHub Pages** et vérifier que la publication est verte ; si nécessaire, cliquer **Run workflow**.
4. Ouvrir `https://nonoriix.github.io/portfolio-depannage-reseau/`.

Le workflow génère l’accueil et les dix fiches en HTML, avec les captures locales et les interactions React. Chaque fiche s’ouvre aussi directement ou après actualisation, sans serveur. Le nom du dépôt est pris automatiquement en compte pour les liens et les images.

```sh
bun run build:pages  # fichiers publiables dans dist/client
```

Ne pas choisir « Deploy from a branch » : cela publierait les fichiers source et pourrait afficher seulement le README.

### Envoyer le code du dépôt

```sh
git init
git add .
git commit -m "Portfolio de dépannage réseau Cisco Packet Tracer"
git remote add origin https://github.com/<compte>/<depot>.git
git push -u origin main
```

Le build cible un environnement edge via Nitro. Pour un hébergement classique, choisir l'adaptateur correspondant avant le déploiement.
