import type { ApplicationStatus, GigGroup } from "@/types";

export const CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Indore",
  "Bhopal",
  "Raipur",
  "Jaipur",
  "Lucknow",
  "Ahmedabad",
  "Kolkata",
  "Nagpur",
] as const;

export const JOB_CATEGORIES = [
  { label: "Government Jobs", filter: { sector: "Government" } },
  { label: "Private Jobs", filter: { sector: "Private" } },
  { label: "Freshers", filter: { level: "Fresher" } },
  { label: "Experienced", filter: { level: "Experienced" } },
  { label: "Remote", filter: { mode: "Remote" } },
  { label: "Work From Home", filter: { mode: "Work From Home" } },
  { label: "Part-Time", filter: { type: "Part-Time" } },
  { label: "Full-Time", filter: { type: "Full-Time" } },
  { label: "Internship", filter: { type: "Internship" } },
  { label: "Apprenticeship", filter: { type: "Apprenticeship" } },
  { label: "Temporary", filter: { type: "Temporary" } },
  { label: "Contract", filter: { type: "Contract" } },
] as const;

export const EDUCATION_LEVELS = ["10th Pass", "12th Pass", "ITI / Diploma", "Graduate", "B.Tech / B.E.", "Postgraduate"] as const;

export const GIG_CATEGORIES: Record<GigGroup, string[]> = {
  Microtasks: [
    "Surveys",
    "Data entry",
    "Image tagging",
    "Transcription",
    "Translation",
    "Product categorization",
    "Data annotation",
    "Research",
    "Content classification",
  ],
  "Local Gigs": [
    "Event assistance",
    "Shop assistance",
    "Restaurant assistance",
    "Delivery",
    "Field survey",
    "Photography",
    "Promotional work",
    "Temporary staffing",
  ],
  "Digital Gigs": [
    "Graphic design",
    "Video editing",
    "Content writing",
    "SEO",
    "Social media",
    "Web development",
    "Website testing",
    "Digital marketing",
    "Virtual assistance",
  ],
  "Student Opportunities": [
    "Weekend jobs",
    "Paid internships",
    "Tutoring",
    "Research projects",
    "College ambassador programs",
  ],
};

export const GIG_GROUPS = Object.keys(GIG_CATEGORIES) as GigGroup[];

/** Application pipeline, in order. */
export const PIPELINE_STATUSES: ApplicationStatus[] = [
  "Saved",
  "Applied",
  "Received",
  "Resume Viewed",
  "Shortlisted",
  "Interview",
  "Selected",
  "Offer",
  "Hired",
  "Rejected",
];

export const NOTIFICATION_CATEGORIES = [
  "Job Alerts",
  "Application Updates",
  "Interviews",
  "Recruiter Messages",
  "Gig Opportunities",
  "Task Deadlines",
  "Task Approvals",
  "Payments",
  "Membership",
  "Community",
  "Career Reminders",
] as const;
