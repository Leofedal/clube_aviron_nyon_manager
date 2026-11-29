/**
 * Comptes de démonstration (créés par « npm run db:seed »).
 *
 * En mode démonstration (DEMO_LOGIN="true"), ces deux comptes sont protégés :
 * on ne peut ni changer leur mot de passe, ni les désactiver, ni changer leur
 * e-mail ou leur rôle. Sans cela, une fausse manipulation pendant une présentation
 * casserait les boutons de connexion rapide de la page de connexion.
 * Hors mode démonstration, aucune restriction ne s'applique.
 */
import { isDemoMode } from "@/lib/demo-simulation";

export const DEMO_ADMIN_EMAIL = "admin@aviron.example";
export const DEMO_MEMBER_EMAIL = "marc.dubois@aviron.example";

const PROTECTED = new Set([DEMO_ADMIN_EMAIL, DEMO_MEMBER_EMAIL]);

export function isProtectedDemoAccount(email: string): boolean {
  return isDemoMode() && PROTECTED.has(email.trim().toLowerCase());
}

export const DEMO_ACCOUNT_LOCKED_MESSAGE =
  "Compte de démonstration : son mot de passe, son e-mail, son rôle et son statut ne peuvent pas être modifiés.";
