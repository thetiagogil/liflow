import { readTracks } from "../../agreement/server/agreement";
import { recordKinds } from "../domain/record";
import { AddWindowRecords } from "./add-window-records";

/** Reads what this person logs, for the add window. */
export async function AddContent() {
  const tracks = await readTracks();

  return (
    <AddWindowRecords
      kinds={recordKinds.filter((kind) => tracks.includes(kind))}
    />
  );
}
