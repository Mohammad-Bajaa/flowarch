import { transactionArchiving } from "./catalog/transactionArchiving";
import { operationalEvents } from "./catalog/operationalEvents";
import { formalCorrespondence } from "./catalog/formalCorrespondence";
// Previous generic definitions remain on disk but are not part of the public catalog.
export const scenarios = [transactionArchiving, operationalEvents, formalCorrespondence];
export const findScenario = (id: string) =>
  scenarios.find((scenario) => scenario.id === id);
