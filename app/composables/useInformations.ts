import type { Component } from "vue";

export type CleSection = "identite" | "email" | "motDePasse";

export interface ChampInformations {
  nom: string;
  libelle: string;
  type?: string;
  autocomplete?: string;
  minlength?: number;
  readonly?: boolean;
}

export interface SectionInformations {
  cle: CleSection;
  icone: Component;
  titre: string;
  texte: string;
  bouton: string;
  succes: string;
  champs: ChampInformations[];
  uneColonne?: boolean;
}

export function useInformations() {
  const { t } = useI18n();
  const { utilisateur } = useUtilisateur();

  const valeurs: Record<CleSection, Record<string, string>> = {
    identite: reactive({
      prenom: utilisateur.value?.prenom ?? "",
      nom: utilisateur.value?.nom ?? "",
    }),
    email: reactive({
      actuelle: computed(() => utilisateur.value?.email ?? ""),
      nouvelle: "",
    }),
    motDePasse: reactive({ actuel: "", nouveau: "" }),
  };

  const actions: Record<CleSection, () => Promise<void>> = {
    async identite() {
      if (!valeurs.identite.prenom?.trim() || !valeurs.identite.nom?.trim()) throw { code: "IDENTITE" };
      const reponse = await $fetch<{ prenom: string; nom: string }>(
        "/api/moi",
        {
          method: "PATCH",
          body: valeurs.identite,
        },
      );
      if (utilisateur.value) Object.assign(utilisateur.value, reponse);
    },
    // Neon Auth n'autorise pas ce changement : notre serveur s'en charge (server/api/moi/email.patch.ts).
    async email() {
      if (valeurs.email.nouvelle?.trim().toLowerCase() === valeurs.email.actuelle?.toLowerCase()) {
        throw { code: "MEME_EMAIL" };
      }
      const { email } = await $fetch<{ email: string }>("/api/moi/email", {
        method: "PATCH",
        body: { email: valeurs.email.nouvelle },
      });
      if (utilisateur.value) utilisateur.value.email = email;
      valeurs.email.nouvelle = "";
    },
    async motDePasse() {
      if (valeurs.motDePasse.actuel === valeurs.motDePasse.nouveau) throw { code: "MEME_MOT_DE_PASSE" };
      const { error } = await useClientAuth().changePassword({
        currentPassword: valeurs.motDePasse.actuel ?? "",
        newPassword: valeurs.motDePasse.nouveau ?? "",
        revokeOtherSessions: true,
      });
      if (error) throw error;
      Object.assign(valeurs.motDePasse, { actuel: "", nouveau: "" });
    },
  };

  // Message d'erreur pour la personne : jamais le détail technique du serveur.
  // Erreurs de nos routes ($fetch : statusCode, data.code), de Neon Auth (status, code)
  // ou des vérifications ci-dessus ({ code }).
  function messageErreur(cle: CleSection, e: unknown) {
    const erreur = e as { statusCode?: number; status?: number; code?: string; data?: { code?: string } };
    const code = erreur.data?.code ?? erreur.code;
    const statut = erreur.statusCode ?? erreur.status;
    const message = (nom: string) => t(`compte.informations.erreurs.${nom}`);

    if (import.meta.client && !navigator.onLine) return message("reseau");
    if (statut === 401) return message("session");
    if (statut === 429) return message("tropDeTentatives");
    switch (code) {
      case "IDENTITE":
        return message("identite");
      case "MEME_EMAIL":
        return message("memeEmail");
      case "INVALID_EMAIL":
        return message("emailInvalide");
      case "EMAIL_INDISPONIBLE":
        return message("emailIndisponible");
      case "INVALID_PASSWORD":
        return message("motDePasseActuel");
      case "MEME_MOT_DE_PASSE":
        return message("memeMotDePasse");
      case "PASSWORD_TOO_SHORT":
        return message("motDePasseCourt");
      case "PASSWORD_TOO_LONG":
        return message("motDePasseLong");
    }
    // Saisie refusée par la validation de nos routes.
    if (statut === 400 && cle !== "motDePasse") return message(cle === "identite" ? "identite" : "emailInvalide");
    return message("generique");
  }

  const envoi = ref<CleSection | null>(null);
  const retours = reactive<
    Partial<Record<CleSection, { ok: boolean; erreur?: string }>>
  >({});

  async function envoyer(cle: CleSection) {
    envoi.value = cle;
    delete retours[cle];
    try {
      await actions[cle]();
      retours[cle] = { ok: true };
    } catch (e) {
      retours[cle] = { ok: false, erreur: messageErreur(cle, e) };
    } finally {
      envoi.value = null;
    }
  }

  return { valeurs, envoi, retours, envoyer };
}
