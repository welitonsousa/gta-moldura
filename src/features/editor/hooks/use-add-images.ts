"use client";

import { useCallback } from "react";
import { fileToSlotImage, isImageFile } from "../lib/load-image";
import { useEditorStoreApi } from "../store/editor-context";

/**
 * Coloca uma ou várias imagens na moldura.
 * A primeira vai para `startSlotId` (se informado); as demais preenchem os espaços vazios em ordem.
 */
export function useAddImages() {
  const store = useEditorStoreApi();

  return useCallback(
    async (files: Iterable<File>, startSlotId?: string | null) => {
      const images = [...files].filter(isImageFile);
      if (images.length === 0) return 0;

      const { template, doc } = store.getState();
      const empty = template.slots
        .map((s) => s.id)
        .filter((id) => !doc.slots[id] && id !== startSlotId);
      const targets = startSlotId ? [startSlotId, ...empty] : empty;
      // Moldura cheia e nenhum espaço escolhido: não há onde colocar.
      if (targets.length === 0) return 0;

      const pairs = images
        .slice(0, targets.length)
        .map((file, i) => ({ file, slotId: targets[i] }));
      const loaded = await Promise.all(
        pairs.map(async ({ file, slotId }) => ({ slotId, image: await fileToSlotImage(file) })),
      );

      const { setSlotImage, selectSlot } = store.getState();
      loaded.forEach(({ slotId, image }) => setSlotImage(slotId, image));
      selectSlot(loaded[0].slotId);
      return loaded.length;
    },
    [store],
  );
}
