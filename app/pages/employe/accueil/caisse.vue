<script setup lang="ts">
import { ScanLine, ShoppingCart } from "lucide-vue-next";

definePageMeta({ middleware: "pole" });
useSeoMeta({ title: "Caisse", robots: "noindex" });

const ONGLETS = [
  {
    valeur: "vente",
    libelle: "Vente",
    icone: ShoppingCart,
    texte:
      "Choisissez les quantités, encaissez, puis remettez les bracelets : le visiteur peut entrer tout de suite. Aucune information personnelle n'est demandée.",
  },
  {
    valeur: "controle",
    libelle: "Contrôle",
    icone: ScanLine,
    texte:
      "Billets achetés en ligne : scannez le QR code ou saisissez la commande, vérifiez la date, remettez les bracelets, puis validez l'entrée.",
  },
];

const route = useRoute();
const onglet = computed({
  get: () => (route.query.onglet === "controle" ? "controle" : "vente"),
  set: (valeur) =>
    navigateTo(
      { query: valeur === "vente" ? {} : { onglet: valeur } },
      { replace: true },
    ),
});
const texte = computed(
  () => ONGLETS.find((o) => o.valeur === onglet.value)!.texte,
);
</script>

<template>
  <EmployeEspace titre="Caisse" :texte="texte">
    <div
      class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between"
    >
      <div
        class="rounded-xl bg-white p-1.5 shadow-sm sm:self-start xl:self-auto"
      >
        <UiChoix
          v-model="onglet"
          :options="ONGLETS"
          aria-label="Mode de la caisse"
          class="*:flex-1 sm:*:flex-none"
        />
      </div>
      <EmployeAccueilEtatJour />
    </div>

    <KeepAlive>
      <EmployeAccueilVente v-if="onglet === 'vente'" key="vente" />
      <EmployeAccueilControle v-else key="controle" />
    </KeepAlive>
  </EmployeEspace>
</template>
