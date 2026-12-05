import { salesCaseHandlerFields } from "./salesCaseHandlers.js";
import { STORE_OFFER_SOURCE } from "./salesStoreOffers.js";
import { mergeOfferDraftIntoRequests } from "../utils/salesOfferLogicCore.js";

function detachMedia(row) {
  return { ...row, imageDataUrl: "", imageName: "", attachmentFile: null };
}

export async function insertSalesOfferCopy(client, { request, form, companyId, storeOffer, handler, requestId, operationId }) {
  const draft = {
    id: requestId,
    aiCopyOperationId: operationId,
    title: `Kopi – ${request.title || form.title}`,
    customer: request.customer,
    phone: request.phone || "",
    email: request.email || "",
    address: request.address,
    postnr: request.postnr,
    city: request.city,
    source: storeOffer ? STORE_OFFER_SOURCE : request.source || "Telefon",
    ...salesCaseHandlerFields({ ...handler, revision: 1 }),
    directOffer: true,
    status: "Tilbud",
    statusClass: "sales-status-quote",
    nextStep: "Opprett tilbud",
    iconName: "send",
  };
  const [payload] = mergeOfferDraftIntoRequests([draft], {
    ...form, lines: form.lines.map(detachMedia), options: form.options.map(detachMedia),
  }, requestId);
  // INSERT is deliberate. An occupied reference must never update another offer.
  const { data, error } = await client.from("sales_requests")
    .insert({ company_id: companyId, request_ref: requestId, status: payload.status, payload })
    .select("payload").single();
  if (!error) return data.payload;
  // A previously committed retry must reopen only this operation's result.
  const prior = await client.from("sales_requests").select("payload")
    .eq("company_id", companyId).eq("request_ref", requestId).maybeSingle();
  if (prior.data?.payload?.aiCopyOperationId === operationId) return prior.data.payload;
  if (error.code === "23505") throw Error("Saksnummeret ble tatt av en annen sak. Last inn tilbudsoversikten på nytt før du ber om en ny kopi.");
  throw Error("Kunne ikke opprette tilbudskladden. Kontroller forbindelsen og prøv igjen.");
}
