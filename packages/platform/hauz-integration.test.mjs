import test from "node:test";
import assert from "node:assert/strict";
import {
  createLead,
  reviewLead,
  recordManualHandoff,
  readLead,
  studioDraft,
  createSyntheticDraftReceiver,
} from "./hauz-integration.ts";
const now = new Date("2026-12-06T00:00:00Z"),
  agent = { subject: "synthetic-agent", role: "agent", active: true },
  owner = { subject: "synthetic-owner", role: "owner", active: true };
const p = {
  id: "SYNTHETIC",
  domain: "telco_plan",
  supplier: "easyapply",
  reviewStatus: "approved",
  availability: "available",
  approvedChannels: ["hero", "web"],
  verifiedAt: "2026-12-05",
  verifiedBy: "test",
  evidenceUrl: "https://example.org/test",
  priceMonthlySen: 1000,
  commissionSen: 100,
};
const lead = () => createLead({ id: "test-1", product: p, consent: true }, agent, now);
test("consent and approved EasyApply plan required", () => {
  assert.throws(() => createLead({ id: "test", product: p, consent: false }, agent, now));
  for (const product of [
    { ...p, reviewStatus: "hold" },
    { ...p, supplier: "other" },
    { ...p, priceMonthlySen: null },
  ])
    assert.throws(() => createLead({ id: "test", product, consent: true }, agent, now));
  assert.equal(lead().status, "NEW");
});
test("only owner can review and record manual handoff", () => {
  assert.throws(() => reviewLead(lead(), agent));
  const r = reviewLead(lead(), owner);
  assert.throws(() => recordManualHandoff(r, owner, ""));
  assert.equal(recordManualHandoff(r, owner, "SYNTHETIC-REF").status, "MANUALLY_FORWARDED");
});
test("revoked/cross-agent access denied", () => {
  assert.throws(() => readLead(lead(), { ...agent, active: false }));
  assert.throws(() => readLead(lead(), { ...agent, subject: "other" }));
  assert.equal(readLead(lead(), owner).id, "test-1");
});
test("studio drafts only; duplicate event fails", () => {
  assert.throws(() => studioDraft({ ...p, reviewStatus: "hold" }, owner, "event", now));
  assert.throws(() => studioDraft(p, agent, "event", now));
  const event = studioDraft(p, owner, "event", now),
    receive = createSyntheticDraftReceiver();
  assert.equal(receive(event).accepted, true);
  assert.equal(receive(event).accepted, false);
  assert.deepEqual(Object.keys(event), ["eventId", "type", "version", "productId"]);
});
