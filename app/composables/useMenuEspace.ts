import type { Component } from "vue";
import {
  ChartColumn,
  House,
  LayoutDashboard,
  PawPrint,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Ticket,
  UserRound,
} from "lucide-vue-next";
import { aLeDroit, ROLES_EMPLOYES, type Exigences } from "#shared/droits";

type LienEspace = {
  to: string;
  libelle: string;
  icone: Component;
  section: string;
  exigences: Exigences;
};

export function useMenuEspace() {
  const { t } = useI18n();
  const route = useRoute();
  const localePath = useLocalePath();
  const { utilisateur } = useUtilisateur();

  const liens = computed<LienEspace[]>(() => [
    {
      to: "/compte",
      libelle: t("header.compte"),
      icone: House,
      section: t("header.compte"),
      exigences: { roles: ["CLIENT"] },
    },
    {
      to: "/compte/billetterie",
      libelle: t("compte.nav.billets"),
      icone: Ticket,
      section: t("header.compte"),
      exigences: { roles: ["CLIENT"] },
    },
    {
      to: "/compte/informations",
      libelle: t("compte.nav.infos"),
      icone: UserRound,
      section: t("header.compte"),
      exigences: { roles: ["CLIENT"] },
    },
    {
      to: "/compte/parametres",
      libelle: t("compte.nav.parametres"),
      icone: Settings,
      section: t("header.compte"),
      exigences: { roles: ["CLIENT"] },
    },
    {
      to: "/admin",
      libelle: "Administration",
      icone: ShieldCheck,
      section: "Gestion du parc",
      exigences: { roles: ["ADMIN"] },
    },
    {
      to: "/employe",
      libelle: "Tableau de bord",
      icone: LayoutDashboard,
      section: "Gestion du parc",
      exigences: { roles: ROLES_EMPLOYES },
    },
    {
      to: "/employe/accueil/caisse",
      libelle: "Caisse",
      icone: ShoppingCart,
      section: "Pôle accueil",
      exigences: { pole: "ACCUEIL" },
    },
    {
      to: "/employe/accueil/frequentation",
      libelle: "Fréquentation",
      icone: ChartColumn,
      section: "Pôle accueil",
      exigences: { pole: "ACCUEIL" },
    },
    {
      to: "/employe/soins",
      libelle: "Soins",
      icone: PawPrint,
      section: "Pôle soins",
      exigences: { pole: "SOINS" },
    },
  ]);

  return computed(() => {
    const visibles = liens.value.filter(
      (lien) =>
        utilisateur.value && aLeDroit(utilisateur.value, lien.exigences),
    );
    const plusieursSections =
      new Set(visibles.map((lien) => lien.section)).size > 1;
    return visibles.map((lien) => ({
      to: localePath(lien.to),
      libelle: lien.libelle,
      icone: lien.icone,
      section: plusieursSections ? lien.section : undefined,
      actif: route.path === localePath(lien.to),
    }));
  });
}
