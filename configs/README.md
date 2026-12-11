# Configurations Cisco — avant / après

Huit exports `show running-config` de la maquette Cisco Packet Tracer, un par équipement et par état.

| Équipement | Avant | Après |
| --- | --- | --- |
| SW1 — switch cœur de réseau | `SW1-avant.txt` | `SW1-apres.txt` |
| RT1 — routeur inter-VLAN | `RT1-avant.txt` | `RT1-apres.txt` |
| FAI — routeur fournisseur d'accès | `FAI-avant.txt` | `FAI-apres.txt` |
| SW2 — switch d'accès du réseau FAI | `SW2-avant.txt` | `SW2-apres.txt` |

## Secrets masqués

Les lignes `enable secret`, `username … secret` et `password` ont été remplacées par `<hidden>` :
les empreintes de mots de passe ne doivent pas se trouver dans un dépôt public.
Tout le reste du texte est l'export original, non modifié.

## Ce que montrent ces fichiers

- **SW1** : ports réaffectés aux bons VLAN, mode `access` explicité, liste de VLAN autorisée sur le trunk `Gi0/1`.
- **RT1** : identifiants `dot1Q` corrigés, `ip helper-address` recentré sur le serveur DHCP, sous-interfaces réactivées, zones NAT remises du bon côté.
- **FAI** : masque du lien WAN ramené de /8 à /30.
- **SW2** : export identique avant/après — la panne venait du câblage, repris à la couche physique.

La lecture détaillée de chaque écart se trouve dans les fiches du site et dans `rapport-depannage-noura-b.md`.
