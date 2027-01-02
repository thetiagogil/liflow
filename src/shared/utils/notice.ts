import { Toast } from "@base-ui/react/toast";

/** What a notice says. Its words are in `Notices`. */
type NoticeKind = "saved" | "deleted" | "notSaved" | "notDeleted" | "notUndone";

/**
 * Puts back what was there before, and gives whether it worked. Or the id of a
 * change that the database keeps.
 */
type Undo = string | (() => Promise<boolean>);

export type NoticeData = { kind: NoticeKind; undo?: Undo };

/** `Notices` shows what is sent here, so it also works after a page is left. */
export const noticeManager = Toast.createToastManager<NoticeData>();

/** There is one at a time: a new one takes the place of the last. */
const id = "notice";

function showNotice(data: NoticeData) {
  noticeManager.add({ id, data });
}

/** For what was saved: says so, with a button to undo it. */
export function showSaved(undo: Undo) {
  showNotice({ kind: "saved", undo });
}

/** The button of a notice. `undoChange` is for what the database keeps. */
export async function runUndo(
  undo: Undo,
  undoChange: (id: string) => Promise<boolean>,
) {
  hideNotice();
  const run = typeof undo === "string" ? () => undoChange(undo) : undo;
  // Without a connection, it never gets an answer.
  const isUndone = await run().catch(() => false);
  if (!isUndone) showNotice({ kind: "notUndone" });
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

/**
 * Deletes one thing at once, and says how it went. `remove` gives the id to
 * `createClient`, which keeps what was deleted for a short time.
 */
export async function deleteWithNotice(
  remove: (undoId: string) => Promise<void>,
) {
  const undoId = createUndoId();
  try {
    await remove(undoId);
  } catch (error) {
    // It was deleted, and then opens another page.
    if (!isRedirect(error)) return showNotice({ kind: "notDeleted" });
    showNotice({ kind: "deleted", undo: undoId });
    throw error;
  }
  showNotice({ kind: "deleted", undo: undoId });
}

/** How Next.js marks an action that ends in another page. */
function isRedirect(error: unknown) {
  return (
    error instanceof Error &&
    "digest" in error &&
    String(error.digest).startsWith("NEXT_REDIRECT")
  );
}

/** `crypto.randomUUID` is missing when a phone opens the app of this computer. */
export function createUndoId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const text = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return text.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}
