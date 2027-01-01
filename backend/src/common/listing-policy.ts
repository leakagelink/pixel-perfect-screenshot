/** NearKaam lists private-sector work only. Keep these rules in step with src/utils/listing-policy.ts. */
import { BadRequestException } from "@nestjs/common";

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

type Text = unknown;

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

export const assertPrivateContent = (headline: Text[], body: Text[] = []): void => {
  if (isGovernmentHeadline(...headline) || hasGovernmentContent(...body)) {
    throw new BadRequestException(LISTING_POLICY_MESSAGE);
  }
};

interface CompanyLike { name: string; industry: string; about?: string; website?: string }
interface JobLike {
  sector: string; title: string; industry: string; description: string; skills: string[]; responsibilities: string[];
  officialSourceUrl?: string | null; governmentNotice?: string | null; eligibility?: string | null; company: CompanyLike;
}

export const isAllowedCompany = (company: CompanyLike): boolean =>
  !isGovernmentHeadline(company.name, company.industry) && !hasGovernmentContent(company.about, company.website);

export const isAllowedJob = (job: JobLike): boolean =>
  !job.governmentNotice?.trim() &&
  !isGovernmentHeadline(job.sector, job.title, job.industry) &&
  !hasGovernmentContent(job.description, job.responsibilities, job.skills, job.officialSourceUrl, job.eligibility) &&
  isAllowedCompany(job.company);

export const isAllowedGig = (gig: { title: string; category: string; description: string; requirements: string[]; instructions: string[]; publisher?: { displayName: string } }): boolean =>
  !isGovernmentHeadline(gig.title, gig.category, gig.publisher?.displayName) &&
  !hasGovernmentContent(gig.description, gig.requirements, gig.instructions);

export const isAllowedOpportunity = (item: { title: string; company: string; description: string }): boolean =>
  !isGovernmentHeadline(item.title, item.company) && !hasGovernmentContent(item.description);
