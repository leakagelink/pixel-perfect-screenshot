/**
 * NearKaam lists private-sector work only. Keep these rules in step with
 * backend/src/common/listing-policy.ts.
 */
import type { AgentMessage, Company, CommunityPost, Gig, Job, Opportunity } from "@/types";

export const LISTING_POLICY_MESSAGE =
  "NearKaam accepts private-sector listings only. Government jobs, exams and schemes cannot be posted here.";

export const AGENT_POLICY_REPLY =
  "NearKaam covers private-sector jobs only, so I can't help with that topic. I can help with private jobs, your resume, cover letters and interview preparation.";

const GOV = String.raw`(?:gov(?:e)?r(?:n)?ment|goverment|govt\.?|gov\.?)`;
const GOV_TOPICS = String.raw`(?:jobs?|vacanc(?:y|ies)|recruitments?|exams?|examinations?|posts?|naukri|naukari|naukariyan|bharti|schemes?|yojana|services?|sector|departments?|dept|ministry|notifications?|forms?|results?|admit\s*cards?|employees?|employment|openings?|opportunit(?:y|ies)|hiring|teacher|school\s+teacher|clerk|officer|hospital\s+jobs?|of\s+india)`;
const EXAM_TOPICS = String.raw`(?:jobs?|vacanc(?:y|ies)|recruitments?|exams?|examinations?|bharti|naukri|admit\s*cards?|results?|notifications?|forms?)`;

const ALWAYS: RegExp[] = [
  /\b(?:sarkari|sarkaari|sarkar|sarkaar)\b/i,
  /सरकार|लोक\s*सेवा|भर्ती\s*परीक्षा/,
  /\b(?:upsc|ibps|rrb|rpsc|mppsc|uppsc|bpsc|mpsc|wbpsc|tnpsc|kpsc|appsc|tspsc|hpsc|jpsc|ukpsc|cgpsc|opsc|gpsc|upsssc|dsssb|mpesb|vyapam|agniveer|agnipath)\b/i,
  /\bpublic\s+service\s+commission\b|\bstaff\s+selection\b|\blok\s*seva\b|\bseva\s+(?:aayog|ayog)\b|\b(?:aayog|ayog)\b/i,
  /\b(?:nagar\s+nigam|nagar\s+palika|gram\s+panchayat|zila\s+parishad|municipal\s+corporation|collectorate)\b/i,
  /\b(?:indian\s+(?:army|navy|air\s*force|railways?)|ministry\s+of|civil\s+services?|public\s+sector|central\s+gov|state\s+gov)\b/i,
  /\b(?:psu|psus)\b/i,
  /\bssc[\s-]*(?:cgl|chsl|mts|gd|cpo|je|steno|selection)\b|\b(?:ias|ips|ifs)\s+(?:officer|exam|aspirant|preparation)/i,
  /\b(?:pm|pradhan\s*mantri|mukhyamantri|cm|awas|rozgar|rojgar|kaushal|ladli|behna|kisan|bima|pension|swarozgar|yuva|kalyan)[\s-]+yojana\b/i,
  /\b(?:pm[\s-]?kisan|e[\s-]?shram|ayushman|mudra\s+loan|skill\s+india|national\s+career\s+service|rozgar\s+mela|rojgar\s+mela)\b/i,
  /[a-z0-9-]\.(?:gov|nic|mil)(?:\.[a-z]{2})?(?=$|[/?#:\s),])/i,
  new RegExp(String.raw`(?<!non[\s-]?)\b${GOV}[\s-]*${GOV_TOPICS}\b`, "i"),
  new RegExp(String.raw`\b(?:jobs?|vacanc(?:y|ies)|recruitment)\s+(?:in|at|with|from|by)\s+(?:the\s+)?${GOV}\b`, "i"),
  new RegExp(String.raw`\b(?:ssc|railway|railways|police|army|navy|defence|defense|bank\s+po|constable|patwari|anganwadi|tet|ctet)[\s-]+${EXAM_TOPICS}\b`, "i"),
];

/** Short fields such as titles, employer names and industries are checked more strictly. */
const HEADLINE: RegExp[] = [
  new RegExp(String.raw`(?<!non[\s-]?)\b(?:gov(?:e)?r(?:n)?ment|goverment|govt)\b`, "i"),
  /\b(?:constable|patwari|tehsildar|sub[\s-]?inspector|anganwadi|gram\s+sevak|railway\s+recruitment|police\s+department|state\s+police)\b/i,
  /^\s*(?:ssc|psc|ias|ips)\s*$|\b(?:psc|ias)\s+(?:officer|recruitment|vacancy|exam)|\bssc\s+(?:clerk|group|recruitment)/im,
];

type Text = string | null | undefined | readonly (string | null | undefined)[];

const join = (parts: Text[]): string =>
  parts
    .flat()
    .filter((part): part is string => typeof part === "string")
    .join("\n");

/** True when free text is about government jobs, exams or schemes. */
export const hasGovernmentContent = (...parts: Text[]): boolean => {
  const text = join(parts);
  return ALWAYS.some((pattern) => pattern.test(text));
};

/** True when a title, employer name, industry or sector points to a government body. */
export const isGovernmentHeadline = (...parts: Text[]): boolean => {
  const text = join(parts);
  return hasGovernmentContent(text) || HEADLINE.some((pattern) => pattern.test(text));
};

export const isPrivateOnly = (value: string): boolean => !hasGovernmentContent(value);
export const isPrivateHeadline = (value: string): boolean => !isGovernmentHeadline(value);

export const assertPrivateContent = (headline: Text[], body: Text[] = []): void => {
  if (isGovernmentHeadline(...headline) || hasGovernmentContent(...body)) {
    throw new Error(LISTING_POLICY_MESSAGE);
  }
};

export const isAllowedJob = (job: Job & { officialSourceUrl?: string | null }): boolean =>
  !isGovernmentHeadline(job.sector, job.title, job.company, job.industry) &&
  !hasGovernmentContent(job.description, job.responsibilities, job.skills, job.officialSourceUrl);

export const isAllowedCompany = (company: Company): boolean =>
  !isGovernmentHeadline(company.name, company.industry) && !hasGovernmentContent(company.about);

export const isAllowedGig = (gig: Gig): boolean =>
  !isGovernmentHeadline(gig.title, gig.publisher, gig.category) &&
  !hasGovernmentContent(gig.description, gig.requirements, gig.instructions);

export const isAllowedOpportunity = (item: Pick<Opportunity, "title" | "company" | "description">): boolean =>
  !isGovernmentHeadline(item.title, item.company) && !hasGovernmentContent(item.description);

export const isAllowedRole = (item: { jobTitle: string; company: string }): boolean =>
  !isGovernmentHeadline(item.jobTitle, item.company);

export const isAllowedPost = (post: CommunityPost): boolean => !hasGovernmentContent(post.body);

export const withAllowedComments = (post: CommunityPost): CommunityPost => ({
  ...post,
  comments: (post.comments ?? []).filter((comment) => !hasGovernmentContent(comment.body)),
});

/** Questions to the career agent are short, so the stricter check applies. */
export const isGovernmentQuestion = (text: string): boolean => isGovernmentHeadline(text);

export const withAllowedAgentReply = (message: AgentMessage): AgentMessage =>
  message.from === "agent" && hasGovernmentContent(message.text)
    ? { id: message.id, from: "agent", text: AGENT_POLICY_REPLY }
    : message;
