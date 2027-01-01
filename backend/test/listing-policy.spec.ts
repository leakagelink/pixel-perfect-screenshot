import {
  AGENT_POLICY_REPLY,
  assertPrivateContent,
  hasGovernmentContent,
  isAllowedJob,
  isGovernmentHeadline,
} from "../src/common/listing-policy";

const job = {
  sector: "Private",
  title: "Accountant",
  industry: "Finance",
  description: "Office near railway station. SSC passed candidates can apply.",
  skills: ["Tally"],
  responsibilities: [],
  company: { name: "Demo Co", industry: "Finance", about: "", website: "" },
};

describe("private-sector listing policy", () => {
  it("allows private jobs", () => {
    expect(isAllowedJob(job)).toBe(true);
    expect(hasGovernmentContent(AGENT_POLICY_REPLY)).toBe(false);
  });

  it("blocks government jobs", () => {
    expect(isAllowedJob({ ...job, sector: "Government" })).toBe(false);
    expect(isAllowedJob({ ...job, governmentNotice: "Notice 12" })).toBe(false);
    expect(isAllowedJob({ ...job, officialSourceUrl: "https://example.gov.in/jobs" })).toBe(false);
    expect(isGovernmentHeadline("सरकारी नौकरी")).toBe(true);
    expect(() => assertPrivateContent(["Clerk"], [["sarkari naukri"]])).toThrow();
  });
});
