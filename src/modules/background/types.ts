/** Types du module background/ — suppression d'arrière-plan (STACK.md §3). */

/**
 * Interface unique du détourage. L'implémentation est swappable sans toucher
 * au reste de l'app : simulée aujourd'hui, @imgly/background-removal (WASM,
 * 0 FCFA/image) ensuite, API serveur en repli si trop lent sur l'entrée de gamme.
 */
export interface MoteurDetourage {
  /**
   * Reçoit la photo compressée (data-URL) et retourne la photo détourée
   * (data-URL, fond transparent).
   */
  detourer(photoDataUrl: string): Promise<string>;
}
