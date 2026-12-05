import { insertSalesOfferTemplate } from "./salesSupabase.js";
import { buildCompletePayload } from "./salesStoreOfferCompleteTemplates.js";
import { createEmptyOfferLine, createEmptyOfferOption } from "../utils/salesOfferLogicCore.js";

export async function savePdfOfferTemplate(client, { companyId, userId, storeOffer }, name, proposal) {
  const heading = storeOffer
    ? { id: "butikk-varer", title: "Varer" }
    : { id: crypto.randomUUID(), title: proposal.title };
  const { title, intro, included, excluded, reservations } = proposal;
  const payload = {
    title, intro, included, excluded, reservations,
    lines: proposal.lines.map(description => ({ ...createEmptyOfferLine(heading), description })),
    options: proposal.options.map(option => ({
      ...createEmptyOfferOption(heading),
      title: option.title,
      description: option.description,
    })),
  };
  const { error } = await insertSalesOfferTemplate(client, {
    companyId, name, payload: storeOffer ? buildCompletePayload(payload) : payload, createdBy: userId,
  });
  if (error?.code === "23505") throw Error("Firmaet har allerede en mal med dette navnet. Velg et annet navn.");
  if (error) throw Error("Kunne ikke lagre firmamalen. Kontroller tilgangen og prøv igjen.");
}
