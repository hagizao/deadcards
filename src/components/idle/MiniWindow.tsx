import type { ReactNode } from "react";
import { createPortal } from "react-dom";

/** Desenha dentro da janelinha aberta por `useMini`. */
export const Mini = ({ win, children }: { win: Window; children: ReactNode }) => createPortal(children, win.document.body);
