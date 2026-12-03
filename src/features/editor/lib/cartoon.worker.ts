/** Web Worker: aplica o efeito desenho sem travar a tela. */
import { cartoonize, type CartoonRequest } from "./cartoon";

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<CartoonRequest>) => void) | null;
  postMessage: (message: unknown, transfer: Transferable[]) => void;
};

scope.onmessage = (e) => {
  const { id, data, width, height } = e.data;
  cartoonize({ data, width, height });
  // Devolve o mesmo buffer (transferido, sem cópia).
  scope.postMessage({ id, data }, [data.buffer]);
};
