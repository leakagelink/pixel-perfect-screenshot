import { z } from "zod";

export interface OnboardingData {
  fullName: string;
  phone: string;
  city: string;
  qualification: string;
  institute: string;
  passingYear: string;
  fresher: boolean;
  lastRole: string;
  lastCompany: string;
  experienceYears: number;
  skills: string[];
  locations: string[];
  /** Expected annual salary in INR. */
  expectedSalary: number;
  resumeFileName: string | null;
  jobTypes: string[];
  workMode: string;
  openToGigs: boolean;
  about?: string;
}

export const emptyOnboarding: OnboardingData = {
  fullName: "", phone: "", city: "", qualification: "", institute: "", passingYear: "", fresher: true, lastRole: "", lastCompany: "",
  experienceYears: 1, skills: [], locations: [], expectedSalary: 300000, resumeFileName: null, jobTypes: [], workMode: "Any", openToGigs: true,
};

export const ONBOARDING_STEPS = [
  "Personal Information", "Education", "Work Experience", "Skills", "Preferred Job Locations",
  "Salary Expectations", "About You", "Career Preferences", "Profile Completion",
] as const;

const required = (message: string) => z.string().trim().min(1, message);

const SCHEMAS: (z.ZodType | null)[] = [
  z.object({ fullName: z.string().trim().min(2, "Please enter your full name"), phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"), city: required("Choose your city") }),
  z.object({ qualification: required("Choose your highest qualification"), institute: required("Enter your school, college or institute"), passingYear: z.string().regex(/^(19[5-9]|20\d)\d$/, "Enter a 4-digit year") }),
  z.object({ fresher: z.boolean(), lastRole: z.string(), lastCompany: z.string() }).refine((v) => v.fresher || (v.lastRole.trim() !== "" && v.lastCompany.trim() !== ""), "Enter your last role and company, or mark yourself as a fresher"),
  z.object({ skills: z.array(z.string()).min(1, "Add at least one skill") }),
  z.object({ locations: z.array(z.string()).min(1, "Choose at least one city") }),
  z.object({ expectedSalary: z.number().min(100000, "Expected salary must be at least ₹1 LPA") }),
  null,
  z.object({ jobTypes: z.array(z.string()).min(1, "Choose at least one job type") }),
  null,
];

/** Returns the first problem with a step, or null when the step is complete. */
export function validateOnboardingStep(step: number, data: OnboardingData): string | null {
  const schema = SCHEMAS[step];
  if (!schema) return null;
  const result = schema.safeParse(data);
  return result.success ? null : (result.error.issues[0]?.message ?? "Please complete this step");
}

/** Share of profile sections that are filled in, as a whole percentage. */
export function profileCompletion(data: OnboardingData): number {
  const checks = [0, 1, 2, 3, 4, 5, 7].map((step) => validateOnboardingStep(step, data) === null);
  const done = checks.filter(Boolean).length + (data.resumeFileName || (data.about ?? "").trim().length >= 30 ? 1 : 0);
  return Math.round((done / (checks.length + 1)) * 100);
}
