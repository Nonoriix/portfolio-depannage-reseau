export const incidentCategories = [
  "Toutes",
  "Câblage",
  "Commutation",
  "Routage & services",
] as const;

export type IncidentCategory = Exclude<(typeof incidentCategories)[number], "Toutes">;

export type Incident = {
  slug: string;
  number: string;
  title: string;
  device: string;
  deviceRole: string;
  category: IncidentCategory;
  summary: string;
  symptom: string;
  diagnosis: string;
  correction: string;
  result: string;
  command: string;
  before: string[];
  after: string[];
  validation: string[];
  changeCount: number;
  changeLabel: string;
  tags: string[];
  caveat?: string;
};

export const incidents: Incident[] = [
  {
    slug: "cablage",
    number: "01",
    title: "Reprendre le câblage physique",
    device: "SW2",
    deviceRole: "Switch du réseau FAI",
    category: "Câblage",
    summary:
      "Des câbles mal positionnés ont été déplacés sur les interfaces prévues par la maquette, sans modification du running-config de SW2.",
    symptom:
      "La topologie physique ne correspondait pas au plan : certains liens étaient branchés sur de mauvaises interfaces malgré des configurations logicielles identiques.",
    diagnosis:
      "Les exports avant/après du second switch sont strictement identiques hors ligne de commande d’entrée. L’écart se situait donc au niveau du câblage, confirmé par les observations sur la maquette.",
    correction:
      "Première étape du dépannage, en suivant le modèle OSI de bas en haut : les liaisons physiques (couche 1) ont été reprises et replacées selon le plan de câblage avant toute correction de configuration.",
    result:
      "La topologie physique est de nouveau alignée avec la topologie logique, sans changer inutilement la configuration du switch.",
    command: "show interfaces status\nshow cdp neighbors",
    before: [
      "État physique : câbles sur de mauvaises interfaces",
      "Configuration SW2 : identique à la version réparée",
    ],
    after: [
      "État physique : liaisons replacées selon le plan",
      "Configuration SW2 : aucune ligne modifiée",
    ],
    validation: [
      "Comparer chaque liaison physique avec le schéma Packet Tracer.",
      "Contrôler l’état des interfaces et la connectivité entre RT1, le FAI, SW2 et 8.8.8.8.",
    ],
    changeCount: 0,
    changeLabel: "reprise physique",
    tags: ["Câblage", "Couche 1", "Packet Tracer"],
  },
  {
    slug: "sw1-vlans",
    number: "02",
    title: "Réaffecter les ports aux bons VLAN",
    device: "SW1",
    deviceRole: "Switch cœur de réseau",
    category: "Commutation",
    summary:
      "Dix-huit ports ont été corrigés ou nettoyés pour retrouver le plan de segmentation Infra, Serveurs, DMZ, Client et IT-Service.",
    symptom:
      "Les postes et serveurs ne communiquaient pas avec leur passerelle : plusieurs ports d’accès appartenaient au VLAN voisin, et Fa0/1–2 restaient dans le VLAN 1 implicite.",
    diagnosis:
      "La comparaison du plan d’adressage avec le running-config a révélé des attributions incohérentes sur Fa0/1–2, Fa0/4–5, Fa0/9–18 et Fa0/21–24.",
    correction:
      "Les plages Fa0/1–5, Fa0/6–10, Fa0/11–13, Fa0/14–20 et Fa0/23–24 ont été alignées sur les VLAN 11, 12, 13, 14 et 15. Les attributions superflues de Fa0/21–22 ont été retirées.",
    result:
      "Chaque équipement terminal retrouve le domaine de diffusion prévu par la maquette et peut joindre la sous-interface correspondante de RT1.",
    command: "show interfaces status\nshow vlan brief",
    before: [
      "interface FastEthernet0/4",
      " switchport access vlan 12",
      "interface FastEthernet0/11",
      " switchport access vlan 15",
      "interface FastEthernet0/14",
      " switchport access vlan 13",
      "interface FastEthernet0/23",
      " switchport access vlan 14",
    ],
    after: [
      "! Fa0/1-5   → VLAN 11 Infra",
      "! Fa0/6-10  → VLAN 12 Serveurs",
      "! Fa0/11-13 → VLAN 13 DMZ",
      "! Fa0/14-20 → VLAN 14 Client",
      "! Fa0/23-24 → VLAN 15 IT-Service",
      "! Fa0/21-22 → attributions retirées",
    ],
    validation: [
      "Vérifier que chaque port actif apparaît dans le VLAN attendu avec show vlan brief.",
      "Contrôler l’adresse reçue par un terminal et tester sa passerelle.",
      "Vérifier qu’aucun port utilisé ne reste dans le VLAN 1.",
    ],
    changeCount: 18,
    changeLabel: "ports traités",
    tags: ["VLAN", "Switching", "Segmentation"],
  },
  {
    slug: "sw1-access-mode",
    number: "03",
    title: "Fixer les ports utilisateurs en mode access",
    device: "SW1",
    deviceRole: "Switch cœur de réseau",
    category: "Commutation",
    summary:
      "Le mode access a été explicité sur les 22 ports utilisés afin de rendre la configuration lisible et déterministe.",
    symptom:
      "Les attributions VLAN existaient sur certains ports, mais leur mode de fonctionnement n’était pas explicitement verrouillé en accès.",
    diagnosis:
      "Le running-config initial ne contenait aucune directive switchport mode access sur les ports du plan de câblage.",
    correction:
      "La directive switchport mode access a été appliquée aux ports Fa0/1–20 et Fa0/23–24.",
    result:
      "Les ports terminaux ont désormais un rôle explicite, ce qui facilite la relecture et évite toute ambiguïté avec une liaison trunk.",
    command: "show interfaces switchport",
    before: [
      "interface FastEthernet0/3",
      " switchport access vlan 11",
      " ! mode de port non explicité",
    ],
    after: [
      "interface FastEthernet0/3",
      " switchport access vlan 11",
      " switchport mode access",
    ],
    validation: [
      "Contrôler Administrative Mode: static access sur les ports concernés.",
      "Vérifier que le VLAN d’accès affiché correspond au plan.",
    ],
    changeCount: 22,
    changeLabel: "ports sécurisés",
    tags: ["Cisco IOS", "Access port", "Bonnes pratiques"],
  },
  {
    slug: "sw1-trunk",
    number: "04",
    title: "Autoriser les VLAN sur le trunk",
    device: "SW1",
    deviceRole: "Liaison Gi0/1 vers RT1",
    category: "Commutation",
    summary:
      "La liste des VLAN autorisés a été ajoutée sur Gi0/1 pour encadrer explicitement le trafic échangé avec le routeur.",
    symptom:
      "Le trunk était configuré, mais sa liste de VLAN autorisés n’était pas définie dans l’export initial.",
    diagnosis:
      "L’interface Gi0/1 contenait uniquement switchport mode trunk, sans restriction ni confirmation des VLAN transportés.",
    correction:
      "La commande switchport trunk allowed vlan 10-15 a été ajoutée tout en conservant le mode trunk.",
    result:
      "La liaison routeur-switch documente désormais précisément les VLAN qu’elle doit transporter.",
    command: "show interfaces trunk\nshow interfaces GigabitEthernet0/1 switchport",
    before: ["interface GigabitEthernet0/1", " switchport mode trunk"],
    after: [
      "interface GigabitEthernet0/1",
      " switchport trunk allowed vlan 10-15",
      " switchport mode trunk",
    ],
    validation: [
      "Vérifier que Gi0/1 est en mode trunk.",
      "Contrôler que les VLAN 10 à 15 figurent dans la liste autorisée et active.",
    ],
    changeCount: 1,
    changeLabel: "trunk ajusté",
    tags: ["802.1Q", "Trunk", "Router-on-a-stick"],
  },
  {
    slug: "rt1-dot1q",
    number: "05",
    title: "Corriger les identifiants 802.1Q",
    device: "RT1",
    deviceRole: "Routeur inter-VLAN",
    category: "Routage & services",
    summary:
      "Quatre sous-interfaces annonçaient un identifiant VLAN différent de leur nom et du plan : .11, .12, .13 et .14.",
    symptom:
      "Les trames étiquetées par SW1 ne correspondaient pas aux identifiants 802.1Q attendus par RT1, interrompant le routage inter-VLAN.",
    diagnosis:
      "Les encapsulations étaient décalées : 21 au lieu de 11, 11 au lieu de 12, 23 au lieu de 13 et 13 au lieu de 14.",
    correction:
      "Chaque sous-interface a été associée à son véritable VLAN : 11, 12, 13, 14 et 15.",
    result:
      "Les identifiants VLAN sont cohérents de bout en bout entre les ports d’accès, le trunk et les passerelles de RT1.",
    command: "show ip interface brief\nshow running-config | section GigabitEthernet0/0/0",
    before: [
      "G0/0/0.11 → encapsulation dot1Q 21",
      "G0/0/0.12 → encapsulation dot1Q 11",
      "G0/0/0.13 → encapsulation dot1Q 23",
      "G0/0/0.14 → encapsulation dot1Q 13",
    ],
    after: [
      "G0/0/0.11 → encapsulation dot1Q 11",
      "G0/0/0.12 → encapsulation dot1Q 12",
      "G0/0/0.13 → encapsulation dot1Q 13",
      "G0/0/0.14 → encapsulation dot1Q 14",
      "G0/0/0.15 → encapsulation dot1Q 15",
    ],
    validation: [
      "Comparer chaque encapsulation dot1Q avec le numéro de la sous-interface.",
      "Tester la passerelle de chaque VLAN depuis son terminal.",
    ],
    changeCount: 4,
    changeLabel: "tags corrigés",
    tags: ["802.1Q", "Inter-VLAN", "Routage"],
  },
  {
    slug: "rt1-dhcp",
    number: "06",
    title: "Centraliser les relais DHCP",
    device: "RT1",
    deviceRole: "Passerelles des VLAN",
    category: "Routage & services",
    summary:
      "Quatre relais pointaient vers des adresses inexistantes ou incohérentes ; tous visent désormais le serveur DHCP/DNS 192.168.12.200.",
    symptom:
      "Les clients des VLAN 11, 13, 14 et 15 ne pouvaient pas obtenir leur bail auprès du serveur situé dans le VLAN Serveurs.",
    diagnosis:
      "Les helper-address ciblaient 192.168.13.200, 192.168.14.200 ou 192.168.15.1 au lieu du serveur 192.168.12.200.",
    correction:
      "Les sous-interfaces .11, .13, .14 et .15 ont toutes reçu ip helper-address 192.168.12.200. La sous-interface .12 était déjà correcte.",
    result:
      "Les requêtes DHCP sont relayées vers un serveur unique et documenté, quel que soit le VLAN d’origine.",
    command: "show running-config | include helper-address\nshow ip dhcp binding",
    before: [
      "G0/0/0.11 → 192.168.13.200",
      "G0/0/0.13 → 192.168.13.200",
      "G0/0/0.14 → 192.168.14.200",
      "G0/0/0.15 → 192.168.15.1",
    ],
    after: [
      "interface GigabitEthernet0/0/0.11",
      " ip helper-address 192.168.12.200",
      "interface GigabitEthernet0/0/0.13",
      " ip helper-address 192.168.12.200",
      "interface GigabitEthernet0/0/0.14",
      " ip helper-address 192.168.12.200",
      "interface GigabitEthernet0/0/0.15",
      " ip helper-address 192.168.12.200",
    ],
    validation: [
      "Renouveler le bail d’un client dans chaque VLAN concerné.",
      "Vérifier que l’adresse, le masque, la passerelle et le DNS correspondent au plan.",
    ],
    changeCount: 4,
    changeLabel: "relais corrigés",
    tags: ["DHCP", "IP helper", "Services réseau"],
  },
  {
    slug: "rt1-interfaces",
    number: "07",
    title: "Réactiver les passerelles désactivées",
    device: "RT1",
    deviceRole: "Sous-interfaces .11, .13 et .15",
    category: "Routage & services",
    summary:
      "Trois passerelles étaient administrativement désactivées : Infra, DMZ et IT-Service.",
    symptom:
      "Même avec une adresse IP et une encapsulation configurées, les sous-interfaces concernées restaient hors service.",
    diagnosis:
      "La directive shutdown était encore présente sur GigabitEthernet0/0/0.11, .13 et .15 dans la version en panne.",
    correction:
      "Les trois sous-interfaces ont été réactivées ; la directive shutdown ne figure plus dans l’export réparé.",
    result:
      "Les passerelles 192.168.11.254, 192.168.13.254 et 192.168.15.14 peuvent de nouveau traiter le trafic de leur VLAN.",
    command: "show ip interface brief",
    before: [
      "interface GigabitEthernet0/0/0.11",
      " shutdown",
      "interface GigabitEthernet0/0/0.13",
      " shutdown",
      "interface GigabitEthernet0/0/0.15",
      " shutdown",
    ],
    after: [
      "interface GigabitEthernet0/0/0.11",
      " no shutdown",
      "interface GigabitEthernet0/0/0.13",
      " no shutdown",
      "interface GigabitEthernet0/0/0.15",
      " no shutdown",
    ],
    validation: [
      "Vérifier l’état up/up des trois sous-interfaces après génération de trafic.",
      "Tester chaque adresse de passerelle depuis un hôte du VLAN correspondant.",
    ],
    changeCount: 3,
    changeLabel: "interfaces réactivées",
    tags: ["Cisco IOS", "Interfaces", "Diagnostic"],
  },
  {
    slug: "rt1-nat",
    number: "08",
    title: "Replacer les interfaces NAT inside",
    device: "RT1",
    deviceRole: "Translation d’adresses",
    category: "Routage & services",
    summary:
      "Les VLAN Infra et IT-Service étaient déclarés du mauvais côté de la translation NAT.",
    symptom:
      "Le trafic des VLAN 11 et 15 ne suivait pas la logique de translation entre le réseau interne et la sortie du FAI.",
    diagnosis:
      "Les sous-interfaces .11 et .15 portaient ip nat outside alors qu’elles desservent des réseaux privés internes.",
    correction:
      "Les deux sous-interfaces ont été reclassées avec ip nat inside. Seule la liaison physique GigabitEthernet0/0/1 reste côté outside.",
    result:
      "La frontière NAT est cohérente : les cinq VLAN internes sont en inside et la liaison 94.100.0.1 est en outside.",
    command: "show ip nat translations\nshow ip nat statistics",
    before: [
      "interface GigabitEthernet0/0/0.11",
      " ip nat outside",
      "interface GigabitEthernet0/0/0.15",
      " ip nat outside",
    ],
    after: [
      "interface GigabitEthernet0/0/0.11",
      " ip nat inside",
      "interface GigabitEthernet0/0/0.15",
      " ip nat inside",
      "interface GigabitEthernet0/0/1",
      " ip nat outside",
    ],
    validation: [
      "Générer du trafic vers le réseau du FAI depuis les VLAN 11 et 15.",
      "Contrôler l’apparition de traductions dans la table NAT.",
    ],
    changeCount: 2,
    changeLabel: "zones NAT corrigées",
    tags: ["NAT", "PAT", "Sécurité"],
  },
  {
    slug: "rt1-default-route",
    number: "09",
    title: "Ajouter la route vers le FAI",
    device: "RT1",
    deviceRole: "Sortie Internet",
    category: "Routage & services",
    summary:
      "La route par défaut manquante a été ajoutée vers le prochain saut 94.100.0.2.",
    symptom:
      "RT1 connaissait ses réseaux directement connectés, mais ne disposait d’aucune route par défaut pour atteindre le réseau 8.8.8.0/8.",
    diagnosis:
      "L’export initial ne contenait pas de route statique 0.0.0.0/0 alors que la translation NAT et la liaison WAN étaient configurées.",
    correction:
      "La route ip route 0.0.0.0 0.0.0.0 94.100.0.2 a été ajoutée.",
    result:
      "Le trafic destiné aux réseaux inconnus est maintenant transmis au routeur du fournisseur d’accès.",
    command: "show ip route\nping 94.100.0.2\nping 8.8.8.8",
    before: ["! Aucune route par défaut dans le running-config"],
    after: ["ip route 0.0.0.0 0.0.0.0 94.100.0.2"],
    validation: [
      "Vérifier la présence de S* 0.0.0.0/0 dans la table de routage.",
      "Tester le prochain saut 94.100.0.2 puis la cible 8.8.8.8.",
    ],
    changeCount: 1,
    changeLabel: "route ajoutée",
    tags: ["Route statique", "WAN", "FAI"],
  },
  {
    slug: "fai-wan-mask",
    number: "10",
    title: "Corriger le masque du lien WAN",
    device: "FAI",
    deviceRole: "Routeur fournisseur d’accès",
    category: "Routage & services",
    summary:
      "Le masque de GigabitEthernet0/0/0 est passé de /8 à /30 sur l’adresse 94.100.0.2.",
    symptom:
      "Le routeur FAI considérait l’ensemble du réseau 94.0.0.0/8 comme directement connecté au lieu du petit lien point à point prévu.",
    diagnosis:
      "L’adresse 94.100.0.2 était configurée avec 255.0.0.0, alors que la topologie indique 94.100.0.0/30.",
    correction:
      "Le masque a été remplacé par 255.255.255.252 sur l’interface du routeur FAI.",
    result:
      "Le lien WAN respecte désormais le plan 94.100.0.0/30 côté fournisseur, avec deux adresses utilisables pour RT1 et le FAI.",
    command: "show ip interface brief\nshow interfaces GigabitEthernet0/0/0",
    before: [
      "interface GigabitEthernet0/0/0",
      " ip address 94.100.0.2 255.0.0.0",
    ],
    after: [
      "interface GigabitEthernet0/0/0",
      " ip address 94.100.0.2 255.255.255.252",
    ],
    validation: [
      "Contrôler le masque /30 sur l’interface du FAI.",
      "Vérifier le masque des deux extrémités avant le test de connectivité.",
    ],
    changeCount: 1,
    changeLabel: "masque corrigé",
    tags: ["Adressage IP", "CIDR", "WAN"],
    caveat:
      "Point de revue : l’export réparé de RT1 conserve 94.100.0.1 avec 255.255.255.0 (/24), tandis que le schéma et le FAI utilisent /30. La connectivité peut malgré tout fonctionner, mais les deux extrémités devraient être harmonisées pour une configuration rigoureuse.",
  },
];

export function getIncident(slug: string) {
  return incidents.find((incident) => incident.slug === slug);
}

export function getConfigurationChangeCount() {
  return incidents.reduce((total, incident) => total + incident.changeCount, 0);
}
