export interface HomeFaqItem {
  question: string;
  answer: string;
  linkHref?: string;
  linkLabel?: string;
}

export const HOME_FAQ_ITEMS: HomeFaqItem[] = [
  {
    question: "Combien coûte un ménage à domicile ?",
    answer:
      "Le ménage standard commence à 240 DH pour 4 heures (60 DH/h par intervenante), hors options et éventuels frais de déplacement.",
    linkHref: "/services/particulier/menage-standard",
    linkLabel: "Calculer mon tarif",
  },
  {
    question: "Comment réserver ?",
    answer:
      "Configurez votre ménage en ligne, appelez-nous ou écrivez-nous sur WhatsApp. Notre équipe confirme votre créneau avant intervention.",
  },
  {
    question: "Comment fonctionne l’abonnement ?",
    answer:
      "Choisissez votre fréquence et bénéficiez de remises sur les passages, sans engagement au-delà du mois souscrit.",
    linkHref: "/services/particulier/menage-standard?mode=abonnement",
    linkLabel: "Voir les formules",
  },
  {
    question: "Les produits ménagers sont-ils fournis ?",
    answer:
      "Pour le ménage à domicile, utilisez vos produits ou choisissez notre kit en option lors de la réservation.",
  },
  {
    question: "Aurai-je toujours la même intervenante ?",
    answer:
      "En abonnement, nous privilégions votre intervenante habituelle. En cas d’absence, priorité au remplacement le jour même selon disponibilité, ou à un autre créneau.",
  },
  {
    question: "Quelles sont vos garanties ?",
    answer:
      "Assurance spécifique contre la casse selon le contrat. En cas de mauvaise exécution imputable à notre équipe, une intervention corrective gratuite est organisée selon disponibilité.",
    linkHref: "/conditions-generales",
    linkLabel: "Conditions détaillées",
  },
  {
    question: "Puis-je reporter ou annuler ?",
    answer:
      "Contactez-nous au moins 24 h avant un ménage Standard, Grand Ménage ou passage d’abonnement, et au moins 48 h avant une fin de chantier ou un post-sinistre particuliers.",
    linkHref: "/conditions-generales",
    linkLabel: "Voir les délais et conditions",
  },
];
