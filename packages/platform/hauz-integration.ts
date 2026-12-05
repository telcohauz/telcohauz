import { canSell, type MasterProduct } from "../catalog/catalog.ts";

export type AgentGrant = { subject: string; role: "agent" | "owner"; active: boolean };
export type Lead = {
  id: string;
  agentId: string;
  productId: string;
  status: "NEW" | "READY_TO_FORWARD" | "MANUALLY_FORWARDED";
  providerReference?: string;
  consent: true;
};
export function createLead(
  input: { id: string; product: MasterProduct; consent: boolean },
  grant: AgentGrant,
  now: Date,
): Lead {
  if (!grant.active || grant.role !== "agent" || !grant.subject.trim())
    throw Error("Active agent required");
  if (input.consent !== true) throw Error("Consent required");
  if (
    !input.id.trim() ||
    !canSell(input.product, "hero", now) ||
    input.product.priceMonthlySen === null
  )
    throw Error("Product not verified");
  return {
    id: input.id,
    agentId: grant.subject,
    productId: input.product.id,
    status: "NEW",
    consent: true,
  };
}
export function reviewLead(lead: Lead, grant: AgentGrant): Lead {
  if (!grant.active || grant.role !== "owner" || lead.status !== "NEW")
    throw Error("Owner review required");
  return { ...lead, status: "READY_TO_FORWARD" };
}
export function recordManualHandoff(lead: Lead, grant: AgentGrant, reference: string): Lead {
  if (
    !grant.active ||
    grant.role !== "owner" ||
    lead.status !== "READY_TO_FORWARD" ||
    !reference.trim()
  )
    throw Error("Manual provider evidence required");
  return { ...lead, status: "MANUALLY_FORWARDED", providerReference: reference.trim() };
}
export function readLead(lead: Lead, grant: AgentGrant): Lead {
  if (!grant.active || (grant.role !== "owner" && grant.subject !== lead.agentId))
    throw Error("Access denied");
  return { ...lead };
}
export type DraftEvent = { eventId: string; type: "campaign.draft"; version: 1; productId: string };
export function studioDraft(
  product: MasterProduct,
  grant: AgentGrant,
  eventId: string,
  now: Date,
): DraftEvent {
  if (!grant.active || grant.role !== "owner" || !eventId.trim() || !canSell(product, "web", now))
    throw Error("Approved product and owner required");
  return { eventId, type: "campaign.draft", version: 1, productId: product.id };
}
// In-memory QA receiver only; production must use a durable unique event_id and authenticate requests.
export function createSyntheticDraftReceiver() {
  const observed = new Set<string>();
  return (event: DraftEvent) => {
    if (observed.has(event.eventId)) return { accepted: false, reason: "duplicate" };
    observed.add(event.eventId);
    return { accepted: true, reason: "draft-only" };
  };
}
