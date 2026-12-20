import test from "node:test";
import assert from "node:assert/strict";
import { createRequestBudget, sanitizeBriefResponse, validateBriefRequest } from "../../src/server/BriefPolicy.ts";
test("brief rejects missing and oversized prompts", () => {
  assert.throws(() => validateBriefRequest({prompt:" "}));
  assert.throws(() => validateBriefRequest({prompt:"a".repeat(6001)}));
});
test("brief normalizes inputs and refuses invented proof and invalid CSS tokens", () => {
  const req = validateBriefRequest({prompt:" sitio ",kind:"landing",preferredDesignLanguage:"unknown"});
  const proposal = sanitizeBriefResponse({brief:{kind:"web",proof:"99 sales"},tokens:{background:"url(evil)",accent:"#112233"}},req);
  assert.equal(proposal.brief.kind,"landing");
  assert.equal(proposal.brief.proof,"Por definir");
  assert.match(proposal.tokens.background,/^#[0-9a-f]{6}$/i);
  assert.equal(proposal.tokens.accent,"#112233");
});
test("local AI limit and concurrency are enforced", () => {
  const budget=createRequestBudget(2);
  assert.equal(budget.acquire(),true); assert.equal(budget.acquire(),false);
  budget.release(); assert.equal(budget.acquire(),true); budget.release();
  assert.equal(budget.acquire(),false); assert.equal(budget.remaining(),0);
});
