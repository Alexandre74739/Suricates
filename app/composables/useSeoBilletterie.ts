// Prix lus en base : la description suit les changements de l'admin.
export function useSeoBilletterie(
  prixDe: (cle: "plein" | "reduit") => number,
  questions: string[],
) {
  const { t } = useI18n();
  const { formatPrix } = useFormatage();

  const description = () =>
    t("billetterie.seo.description", {
      plein: formatPrix(prixDe("plein")),
      reduit: formatPrix(prixDe("reduit")),
    });

  useSeoMeta({
    title: () => t("billetterie.seo.titre"),
    description,
    ogTitle: () => t("billetterie.seo.titre"),
    ogDescription: description,
  });

  useHead({
    script: () => [
      {
        type: "application/ld+json",
        key: "faq-billetterie",
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map((cle) => ({
            "@type": "Question",
            name: t(`billetterie.faq.questions.${cle}.question`),
            acceptedAnswer: {
              "@type": "Answer",
              text: t(`billetterie.faq.questions.${cle}.reponse`),
            },
          })),
        }),
      },
    ],
  });
}
