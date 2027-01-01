import { Toast } from "@base-ui/react/toast";

/** What a notice says. Its words are in `Notices`. */
type NoticeKind = "saved" | "notSaved" | "notUndone";

export type NoticeData = {
  kind: NoticeKind;
  /** Puts back what was there before, and gives whether it worked. */
  undo?: () => Promise<boolean>;
};

/** `Notices` shows what is sent here, so it also works after a page is left. */
export const noticeManager = Toast.createToastManager<NoticeData>();

/** There is one at a time: a new one takes the place of the last. */
const id = "notice";

function showNotice(data: NoticeData) {
  noticeManager.add({ id, data });
}

/** For what saves by itself: says that it did, with a button to undo it. */
export function showSaved(undo: () => Promise<boolean>) {
  showNotice({
    kind: "saved",
    undo: async () => {
      hideNotice();
      // Without a connection, it never gets an answer.
      const isUndone = await undo().catch(() => false);
      if (!isUndone) showNotice({ kind: "notUndone" });
      return isUndone;
    },
  });
}

/** When something newer failed, so that nobody reads "saved" beside it. */
export function hideNotice() {
  noticeManager.close(id);
}

/** Saves something with one tap, and says how it went. */
export async function saveWithNotice(
  save: () => Promise<boolean>,
  undo: () => Promise<boolean>,
) {
  const isSaved = await save().catch(() => false);
  if (isSaved) showSaved(undo);
  else showNotice({ kind: "notSaved" });
}
