# Corriger la publication du portfolio

Le site a été testé comme un site statique : accueil, dix fiches ouvertes directement puis actualisées, topologie avant/après, captures Cisco, filtres, copie de commandes et rapport téléchargé. Les affichages ordinateur et téléphone ont été vérifiés.

## 1. Remplacer les fichiers

Extraire cette archive. Copier **le contenu** de `portfolio-depannage-reseau-v2` dans le dossier de votre dépôt existant, en acceptant le remplacement des fichiers. Ne pas déposer le dossier complet dans un sous-dossier du dépôt.

Inclure le dossier `.github` : il contient la publication automatique. Ne pas supprimer le dossier `.git` de votre dépôt existant.

Dans GitHub Desktop : écrire « Corriger la publication GitHub Pages », cliquer **Commit to main**, puis **Push origin** (ou le nom de votre branche).

## 2. Choisir le bon mode de publication

Sur GitHub, ouvrir votre dépôt `portfolio-depannage-reseau` :

**Settings → Pages → Build and deployment → Source → GitHub Actions**.

Ne pas garder **Deploy from a branch** : ce mode publie les fichiers source et affiche le README au lieu du portfolio.

## 3. Lancer la publication

Ouvrir **Actions → Publier le portfolio sur GitHub Pages**.

Si aucune publication n’est en cours, cliquer **Run workflow**, sélectionner `main` (ou `master`), puis confirmer. Attendre que les étapes `build` et `deploy` soient vertes.

Ouvrir ensuite : https://nonoriix.github.io/portfolio-depannage-reseau/

Si l’ancien affichage reste visible, actualiser avec **Ctrl + F5**.

## Ce qui est inclus

- Le site complet et ses dix fiches.
- Les deux captures originales Packet Tracer.
- Les huit configurations Cisco avec mots de passe masqués.
- Le rapport Markdown.
- La génération du site statique et sa publication automatique.

Le dossier ne contient ni dépendances installées, ni fichiers de compilation, ni métadonnées de dépôt Git. GitHub Actions génère les fichiers publiables à chaque envoi du code.