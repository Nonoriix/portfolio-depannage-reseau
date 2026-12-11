# Rapport de dépannage réseau — Noura B.

**Formation :** Administratrice Système et Réseaux  
**Maquette :** Cisco Packet Tracer  
**Périmètre :** 2 routeurs, 2 switches, 5 VLAN et une sortie FAI

## Synthèse

Ce rapport documente 10 corrections et 56 réglages de configuration ajustés. Les extraits avant/après sont condensés pour faciliter la lecture ; les running-config fournis constituent la référence.

## 01. Reprendre le câblage physique

**Équipement :** SW2 — Switch du réseau FAI  
**Catégorie :** Câblage  
**Correction :** 0 reprise physique

### Symptôme
La topologie physique ne correspondait pas au plan : certains liens étaient branchés sur de mauvaises interfaces malgré des configurations logicielles identiques.

### Diagnostic
Les exports avant/après du second switch sont strictement identiques hors ligne de commande d’entrée. L’écart se situait donc au niveau du câblage, confirmé par les observations sur la maquette.

### Réparation
Première étape du dépannage, en suivant le modèle OSI de bas en haut : les liaisons physiques (couche 1) ont été reprises et replacées selon le plan de câblage avant toute correction de configuration.

### Résultat
La topologie physique est de nouveau alignée avec la topologie logique, sans changer inutilement la configuration du switch.

### Commandes de contrôle
```text
show interfaces status
show cdp neighbors
```

### Avant
```text
État physique : câbles sur de mauvaises interfaces
Configuration SW2 : identique à la version réparée
```

### Après
```text
État physique : liaisons replacées selon le plan
Configuration SW2 : aucune ligne modifiée
```

### Validation
- Comparer chaque liaison physique avec le schéma Packet Tracer.
- Contrôler l’état des interfaces et la connectivité entre RT1, le FAI, SW2 et 8.8.8.8.


---

## 02. Réaffecter les ports aux bons VLAN

**Équipement :** SW1 — Switch cœur de réseau  
**Catégorie :** Commutation  
**Correction :** 18 ports traités

### Symptôme
Les postes et serveurs ne communiquaient pas avec leur passerelle : plusieurs ports d’accès appartenaient au VLAN voisin, et Fa0/1–2 restaient dans le VLAN 1 implicite.

### Diagnostic
La comparaison du plan d’adressage avec le running-config a révélé des attributions incohérentes sur Fa0/1–2, Fa0/4–5, Fa0/9–18 et Fa0/21–24.

### Réparation
Les plages Fa0/1–5, Fa0/6–10, Fa0/11–13, Fa0/14–20 et Fa0/23–24 ont été alignées sur les VLAN 11, 12, 13, 14 et 15. Les attributions superflues de Fa0/21–22 ont été retirées.

### Résultat
Chaque équipement terminal retrouve le domaine de diffusion prévu par la maquette et peut joindre la sous-interface correspondante de RT1.

### Commandes de contrôle
```text
show interfaces status
show vlan brief
```

### Avant
```text
interface FastEthernet0/4
 switchport access vlan 12
interface FastEthernet0/11
 switchport access vlan 15
interface FastEthernet0/14
 switchport access vlan 13
interface FastEthernet0/23
 switchport access vlan 14
```

### Après
```text
! Fa0/1-5   → VLAN 11 Infra
! Fa0/6-10  → VLAN 12 Serveurs
! Fa0/11-13 → VLAN 13 DMZ
! Fa0/14-20 → VLAN 14 Client
! Fa0/23-24 → VLAN 15 IT-Service
! Fa0/21-22 → attributions retirées
```

### Validation
- Vérifier que chaque port actif apparaît dans le VLAN attendu avec show vlan brief.
- Contrôler l’adresse reçue par un terminal et tester sa passerelle.
- Vérifier qu’aucun port utilisé ne reste dans le VLAN 1.


---

## 03. Fixer les ports utilisateurs en mode access

**Équipement :** SW1 — Switch cœur de réseau  
**Catégorie :** Commutation  
**Correction :** 22 ports sécurisés

### Symptôme
Les attributions VLAN existaient sur certains ports, mais leur mode de fonctionnement n’était pas explicitement verrouillé en accès.

### Diagnostic
Le running-config initial ne contenait aucune directive switchport mode access sur les ports du plan de câblage.

### Réparation
La directive switchport mode access a été appliquée aux ports Fa0/1–20 et Fa0/23–24.

### Résultat
Les ports terminaux ont désormais un rôle explicite, ce qui facilite la relecture et évite toute ambiguïté avec une liaison trunk.

### Commandes de contrôle
```text
show interfaces switchport
```

### Avant
```text
interface FastEthernet0/3
 switchport access vlan 11
 ! mode de port non explicité
```

### Après
```text
interface FastEthernet0/3
 switchport access vlan 11
 switchport mode access
```

### Validation
- Contrôler Administrative Mode: static access sur les ports concernés.
- Vérifier que le VLAN d’accès affiché correspond au plan.


---

## 04. Autoriser les VLAN sur le trunk

**Équipement :** SW1 — Liaison Gi0/1 vers RT1  
**Catégorie :** Commutation  
**Correction :** 1 trunk ajusté

### Symptôme
Le trunk était configuré, mais sa liste de VLAN autorisés n’était pas définie dans l’export initial.

### Diagnostic
L’interface Gi0/1 contenait uniquement switchport mode trunk, sans restriction ni confirmation des VLAN transportés.

### Réparation
La commande switchport trunk allowed vlan 10-15 a été ajoutée tout en conservant le mode trunk.

### Résultat
La liaison routeur-switch documente désormais précisément les VLAN qu’elle doit transporter.

### Commandes de contrôle
```text
show interfaces trunk
show interfaces GigabitEthernet0/1 switchport
```

### Avant
```text
interface GigabitEthernet0/1
 switchport mode trunk
```

### Après
```text
interface GigabitEthernet0/1
 switchport trunk allowed vlan 10-15
 switchport mode trunk
```

### Validation
- Vérifier que Gi0/1 est en mode trunk.
- Contrôler que les VLAN 10 à 15 figurent dans la liste autorisée et active.


---

## 05. Corriger les identifiants 802.1Q

**Équipement :** RT1 — Routeur inter-VLAN  
**Catégorie :** Routage & services  
**Correction :** 4 tags corrigés

### Symptôme
Les trames étiquetées par SW1 ne correspondaient pas aux identifiants 802.1Q attendus par RT1, interrompant le routage inter-VLAN.

### Diagnostic
Les encapsulations étaient décalées : 21 au lieu de 11, 11 au lieu de 12, 23 au lieu de 13 et 13 au lieu de 14.

### Réparation
Chaque sous-interface a été associée à son véritable VLAN : 11, 12, 13, 14 et 15.

### Résultat
Les identifiants VLAN sont cohérents de bout en bout entre les ports d’accès, le trunk et les passerelles de RT1.

### Commandes de contrôle
```text
show ip interface brief
show running-config | section GigabitEthernet0/0/0
```

### Avant
```text
G0/0/0.11 → encapsulation dot1Q 21
G0/0/0.12 → encapsulation dot1Q 11
G0/0/0.13 → encapsulation dot1Q 23
G0/0/0.14 → encapsulation dot1Q 13
```

### Après
```text
G0/0/0.11 → encapsulation dot1Q 11
G0/0/0.12 → encapsulation dot1Q 12
G0/0/0.13 → encapsulation dot1Q 13
G0/0/0.14 → encapsulation dot1Q 14
G0/0/0.15 → encapsulation dot1Q 15
```

### Validation
- Comparer chaque encapsulation dot1Q avec le numéro de la sous-interface.
- Tester la passerelle de chaque VLAN depuis son terminal.


---

## 06. Centraliser les relais DHCP

**Équipement :** RT1 — Passerelles des VLAN  
**Catégorie :** Routage & services  
**Correction :** 4 relais corrigés

### Symptôme
Les clients des VLAN 11, 13, 14 et 15 ne pouvaient pas obtenir leur bail auprès du serveur situé dans le VLAN Serveurs.

### Diagnostic
Les helper-address ciblaient 192.168.13.200, 192.168.14.200 ou 192.168.15.1 au lieu du serveur 192.168.12.200.

### Réparation
Les sous-interfaces .11, .13, .14 et .15 ont toutes reçu ip helper-address 192.168.12.200. La sous-interface .12 était déjà correcte.

### Résultat
Les requêtes DHCP sont relayées vers un serveur unique et documenté, quel que soit le VLAN d’origine.

### Commandes de contrôle
```text
show running-config | include helper-address
show ip dhcp binding
```

### Avant
```text
G0/0/0.11 → 192.168.13.200
G0/0/0.13 → 192.168.13.200
G0/0/0.14 → 192.168.14.200
G0/0/0.15 → 192.168.15.1
```

### Après
```text
interface GigabitEthernet0/0/0.11
 ip helper-address 192.168.12.200
interface GigabitEthernet0/0/0.13
 ip helper-address 192.168.12.200
interface GigabitEthernet0/0/0.14
 ip helper-address 192.168.12.200
interface GigabitEthernet0/0/0.15
 ip helper-address 192.168.12.200
```

### Validation
- Renouveler le bail d’un client dans chaque VLAN concerné.
- Vérifier que l’adresse, le masque, la passerelle et le DNS correspondent au plan.


---

## 07. Réactiver les passerelles désactivées

**Équipement :** RT1 — Sous-interfaces .11, .13 et .15  
**Catégorie :** Routage & services  
**Correction :** 3 interfaces réactivées

### Symptôme
Même avec une adresse IP et une encapsulation configurées, les sous-interfaces concernées restaient hors service.

### Diagnostic
La directive shutdown était encore présente sur GigabitEthernet0/0/0.11, .13 et .15 dans la version en panne.

### Réparation
Les trois sous-interfaces ont été réactivées ; la directive shutdown ne figure plus dans l’export réparé.

### Résultat
Les passerelles 192.168.11.254, 192.168.13.254 et 192.168.15.14 peuvent de nouveau traiter le trafic de leur VLAN.

### Commandes de contrôle
```text
show ip interface brief
```

### Avant
```text
interface GigabitEthernet0/0/0.11
 shutdown
interface GigabitEthernet0/0/0.13
 shutdown
interface GigabitEthernet0/0/0.15
 shutdown
```

### Après
```text
interface GigabitEthernet0/0/0.11
 no shutdown
interface GigabitEthernet0/0/0.13
 no shutdown
interface GigabitEthernet0/0/0.15
 no shutdown
```

### Validation
- Vérifier l’état up/up des trois sous-interfaces après génération de trafic.
- Tester chaque adresse de passerelle depuis un hôte du VLAN correspondant.


---

## 08. Replacer les interfaces NAT inside

**Équipement :** RT1 — Translation d’adresses  
**Catégorie :** Routage & services  
**Correction :** 2 zones NAT corrigées

### Symptôme
Le trafic des VLAN 11 et 15 ne suivait pas la logique de translation entre le réseau interne et la sortie du FAI.

### Diagnostic
Les sous-interfaces .11 et .15 portaient ip nat outside alors qu’elles desservent des réseaux privés internes.

### Réparation
Les deux sous-interfaces ont été reclassées avec ip nat inside. Seule la liaison physique GigabitEthernet0/0/1 reste côté outside.

### Résultat
La frontière NAT est cohérente : les cinq VLAN internes sont en inside et la liaison 94.100.0.1 est en outside.

### Commandes de contrôle
```text
show ip nat translations
show ip nat statistics
```

### Avant
```text
interface GigabitEthernet0/0/0.11
 ip nat outside
interface GigabitEthernet0/0/0.15
 ip nat outside
```

### Après
```text
interface GigabitEthernet0/0/0.11
 ip nat inside
interface GigabitEthernet0/0/0.15
 ip nat inside
interface GigabitEthernet0/0/1
 ip nat outside
```

### Validation
- Générer du trafic vers le réseau du FAI depuis les VLAN 11 et 15.
- Contrôler l’apparition de traductions dans la table NAT.


---

## 09. Ajouter la route vers le FAI

**Équipement :** RT1 — Sortie Internet  
**Catégorie :** Routage & services  
**Correction :** 1 route ajoutée

### Symptôme
RT1 connaissait ses réseaux directement connectés, mais ne disposait d’aucune route par défaut pour atteindre le réseau 8.8.8.0/8.

### Diagnostic
L’export initial ne contenait pas de route statique 0.0.0.0/0 alors que la translation NAT et la liaison WAN étaient configurées.

### Réparation
La route ip route 0.0.0.0 0.0.0.0 94.100.0.2 a été ajoutée.

### Résultat
Le trafic destiné aux réseaux inconnus est maintenant transmis au routeur du fournisseur d’accès.

### Commandes de contrôle
```text
show ip route
ping 94.100.0.2
ping 8.8.8.8
```

### Avant
```text
! Aucune route par défaut dans le running-config
```

### Après
```text
ip route 0.0.0.0 0.0.0.0 94.100.0.2
```

### Validation
- Vérifier la présence de S* 0.0.0.0/0 dans la table de routage.
- Tester le prochain saut 94.100.0.2 puis la cible 8.8.8.8.


---

## 10. Corriger le masque du lien WAN

**Équipement :** FAI — Routeur fournisseur d’accès  
**Catégorie :** Routage & services  
**Correction :** 1 masque corrigé

### Symptôme
Le routeur FAI considérait l’ensemble du réseau 94.0.0.0/8 comme directement connecté au lieu du petit lien point à point prévu.

### Diagnostic
L’adresse 94.100.0.2 était configurée avec 255.0.0.0, alors que la topologie indique 94.100.0.0/30.

### Réparation
Le masque a été remplacé par 255.255.255.252 sur l’interface du routeur FAI.

### Résultat
Le lien WAN respecte désormais le plan 94.100.0.0/30 côté fournisseur, avec deux adresses utilisables pour RT1 et le FAI.

### Commandes de contrôle
```text
show ip interface brief
show interfaces GigabitEthernet0/0/0
```

### Avant
```text
interface GigabitEthernet0/0/0
 ip address 94.100.0.2 255.0.0.0
```

### Après
```text
interface GigabitEthernet0/0/0
 ip address 94.100.0.2 255.255.255.252
```

### Validation
- Contrôler le masque /30 sur l’interface du FAI.
- Vérifier le masque des deux extrémités avant le test de connectivité.

> **Point de revue :** Point de revue : l’export réparé de RT1 conserve 94.100.0.1 avec 255.255.255.0 (/24), tandis que le schéma et le FAI utilisent /30. La connectivité peut malgré tout fonctionner, mais les deux extrémités devraient être harmonisées pour une configuration rigoureuse.


## Méthode

1. Commencer par la couche physique (modèle OSI) : vérifier et corriger le câblage.
2. Relever les configurations et identifier les écarts avant/après.
3. Corriger la cause sans multiplier les changements inutiles.
4. Valider couche par couche : liaison, VLAN, passerelle, services puis sortie WAN.
