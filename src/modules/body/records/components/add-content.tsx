import { AgreementForm } from "../../agreement/components/agreement-form";
import { pickTracks, type BodyModule } from "../../agreement/domain/agreement";
import { coversCare, readAgreement } from "../../agreement/server/agreement";
import { careKinds } from "../../care/domain/care";
import { recordKinds } from "../domain/record";
import { AddWindowRecords } from "./add-window-records";

/** Reads what this person logs in fitness, for the add window. */
export function AddFitnessContent() {
  return readContent("fitness");
}

/** The same for health, which also has appointments and vaccines. */
export function AddHealthContent() {
  return readContent("health");
}

async function readContent(module: BodyModule) {
  const agreement = await readAgreement();
  // Once the person agrees, what they can add takes its place.
  if (!agreement) return <AgreementForm />;

  const tracks = pickTracks(agreement.tracks, module);
  const hasCare = module === "health" && (await coversCare());

  return (
    <AddWindowRecords
      page={`/${module}`}
      kinds={[
        ...recordKinds.filter((kind) => tracks.includes(kind)),
        ...(hasCare ? careKinds : []),
      ]}
    />
  );
}
