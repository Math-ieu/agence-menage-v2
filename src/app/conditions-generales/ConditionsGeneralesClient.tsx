"use client";

import React, { useState } from "react";
import Link from "next/link";
import SafeEmailLink from "@/components/SafeEmailLink";

type CgvLang = "fr" | "ar";

interface CgvArticle {
  id: string;
  title: string;
  paragraphs: string[];
  subsections?: { subtitle: string; paragraphs: string[] }[];
}

const CGV_VERSION = "V6 RC4 — Version de préproduction (21/12/2026)";

const FR_ARTICLES: CgvArticle[] = [
  {
    id: "art-1",
    title: "1. Identité et champ d’application",
    paragraphs: [
      "AGENCE MENAGE SARL AU, au capital de 100 000 DH, dont le siège social est situé au 96, boulevard d’Anfa, Résidence Le Printemps d’Anfa, 7e étage, n° 71, Casablanca, Maroc. RC : 704771. IF : 71002832. ICE : 003854034000063. Représentant légal : Mehdi HARIT. Les coordonnées figurent à l’article 11 et dans les mentions légales.",
      "Les présentes conditions régissent les prestations commandées par les consommateurs pour leurs besoins non professionnels : ménage standard, abonnement, grand ménage, fin de chantier, post-sinistre et, lorsqu’elle relève d’un usage non professionnel, prestation Airbnb. Les prestations à usage professionnel, notamment les conciergeries, bureaux, Gestion RH et Gestion 360°, relèvent des devis et contrats professionnels distincts.",
    ],
  },
  {
    id: "art-2",
    title: "2. Demande, devis et confirmation",
    paragraphs: [
      "Le site permet de transmettre une demande de réservation, de devis ou de contact. La réception d’une demande ne constitue pas une confirmation de l’intervention. Avant tout engagement, Agence Ménage communique les caractéristiques du service, le périmètre, le créneau, le prix total, les frais éventuels, les modalités de règlement, la validité de l’offre et les conditions applicables. Le client peut vérifier et corriger ses choix, puis accepter expressément l’offre et les CGV. Le silence ne vaut pas acceptation.",
      "La confirmation contractuelle est communiquée sur un support durable, avec les conditions acceptées et les informations nécessaires au suivi, à la réclamation et à la rétractation. Les prestations sur devis nécessitent l’acceptation du devis avant intervention. Les modifications de périmètre et les suppléments font l’objet d’un accord préalable. Les créneaux sont confirmés par l’agence selon ses disponibilités. Sauf accord différent, la commande est exécutée dans les trente jours francs suivant la confirmation de sa réception.",
    ],
  },
  {
    id: "art-3",
    title: "3. Prix, options et paiement",
    paragraphs: [
      "Les prix sont exprimés en dirhams marocains. Le montant final communiqué au consommateur avant son engagement inclut les taxes et les frais obligatoires applicables. Les prix d’appel ne constituent pas un devis définitif. Le transport, les options et les tâches supplémentaires sont précisés avant confirmation. En cas de zone à qualifier, les frais sont confirmés par l’équipe. Les remises d’abonnement s’appliquent au montant de main-d’œuvre éligible, y compris le grand ménage intégré, et non au transport ni aux options.",
      "Les règlements peuvent être effectués en espèces, par virement ou par chèque. Aucun paiement en ligne ni prélèvement automatique n’est prévu. Le ménage standard et le grand ménage ponctuels sont réglés après intervention. Pour le fin de chantier et le post-sinistre des particuliers, un acompte de 50 % du devis accepté est demandé avant intervention et le solde est réglé à réception de la prestation convenue.",
    ],
  },
  {
    id: "art-4",
    title: "4. Abonnements de ménage",
    paragraphs: [
      "L’abonnement est souscrit sans engagement au-delà du mois souscrit. Le montant dépend des passages réellement programmés, des heures, de l’effectif, de la fréquence et des options convenues. Un grand ménage intégré remplace le dernier passage standard du mois, avec la remise de fréquence applicable. Le kit de produits et les textiles, s’ils sont choisis, sont facturés une seule fois au démarrage, puis sur demande.",
      "Le premier mois est réglé au début de la période souscrite. Pour le mois suivant, la facture est adressée du 15 au 20. Le paiement doit intervenir avant le 25. Le planning est arrêté le 25. À défaut de paiement, l’abonnement n’est pas renouvelé pour le mois suivant. Une reprise reste soumise aux disponibilités. L’agence privilégie la même intervenante dans la mesure du possible.",
    ],
  },
  {
    id: "art-5",
    title: "5. Annulation et report du ménage",
    paragraphs: [],
    subsections: [
      {
        subtitle: "Ménage standard et grand ménage ponctuels",
        paragraphs: [
          "Le client est invité à signaler son annulation ou sa demande de modification au moins 24 heures à l’avance. En cas d’annulations tardives répétées, un acompte peut être demandé pour une réservation future. Aucun barème automatique d’annulation ponctuelle supplémentaire n’est fixé par ces conditions.",
        ],
      },
      {
        subtitle: "Abonnement, y compris le grand ménage intégré",
        paragraphs: [
          "Une demande de report formulée au moins 24 heures avant le passage peut être satisfaite dans le même mois, selon disponibilité. Deux reports à l’initiative du client sont possibles par mois. Au-delà, une dérogation du service client est nécessaire. Si aucun créneau n’est disponible malgré le respect des conditions, ou si une dérogation est refusée, le traitement financier est examiné au cas par cas, sans avoir ni remboursement automatique, sous réserve des droits légaux. Cette disposition ne s’étend pas au refus par le client d’un créneau disponible proposé.",
          "Pour une annulation à moins de 24 heures, le passage est facturé, sauf dérogation exceptionnelle de la direction. En cas d’absence, l’équipe contacte le client par téléphone et WhatsApp et attend 30 minutes. Si le client demeure injoignable et l’accès impossible, le passage est facturé, sauf dérogation exceptionnelle. Un passage déjà réglé ne fait pas l’objet d’un second encaissement.",
          "Si l’agence annule, elle propose en priorité un remplacement le jour même selon disponibilité, ou un autre créneau sans supplément. Si le passage ne peut être reprogrammé, le client choisit entre un avoir pour le mois suivant et le remboursement du montant payé pour le passage. Les reports imputables à l’agence ne comptent pas dans le plafond des reports client.",
        ],
      },
    ],
  },
  {
    id: "art-6",
    title: "6. Fin de chantier et post-sinistre",
    paragraphs: [
      "En cas d’annulation par le client au moins 48 heures avant le début convenu, l’acompte est remboursé intégralement. En deçà de ce délai, il peut être retenu, sous réserve des droits impératifs du consommateur. Le premier report demandé au moins 48 heures à l’avance est gratuit, selon disponibilité. L’acompte est affecté au nouveau créneau. Les reports supplémentaires et tardifs sont étudiés par le service client au cas par cas.",
      "Lorsque l’annulation est imputable à Agence Ménage, le client peut choisir une reprogrammation sans supplément ou le remboursement intégral de son acompte. En post-sinistre, le client règle directement l’agence et effectue lui-même les démarches éventuelles auprès de son assureur. Aucun tiers payant ni remboursement par l’assurance n’est garanti.",
      "Pour le nettoyage de fin de chantier, les travaux doivent être achevés, les gravats évacués, l’accès sécurisé et les moyens nécessaires (eau et électricité) disponibles. Les traitements lourds et accès spéciaux sont définis au devis. Pour le post-sinistre, l’intervention est subordonnée à la sécurisation du site. Le service ne se substitue pas aux secours, à la réparation ou aux traitements spécialisés non convenus.",
    ],
  },
  {
    id: "art-7",
    title: "7. Airbnb (usage non professionnel)",
    paragraphs: [
      "À Marrakech, le transport est facturé 50 DH par intervenante et par rotation. Le chargé de compte confirme les prix, le périmètre, les options disponibles et les créneaux de rotation. Le paiement est organisé par passage ou à la semaine, sans engagement, selon l’accord conclu. Les photos de contrôle sont incluses selon l’offre. Le linge et le réassort sont proposés uniquement à Casablanca. La garantie corrective de 24 heures s’applique selon les conditions de l’offre convenue. Les conditions spécifiques de la rotation sont communiquées avant engagement. Les règles d’annulation des abonnements de ménage domestique ne sont pas automatiquement transposées à Airbnb.",
    ],
  },
  {
    id: "art-8",
    title: "8. Qualité, assurance et réclamations",
    paragraphs: [
      "Après information et lorsque cela est nécessaire et permis, des photos limitées aux zones traitées servent au contrôle, au suivi et au règlement des réclamations. Elles excluent personnes, documents et détails privés. Seuls les destinataires habilités y accèdent. Suppression sous 90 jours dès la prise, plus tôt si possible, sauf preuve isolée pour un litige. Aucune publicité sans accord distinct. Les codes d’accès sont retirés dès la fin du besoin ou en cas de changement ou de résiliation.",
      "En cas de mauvaise exécution de la prestation convenue imputable à Agence Ménage, une intervention corrective gratuite est organisée selon disponibilité, sans préjudice des droits légaux du client. Une demande supplémentaire ou hors périmètre peut donner lieu à une proposition complémentaire, après accord du client.",
      "L’assurance spécifique contre la casse est soumise aux garanties et exclusions du contrat applicable. Une déclaration n’emporte pas d’indemnisation automatique. Le client peut contacter l’agence pour signaler un incident et obtenir les conditions applicables. Cette assurance ne limite pas les responsabilités légales du prestataire.",
    ],
  },
  {
    id: "art-9",
    title: "9. Rétractation des contrats à distance (Loi n° 31-08)",
    paragraphs: [
      "Lorsque les dispositions de la loi marocaine n° 31-08 sur les contrats à distance s’appliquent, le consommateur peut se rétracter sans justification ni pénalité pendant sept jours francs à partir de l’acceptation de l’offre de services. Ce délai est porté à trente jours francs dans le cas de défaut de confirmation écrite des informations visées par les articles 29 et 32, conformément à l’article 36.",
      "Le client peut notifier sa rétractation au service client, notamment par courriel, téléphone ou courrier, sans frais supplémentaires imposés par l’agence. Il peut indiquer sa référence de commande afin de faciliter le traitement, sans que cela constitue une condition supplémentaire à l’exercice de son droit.",
      "Si le client souhaite que le service commence avant la fin du délai légal, son accord doit être recueilli séparément et de façon explicite. Selon l’article 38, lorsque l’exécution a effectivement commencé avec cet accord avant la fin des sept jours francs, le droit de rétractation ne s’exerce plus, sauf accord contraire entre les parties. La simple réservation ou acceptation des CGV ne suffit pas à établir que l’exécution a commencé.",
      "En cas de rétractation valablement exercée, les sommes versées sont intégralement restituées sans délai et au plus tard dans les quinze jours francs suivant son exercice. Les préavis et retenues d’annulation commerciale des articles précédents ne peuvent pas faire obstacle aux droits impératifs du consommateur.",
    ],
  },
  {
    id: "art-10",
    title: "10. Remboursements et règlement des différends",
    paragraphs: [
      "Tout remboursement dû par Agence Ménage est effectué sous sept jours ouvrés, ou plus tôt si la loi l’exige. Les dispositions légales imposant une restitution sans délai et leurs délais maximaux demeurent applicables, notamment en cas de rétractation ou d’indisponibilité du service commandé. En cas d’indisponibilité empêchant l’exécution, nous vous informons et remboursons sans délai, au plus tard dans les quinze jours francs du paiement. Au-delà, les sommes portent intérêt au taux légal. Les conditions commerciales ne limitent pas les droits et recours légaux.",
      "En cas de différend, le client peut contacter le service client pour rechercher une solution amiable, sans obligation de renoncer aux voies de recours ou aux juridictions compétentes. En cas de litige de consommation, le tribunal de première instance est compétent. Le consommateur choisit celui de son domicile, de sa résidence ou du lieu du fait ayant causé le préjudice.",
    ],
  },
  {
    id: "art-11",
    title: "11. Contact et données personnelles",
    paragraphs: [
      "AGENCE MENAGE SARL AU — Siège social et courrier : 96, boulevard d’Anfa, Résidence Le Printemps d’Anfa, 7e étage, n° 71, Casablanca, Maroc. Accueil commercial : 36, boulevard d’Anfa, Résidence Anafee A, n° 78, 7e étage, Casablanca. E-mail : contact@agencemenage.ma. Fixe : 05 22 20 02 39. Mobile : 06 64 22 67 90. WhatsApp : 06 64 33 14 63. Les appels de suivi ou de réclamation ne font pas l’objet d’une surtaxe imposée par l’agence. Consulter la politique de confidentialité pour les traitements de données.",
    ],
  },
];

const AR_ARTICLES: CgvArticle[] = [
  {
    id: "ar-1",
    title: "١. هوية الشركة ونطاق التطبيق",
    paragraphs: [
      "شركة أجانس ميناج ذات المسؤولية المحدودة بشريك وحيد (AGENCE MENAGE SARL AU)، رأسمالها 100000 درهم. مقرها الاجتماعي 96 شارع أنفا، إقامة لو برانتان دانفا، الطابق السابع رقم 71، الدار البيضاء، المغرب. السجل التجاري بالدار البيضاء 704771 والمعرف الضريبي 71002832 والمعرف الموحد للمقاولة 003854034000063. يمثلها مسيرها مهدي حاريت (Mehdi HARIT). ترد بيانات الاتصال في البند 11 والإشعارات القانونية.",
      "تشمل هذه الشروط خدمات المستهلك لأغراض غير مهنية، وهي التنظيف العادي والاشتراك والتنظيف الشامل وتنظيف نهاية الأشغال وما بعد الحوادث وخدمة مساكن الإيجار القصير عند الاستعمال غير المهني. تخضع خدمات الشركات والمكاتب وتدبير الموارد البشرية والتدبير الشامل وخدمات إدارة المساكن المهنية لعروض وعقود مستقلة.",
    ],
  },
  {
    id: "ar-2",
    title: "٢. الطلب وعرض السعر والتأكيد",
    paragraphs: [
      "إرسال طلب عبر الموقع لا يؤكد الموعد. قبل الالتزام نحدد الخدمة ونطاقها والموعد والسعر الإجمالي والمصاريف والأداء وصلاحية العرض والشروط. يمكن للزبون مراجعة اختياراته وتصحيحها ثم قبول العرض والشروط صراحة. لا يعد الصمت قبولا. نرسل تأكيدا على دعامة دائمة يضم الشروط ومعلومات التتبع والشكايات والتراجع. يلزم قبول عرض السعر قبل التنفيذ والموافقة المسبقة على أي تغيير أو زيادة. تؤكد الوكالة المواعيد حسب المتاح. ينفذ الطلب خلال ثلاثين يوما كاملة من تأكيد استلامه ما لم يتفق على خلاف ذلك.",
    ],
  },
  {
    id: "ar-3",
    title: "٣. الأسعار والأداء",
    paragraphs: [
      "السعر النهائي بالدرهم شامل للضرائب والتكاليف الإلزامية. الأسعار الابتدائية ليست عرضا نهائيا. نحدد النقل والخيارات والمهام الإضافية وتكاليف المناطق الخاصة قبل التأكيد. يطبق تخفيض الاشتراك على اليد العاملة المؤهلة بما فيها التنظيف الشامل المدمج دون النقل والخيارات. الأداء نقدا أو بتحويل أو بشيك دون أداء إلكتروني أو اقتطاع تلقائي. يؤدى التنظيف العادي والشامل المنفرد بعد الخدمة. لنهاية الأشغال وما بعد الحوادث تؤدى دفعة مقدمة قدرها النصف والباقي عند تسلم الخدمة المتفق عليها.",
    ],
  },
  {
    id: "ar-4",
    title: "٤. الاشتراكات",
    paragraphs: [
      "الالتزام لشهر واحد حسب الزيارات والساعات والعدد والتواتر والخيارات. يحل التنظيف الشامل المدمج محل آخر زيارة عادية بالتخفيض المناسب. تحتسب عدة المواد والمنسوجات المختارة عند البداية ثم عند الطلب. يؤدى الشهر الأول في بدايته. ترسل فاتورة الشهر التالي بين 15 و20 ويؤدى المبلغ قبل يوم 25، يوم تثبيت البرنامج. عدم الأداء يعني عدم التجديد والعودة رهينة بالإمكانات. نعطي الأولوية لنفس العاملة قدر الإمكان.",
    ],
  },
  {
    id: "ar-5",
    title: "٥. الإلغاء والتأجيل",
    paragraphs: [
      "للخدمة العادية أو الشاملة المنفردة يرجى الإخبار قبل 24 ساعة على الأقل. عند تكرار الإلغاء المتأخر قد نطلب دفعة مقدمة لحجز لاحق. لا توجد رسوم إضافية تلقائية لإلغاء الخدمة المنفردة.",
      "في الاشتراك بما فيه التنظيف الشامل المدمج يمكن طلب تأجيل زيارتين شهريا داخل الشهر، قبل 24 ساعة على الأقل وحسب المتاح. أي طلب إضافي يحتاج إلى استثناء من خدمة الزبناء. إن لم يتوفر موعد رغم احترام الشروط أو رفض الاستثناء يدرس الأثر المالي لكل حالة دون رصيد أو إرجاع تلقائي مع حفظ الحقوق القانونية. لا يشمل ذلك رفض الزبون موعدا متاحا عرض عليه.",
      "تحتسب الزيارة إذا ألغيت قبل أقل من 24 ساعة إلا باستثناء من الإدارة. عند الغياب نتصل هاتفيا وعبر واتساب وننتظر 30 دقيقة. عند تعذر الاتصال والدخول تحتسب الزيارة إلا باستثناء ولا تستوفى مرتين. إذا ألغت الوكالة اقترحت تعويضا في اليوم نفسه حسب المتاح أو موعدا آخر دون زيادة. إذا تعذرت البرمجة يختار الزبون رصيدا للشهر التالي أو استرداد قيمة الزيارة. لا تخصم تأجيلات الوكالة من حصة الزبون.",
    ],
  },
  {
    id: "ar-6",
    title: "٦. نهاية الأشغال وما بعد الحوادث",
    paragraphs: [
      "ترد الدفعة كاملة عند الإلغاء قبل 48 ساعة على الأقل وقد تحتفظ بها الوكالة بعد ذلك مع حفظ الحقوق الإلزامية. التأجيل الأول المطلوب قبل 48 ساعة على الأقل مجاني حسب المتاح وتنقل الدفعة للموعد الجديد. تدرس باقي الطلبات كل حالة على حدة. إذا ألغت الوكالة يختار الزبون بين موعد جديد دون زيادة ورد كامل الدفعة. بعد الحوادث يؤدي الزبون للوكالة ويتولى ملف التأمين بنفسه دون ضمان التعويض أو أداء طرف ثالث.",
      "يجب انتهاء الأشغال وإزالة الأنقاض وتأمين الدخول وتوفير الماء والكهرباء. تحدد المعالجات الثقيلة ووسائل الولوج الخاصة في العرض. بعد الحوادث يجب تأمين المكان ولا تعوض الخدمة الإنقاذ أو الإصلاح أو المعالجة المتخصصة غير المتفق عليها.",
    ],
  },
  {
    id: "ar-7",
    title: "٧. مساكن الإيجار القصير",
    paragraphs: [
      "في مراكش النقل 50 درهما لكل عاملة عن كل زيارة. يؤكد المكلف الأسعار والنطاق والخيارات والمواعيد. الأداء لكل زيارة أو أسبوعيا دون التزام حسب الاتفاق. صور المراقبة حسب العرض. البياضات وإعادة التموين في الدار البيضاء فقط. ضمان التصحيح خلال 24 ساعة حسب العرض. تعلن الشروط قبل الالتزام ولا تطبق قواعد إلغاء الاشتراك المنزلي تلقائيا.",
    ],
  },
  {
    id: "ar-8",
    title: "٨. الجودة والتأمين والشكايات",
    paragraphs: [
      "بعد الإخبار وعند الضرورة وفي الحدود المسموح بها، تقتصر الصور على أماكن الخدمة للتتبع ومراقبة الجودة ومعالجة الشكايات. تستبعد الأشخاص والوثائق والتفاصيل الخاصة، ويقتصر الاطلاع عليها على المخولين. تحذف في أجل أقصاه 90 يوما من التقاطها أو قبل ذلك عند انتفاء الحاجة، باستثناء دليل معزول لنزاع. لا استعمال إشهاريا دون موافقة مستقلة. تزال رموز الولوج فور انتفاء الحاجة أو التغيير أو الفسخ.",
      "عند تقصير الوكالة في الخدمة المتفق عليها ننظم تدخلا تصحيحيا مجانيا حسب المتاح مع حفظ الحقوق. المهام الإضافية بعرض وموافقة. يخضع تأمين الكسر لشروط العقد واستثناءاته ولا يضمن التصريح تعويضا تلقائيا. يمكن إبلاغ الوكالة وطلب الشروط دون تقييد مسؤولياتها القانونية.",
    ],
  },
  {
    id: "ar-9",
    title: "٩. التراجع عن العقود المبرمة عن بعد (القانون 31.08)",
    paragraphs: [
      "عندما تطبق أحكام القانون 31.08 يمكن للمستهلك التراجع دون تعليل أو غرامة خلال سبعة أيام كاملة من قبول عرض الخدمة. يمتد الأجل إلى ثلاثين يوما كاملة عند عدم التأكيد الكتابي للمعلومات المنصوص عليها في المادتين 29 و32 وفق المادة 36.",
      "يمكن إخبار خدمة الزبناء بالبريد الإلكتروني أو الهاتف أو المراسلة دون مصاريف إضافية تفرضها الوكالة. يستحسن ذكر مرجع الطلب لتسهيل معالجته دون أن يكون شرطا. إذا رغب المستهلك في بدء الخدمة مبكرا تؤخذ موافقته الصريحة بشكل مستقل. طبقا للمادة 38 ينتهي حق التراجع عند بدء التنفيذ فعلا بموافقته قبل نهاية الأيام السبعة الكاملة إلا إذا اتفق على خلاف ذلك. مجرد الحجز أو قبول الشروط لا يثبت بدء التنفيذ.",
      "ترد المبالغ المدفوعة كاملة دون تأخير وفي أجل لا يتجاوز خمسة عشر يوما كاملة من ممارسة الحق. لا تعطل شروط الإلغاء والاقتطاعات التجارية حقوق المستهلك الإلزامية.",
    ],
  },
  {
    id: "ar-10",
    title: "١٠. الاسترداد وتسوية النزاعات",
    paragraphs: [
      "ترد الوكالة أي مبلغ مستحق خلال سبعة أيام عمل أو قبل ذلك إذا فرض القانون. تبقى أحكام الإرجاع الفوري والآجال القانونية سارية خصوصا عند التراجع أو تعذر الخدمة. عند تعذر تقديم الخدمة نخبر المستهلك ونرد المبلغ فورا وفي أجل لا يتجاوز خمسة عشر يوما كاملة من تاريخ الأداء. بعد الأجل تستحق الفوائد القانونية. لا تحد الشروط من الحقوق والطعون القانونية. يمكن طلب حل ودي دون التنازل عن القضاء. تختص المحكمة الابتدائية حصريا ويختار المستهلك محكمة موطنه أو محل إقامته أو مكان وقوع الفعل المسبب للضرر.",
    ],
  },
  {
    id: "ar-11",
    title: "١١. الاتصال والمعطيات الشخصية",
    paragraphs: [
      "للمراسلة يستعمل المقر الاجتماعي في البند الأول. الاستقبال التجاري في 36 شارع أنفا، إقامة أنافي أ، رقم 78، الطابق السابع، الدار البيضاء. لا تفرض الوكالة زيادة على مكالمات التتبع والشكايات. يرجى الاطلاع على سياسة الخصوصية. contact@agencemenage.ma • 05 22 20 02 39 • 06 64 22 67 90 • WhatsApp 06 64 33 14 63.",
    ],
  },
];

function buildDurableHtml(lang: CgvLang): string {
  const articles = lang === "ar" ? AR_ARTICLES : FR_ARTICLES;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const title =
    lang === "ar"
      ? "الشروط العامة للبيع للأفراد — AGENCE MENAGE SARL AU"
      : "Conditions Générales de Vente des particuliers — AGENCE MENAGE SARL AU";

  const bodyHtml = articles
    .map((art) => {
      const pHtml = art.paragraphs.map((p) => `<p>${p}</p>`).join("");
      const subHtml = (art.subsections || [])
        .map(
          (s) =>
            `<h3>${s.subtitle}</h3>${s.paragraphs.map((p) => `<p>${p}</p>`).join("")}`
        )
        .join("");
      return `<section><h2>${art.title}</h2>${pHtml}${subHtml}</section>`;
    })
    .join("");

  return `<!doctype html><html lang="${lang}" dir="${dir}"><meta charset="utf-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#193648;line-height:1.6}h1{color:#04685e;border-bottom:2px solid #168679;padding-bottom:8px}h2{color:#04685e;margin-top:20px}p{margin:8px 0}</style><body><h1>${title}</h1><p><small>${CGV_VERSION}</small></p>${bodyHtml}</body></html>`;
}

export default function ConditionsGeneralesClient() {
  const [lang, setLang] = useState<CgvLang>("fr");
  const articles = lang === "ar" ? AR_ARTICLES : FR_ARTICLES;

  const handleDownloadDurableCopy = (targetLang: CgvLang) => {
    const html = buildDurableHtml(targetLang);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      targetLang === "ar"
        ? "CGV_Particuliers_Agence_Menage_AR.html"
        : "CGV_Particuliers_Agence_Menage_FR.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Bandeau périmètre particuliers vs B2B */}
      <div
        style={{
          background: "#eff8f5",
          border: "1px solid #b9ded4",
          borderRadius: 14,
          padding: "16px 18px",
          fontSize: 14,
          lineHeight: 1.6,
        }}
      >
        <p style={{ margin: 0, fontWeight: 700, color: "#075951" }}>
          Conditions des particuliers en bref (hors contrats professionnels B2B)
        </p>
        <p style={{ margin: "6px 0 0", color: "#193648" }}>
          Une demande ne vous engage pas. Nous confirmons le prix total et le créneau avant votre
          accord. L&apos;abonnement se renouvelle au mois par paiement avant le 25. Pour modifier
          votre passage, prévenez-nous au moins 24 h avant, ou 48 h pour une fin de chantier ou un
          post-sinistre. Vos droits légaux de rétractation (Loi n° 31-08) restent applicables. Les
          prestations B2B (bureaux, conciergeries, Gestion RH, Gestion 360°) relèvent de devis et
          contrats professionnels distincts.
        </p>
      </div>

      {/* Sélecteur de langue FR / AR + Copie durable */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div role="tablist" aria-label="Langue des CGV" style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "fr"}
            onClick={() => setLang("fr")}
            style={{
              padding: "9px 16px",
              borderRadius: 999,
              border: "1.5px solid #04685e",
              background: lang === "fr" ? "#04685e" : "#fff",
              color: lang === "fr" ? "#fff" : "#04685e",
              fontWeight: 700,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            Français (FR)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "ar"}
            onClick={() => setLang("ar")}
            style={{
              padding: "9px 16px",
              borderRadius: 999,
              border: "1.5px solid #04685e",
              background: lang === "ar" ? "#04685e" : "#fff",
              color: lang === "ar" ? "#fff" : "#04685e",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            العربية (AR)
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            onClick={() => handleDownloadDurableCopy("fr")}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Télécharger copie durable (FR)
          </button>
          <button
            type="button"
            onClick={() => handleDownloadDurableCopy("ar")}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#0f172a",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            تحميل نسخة دائمة (AR)
          </button>
        </div>
      </div>

      {/* Articles dépliables (ouverts par défaut pour accessibilité, SEO et impression) */}
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        lang={lang}
        style={{
          background: "#fff",
          border: "1px solid var(--line)",
          borderRadius: 18,
          padding: "24px 22px",
          display: "grid",
          gap: 14,
          fontSize: lang === "ar" ? 16 : 14.5,
          lineHeight: lang === "ar" ? 1.85 : 1.65,
          textAlign: lang === "ar" ? "right" : "left",
        }}
      >
        <p style={{ margin: 0, fontSize: 12.5, color: "#64748b" }}>{CGV_VERSION}</p>

        {articles.map((art) => (
          <details
            key={art.id}
            open
            style={{
              borderBottom: "1px solid #e2e8f0",
              paddingBottom: 12,
            }}
          >
            <summary
              style={{
                fontSize: lang === "ar" ? 18 : 16.5,
                fontWeight: 800,
                color: "#04685e",
                cursor: "pointer",
                padding: "4px 0",
              }}
            >
              {art.title}
            </summary>
            <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
              {art.paragraphs.map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {p}
                </p>
              ))}
              {art.subsections?.map((sub, sIdx) => (
                <div key={sIdx} style={{ marginTop: 6 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px", color: "#0f172a" }}>
                    {sub.subtitle}
                  </h3>
                  {sub.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} style={{ margin: "0 0 6px" }}>
                      {p}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ))}

        {/* Exemple facultatif de rétractation */}
        <section
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: "14px 16px",
            marginTop: 6,
          }}
        >
          <h2 style={{ fontSize: 15.5, fontWeight: 800, color: "#04685e", margin: "0 0 8px" }}>
            {lang === "ar" ? "نموذج اختياري للتراجع" : "Exemple de notification de rétractation (facultatif)"}
          </h2>
          {lang === "ar" ? (
            <p style={{ margin: 0 }}>
              أخبركم بتراجعي عن الطلب (رقم المرجع) المقبول بتاريخ (التاريخ) والمتعلق بخدمة
              (الخدمة). الاسم وبيانات الاتصال : (الاسم الكامل، الهاتف والبريد الإلكتروني). يُرسل إلى
              contact@agencemenage.ma أو إلى المقر الاجتماعي.
            </p>
          ) : (
            <p style={{ margin: 0 }}>
              « Je vous informe que je me rétracte de ma commande (référence), acceptée le (date),
              pour (prestation). Nom et coordonnées : (nom complet, téléphone et e-mail). » À
              adresser à{" "}
              <SafeEmailLink
                email="contact@agencemenage.ma"
                className="font-bold text-[#007e6d] underline"
              />{" "}
              ou au siège social.
            </p>
          )}
        </section>

        <p style={{ margin: "6px 0 0", fontSize: 13.5 }}>
          {lang === "ar" ? (
            <>
              لمزيد من التفاصيل حول معالجة المعطيات الشخصية، يرجى الاطلاع على{" "}
              <Link href="/confidentialite" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                سياسة الخصوصية
              </Link>
              .
            </>
          ) : (
            <>
              Consultez également nos{" "}
              <Link href="/mentions-legales" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                Mentions légales
              </Link>{" "}
              et notre{" "}
              <Link href="/confidentialite" style={{ color: "var(--green)", fontWeight: 700, textDecoration: "underline" }}>
                Politique de confidentialité et cookies
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </div>
  );
}
