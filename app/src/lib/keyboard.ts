/**
 * Clavier du téléphone et champs de saisie.
 *
 * L'application s'affiche « bord à bord » (sous les barres du système, edgeToEdgeEnabled, imposé par Android 15 et
 * suivants) : Android ne réduit plus la fenêtre quand le clavier s'ouvre, le clavier passe par-dessus l'écran. Chaque
 * écran se décale donc lui-même de la hauteur du clavier qui le recouvre (`useKeyboardOverlap`) ; sa liste défilante
 * rétrécit d'autant et Android y fait défiler le champ en cours de saisie au-dessus du clavier.
 *
 * Le recouvrement est mesuré dans le repère de la fenêtre (measureInWindow), comme la position du clavier. Le composant
 * KeyboardAvoidingView de React Native compare, lui, la position de l'écran dans son parent à celle du clavier sur
 * l'écran : sous la bande verte du haut, le bas de l'écran restait caché sur la hauteur de cette bande.
 */

import { useEffect, useState, type RefObject } from "react";
import { Keyboard, Platform, type ViewInstance } from "react-native";

/** Hauteur (en points) de la vue `box` recouverte par le clavier ; 0 quand le clavier est fermé. */
export function useKeyboardOverlap(box: RefObject<ViewInstance | null>): number {
  const [overlap, setOverlap] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      const keyboardTop = e.endCoordinates.screenY;
      // Taille de la vue indépendante du décalage (appliqué à l'intérieur) : la mesure reste juste clavier ouvert.
      box.current?.measureInWindow((_x, y, _w, h) => setOverlap(keyboardOverlap(y, h, keyboardTop)));
    });
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setOverlap(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [box]);
  return overlap;
}

/** Partie d'une vue (haut `y`, hauteur `height`) cachée par un clavier dont le haut est à `keyboardTop`. */
export function keyboardOverlap(y: number, height: number, keyboardTop: number): number {
  if (!(keyboardTop > 0) || !(height > 0)) return 0;
  return Math.max(0, Math.round(y + height - keyboardTop));
}
