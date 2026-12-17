import { AGE_MINIMUM_COMPTE } from "#shared/droits";

// Traduit une erreur de Neon Auth (Better Auth) ou de notre relais /api/auth en message pour le visiteur.
export function useErreurAuth() {
  const { t } = useI18n();

  return (erreur: { code?: string; status?: number } | null | undefined) => {
    if (!erreur) return null;
    if (erreur.status === 429) return t("auth.erreurs.tropDeTentatives");
    switch (erreur.code) {
      case "INVALID_EMAIL_OR_PASSWORD":
        return t("auth.erreurs.identifiants");
      case "USER_ALREADY_EXISTS":
      case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
        return t("auth.erreurs.existe");
      case "INVALID_PASSWORD":
        return t("auth.erreurs.motDePasseIncorrect");
      case "PASSWORD_TOO_SHORT":
        return t("auth.erreurs.motDePasseCourt");
      case "INVALID_EMAIL":
        return t("auth.erreurs.emailInvalide");
      case "AGE_MINIMUM":
        return t("auth.erreurs.ageMinimum", { age: AGE_MINIMUM_COMPTE });
      case "DATE_NAISSANCE_INVALIDE":
        return t("auth.erreurs.dateNaissance");
      case "EMAIL_NOT_VERIFIED":
        return t("auth.erreurs.emailNonVerifie");
      default:
        return t("auth.erreurs.generique");
    }
  };
}
