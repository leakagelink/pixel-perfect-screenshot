import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Mail, MapPin, Minus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { PlanCard } from "@/components/cards/plan-card";
import { AdFreeBadge, IllustrativeNote, Pill } from "@/components/common/badges";
import { Panel } from "@/components/common/page";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { PublicPage } from "@/components/layout/public-layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BRAND } from "@/constants/brand";
import { BLOG_POSTS, CAREER_TOOLS, FAQS, HOW_IT_WORKS, SUCCESS_STORIES } from "@/constants/content";
import { PLANS } from "@/constants/plans";
import { ROLES } from "@/constants/roles";
import { notifyBackendNeeded } from "@/hooks/use-action";

function FeatureGrid({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.title} className="surface p-6">
          <h2 className="text-base font-semibold text-foreground">{item.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

function CtaBand({
  title,
  primary,
  to,
}: {
  title: string;
  primary: string;
  to: "/auth/sign-up" | "/preview" | "/contact";
}) {
  return (
    <section className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl bg-navy p-8 text-navy-foreground sm:flex-row sm:items-center">
      <h2 className="text-2xl font-bold">{title}</h2>
      <Button asChild size="lg" variant="secondary">
        <Link to={to}>
          {primary}
          <ArrowRight />
        </Link>
      </Button>
    </section>
  );
}

export function AboutPage() {
  return (
    <PublicPage
      eyebrow="About Us"
      title="Jobs near you, not just a job board"
      lead={`${BRAND.fullName} brings nearby job search, career help, direct hiring, referrals and gig work together so that looking for work is simpler and safer.`}
    >
      <FeatureGrid
        items={[
          {
            title: "Our mission",
            body: "Help people across India find employment, improve their skills, get career assistance and earn through microtasks and gigs.",
          },
          {
            title: "Who it serves",
            body: "Job seekers, employers, recruitment consultancies and businesses that need small tasks done.",
          },
          {
            title: "How we think about trust",
            body: "Verification, clear consent for CV sharing, honest status updates and easy reporting of anything suspicious.",
          },
          {
            title: "Earn while searching",
            body: "A job search takes time. Microtasks and gigs give a way to earn in the meantime.",
          },
          {
            title: "Career help that explains itself",
            body: "Diagnosis and matching show their reasons, so you know what to change.",
          },
          {
            title: "Built for every city",
            body: "Designed mobile-first for candidates in metros and smaller cities alike.",
          },
        ]}
      />
      <CtaBand
        title="See every dashboard in the preview"
        primary="Preview dashboards"
        to="/preview"
      />
    </PublicPage>
  );
}

export function HowItWorksPage() {
  return (
    <PublicPage
      eyebrow="How It Works"
      title="Five steps from profile to pay cheque"
      lead="The same account gives you jobs, career tools and gig earnings."
    >
      <ol className="space-y-4">
        {HOW_IT_WORKS.map((step, i) => (
          <li key={step.title} className="surface grid grid-cols-[auto_minmax(0,1fr)] gap-5 p-6">
            <span className="font-display text-4xl font-extrabold text-brand">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{step.title}</h2>
              <p className="mt-1 text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <CtaBand title="Ready to start?" primary="Create your profile" to="/auth/sign-up" />
    </PublicPage>
  );
}

export function CareerToolsPublicPage() {
  return (
    <PublicPage
      eyebrow="Career Tools"
      title="Tools that show you what to fix"
      lead="Assessments, interview practice and honest diagnosis — alongside your job search."
    >
      <FeatureGrid items={CAREER_TOOLS} />
      <CtaBand
        title="Try the tools in the job seeker dashboard"
        primary="Preview dashboards"
        to="/preview"
      />
    </PublicPage>
  );
}

export function EmployersPage() {
  return (
    <PublicPage
      eyebrow="Employers"
      title="Hire directly from a verified talent network"
      lead="Post jobs, review applicants, schedule interviews and track every hire in one pipeline."
    >
      <FeatureGrid
        items={[
          {
            title: "Job posting wizard",
            body: "Guided steps for role details, requirements, pay and screening.",
          },
          {
            title: "Applicant management",
            body: "Search candidates, preview resumes, shortlist and move people between stages.",
          },
          {
            title: "Interview scheduling",
            body: "Send invitations and see every upcoming interview.",
          },
          { title: "Recruitment pipeline", body: "A board view from new applicants to hires." },
          {
            title: "Company trust profile",
            body: "Show candidates what has been verified about your business.",
          },
          {
            title: "Gigs and tasks",
            body: "Publish short tasks and temporary work alongside full-time roles.",
          },
        ]}
      />
      <CtaBand title="See the employer workspace" primary="Preview dashboards" to="/preview" />
    </PublicPage>
  );
}

export function PartnersPage() {
  return (
    <PublicPage
      eyebrow="Recruitment Partners"
      title="A recruitment CRM for consultancies"
      lead="Manage client requirements, candidates, interviews and placements — with candidate consent at the centre."
    >
      <FeatureGrid
        items={[
          {
            title: "Verified consultancy profile",
            body: "Complete verification to appear as a trusted partner.",
          },
          {
            title: "Requirements tracker",
            body: "Every client requirement with its positions and status.",
          },
          {
            title: "Candidate database",
            body: "Search by skills, city and experience. CVs open only where the candidate has consented.",
          },
          {
            title: "Interview scheduling",
            body: "Coordinate rounds between candidates and clients.",
          },
          { title: "Placement tracking", body: "Follow each placement from offer to joining." },
          {
            title: "Recruiter notes and history",
            body: "Keep notes and see the full activity trail for every candidate.",
          },
        ]}
      />
      <CtaBand title="See the consultancy workspace" primary="Preview dashboards" to="/preview" />
    </PublicPage>
  );
}

const COMPARISON: [string, boolean[]][] = [
  ["Job search, profile and resume", [true, true, true, true]],
  ["Community access", [true, true, true, true]],
  ["Ad-free experience", [false, true, true, true]],
  ["AI resume optimization", [false, true, true, true]],
  ["Advanced job matching and job alerts", [false, true, true, true]],
  ["Recruiter outreach and CV distribution", [false, true, true, true]],
  ["Human CV review", [false, false, true, true]],
  ["Interview preparation and skill gap analysis", [false, false, true, true]],
  ["Application assistance and progress reports", [false, false, true, true]],
  ["Dedicated, human-assisted career support", [false, false, false, true]],
  ["Targeted employer outreach", [false, false, false, true]],
  ["Interview scheduling assistance and weekly reports", [false, false, false, true]],
];

export function PlanComparison() {
  return (
    <div className="surface overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-56">Feature</TableHead>
            {PLANS.map((p) => (
              <TableHead key={p.id} className="text-center">
                {p.name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {COMPARISON.map(([feature, included]) => (
            <TableRow key={feature}>
              <TableCell className="font-medium text-foreground">{feature}</TableCell>
              {included.map((yes, i) => (
                <TableCell key={i} className="text-center">
                  {yes ? (
                    <Check className="mx-auto size-4 text-success" aria-label="Included" />
                  ) : (
                    <Minus
                      className="mx-auto size-4 text-muted-foreground"
                      aria-label="Not included"
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function PricingPage() {
  const { planId, setPlanId } = useAppState();
  const navigate = useNavigate();
  return (
    <PublicPage
      eyebrow="Pricing"
      title="Simple plans for every stage of your search"
      lead="Start free. Paid plans add career assistance and are always ad-free."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            current={plan.id === planId}
            action={
              <Button
                className="w-full"
                variant={plan.highlighted ? "default" : "outline"}
                onClick={() => {
                  setPlanId(plan.id);
                  if (plan.price > 0) void navigate({ to: "/candidate/checkout" });
                }}
              >
                {plan.id === planId
                  ? "Selected"
                  : plan.price === 0
                    ? "Use the Free plan"
                    : `Choose ${plan.name}`}
              </Button>
            }
          />
        ))}
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <AdFreeBadge /> All paid plans remove ad placements. Prices are configurable and shown in
        INR.
      </p>
      <h2 className="mb-4 mt-12 text-2xl font-bold text-foreground">Compare plans</h2>
      <PlanComparison />
    </PublicPage>
  );
}

export function SuccessStoriesPage() {
  return (
    <PublicPage
      eyebrow="Success Stories"
      title="What a good outcome looks like"
      lead="Examples of the journeys this platform is designed to support."
    >
      <div className="mb-6">
        <IllustrativeNote>
          Illustrative stories written for this design preview — not real testimonials.
        </IllustrativeNote>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SUCCESS_STORIES.map((story) => (
          <figure key={story.name} className="surface p-6">
            <blockquote className="text-foreground">“{story.quote}”</blockquote>
            <figcaption className="mt-4 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{story.name}</span> · {story.role}
            </figcaption>
          </figure>
        ))}
      </div>
    </PublicPage>
  );
}

export function CommunityPublicPage() {
  return (
    <PublicPage
      eyebrow="Community"
      title="A community built around careers"
      lead="Share success stories, interview experiences, salary discussions, vacancies and referrals with other job seekers."
    >
      <FeatureGrid
        items={[
          { title: "Job success stories", body: "See how others got hired and what worked." },
          { title: "Interview experiences", body: "Round-by-round accounts for different roles." },
          { title: "Salary discussions", body: "Compare notes on pay by role and city." },
          { title: "Job vacancy posts", body: "Members share openings they know about." },
          {
            title: "Employee referrals",
            body: "Referrals go through the employer's official process.",
          },
          {
            title: "Moderated and reportable",
            body: "Report any post; flagged content is reviewed before it stays visible.",
          },
        ]}
      />
      <CtaBand title="Open the community feed" primary="Preview dashboards" to="/preview" />
    </PublicPage>
  );
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(200),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(1000),
});

export function ContactPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  });
  return (
    <PublicPage
      eyebrow="Contact Us"
      title="We're here to help"
      lead="Questions about your account, a listing or a payment? Send us a message."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Send a message">
          <form
            className="space-y-4"
            noValidate
            onSubmit={handleSubmit(() => notifyBackendNeeded("Sending messages"))}
          >
            <TextField
              label="Your name"
              autoComplete="name"
              error={errors.name?.message}
              {...register("name")}
            />
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <TextAreaField
              label="Message"
              rows={5}
              error={errors.message?.message}
              {...register("message")}
            />
            <Button type="submit">Send message</Button>
          </form>
        </Panel>
        <Panel title="Other ways to reach us">
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <Mail className="size-5 shrink-0 text-primary" />
              <span>
                {BRAND.supportEmail}
                <br />
                <span className="text-xs">Placeholder address</span>
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin className="size-5 shrink-0 text-primary" />
              <span>
                Office address to be added
                <br />
                <span className="text-xs">Placeholder</span>
              </span>
            </li>
          </ul>
        </Panel>
      </div>
    </PublicPage>
  );
}

export function FaqPage() {
  return (
    <PublicPage eyebrow="FAQ" title="Frequently asked questions">
      <Accordion type="single" collapsible className="surface mx-auto max-w-3xl px-5">
        {FAQS.map((faq) => (
          <AccordionItem key={faq.q} value={faq.q}>
            <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </PublicPage>
  );
}

export function BlogPage() {
  return (
    <PublicPage
      eyebrow="Blog"
      title="Career advice and platform guides"
      lead="Sample article cards — full articles will be published from the content system."
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <article key={post.title} className="surface flex flex-col p-6">
            <div className="flex items-center gap-2">
              <Pill tone="info">{post.tag}</Pill>
              <span className="text-xs text-muted-foreground">{post.minutes} min read</span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{post.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{post.summary}</p>
            <Button
              variant="link"
              className="mt-3 h-auto justify-start p-0"
              onClick={() => notifyBackendNeeded("Reading full articles")}
            >
              Read article
            </Button>
          </article>
        ))}
      </div>
    </PublicPage>
  );
}

const LEGAL = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      [
        "Information we collect",
        "Profile details you provide (such as name, contact details, education, work history and resume), activity on the platform and device information.",
      ],
      [
        "How it is used",
        "To match you with jobs and gigs, provide career tools, process memberships and payouts, and keep the platform safe.",
      ],
      [
        "Sharing and consent",
        "Your CV and profile are shared with employers and consultancies only where you apply or give consent. You can review and withdraw consent in Settings.",
      ],
      [
        "Your choices",
        "You can update your information, change notification preferences and request account deletion from Settings.",
      ],
      [
        "Advertising",
        "The free plan may show ads from Google AdMob in the Android app. Paid plans are ad-free. Ads are labelled and are never required to apply for a job. We do not show ads when you close or leave the app.",
      ],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      [
        "Using the platform",
        "You agree to provide accurate information and to use the platform lawfully and respectfully.",
      ],
      [
        "Jobs and employers",
        "Listings are posted by employers and partners. Hiring decisions are made by the employer. Job offers are not transferable.",
      ],
      [
        "Gigs and payments",
        "Earnings are released after the task publisher approves the work. Disputes are reviewed by the platform team.",
      ],
      [
        "Content and conduct",
        "Community posts must be genuine and respectful. Content that breaks the rules may be removed.",
      ],
    ],
  },
  refund: {
    title: "Refund Policy",
    sections: [
      [
        "Membership plans",
        "Paid plans are for a fixed validity period and do not renew without your consent.",
      ],
      [
        "When refunds apply",
        "Refund eligibility, timelines and the request process will be set out here.",
      ],
      ["How to request", "Requests are raised from the Membership page or by contacting support."],
    ],
  },
} as const;

export function LegalPage({ kind }: { kind: keyof typeof LEGAL }) {
  const doc = LEGAL[kind];
  return (
    <PublicPage eyebrow="Legal" title={doc.title}>
      <div className="mx-auto max-w-3xl space-y-4">
        <IllustrativeNote>
          Placeholder outline. The final legal text must be provided and reviewed by your legal
          adviser before launch.
        </IllustrativeNote>
        {doc.sections.map(([heading, body]) => (
          <section key={heading} className="surface p-6">
            <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
    </PublicPage>
  );
}

export function RolePreviewPage() {
  const { setRole } = useAppState();
  const navigate = useNavigate();
  return (
    <PublicPage
      eyebrow="Development preview"
      title="Choose a role to preview"
      lead="Each role has its own navigation, dashboard and workflows. This switch is for previewing the interface only — it is not real sign-in or access control."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((role) => (
          <li key={role.id}>
            <button
              type="button"
              onClick={() => {
                setRole(role.id);
                void navigate({ to: role.home });
              }}
              className="surface flex h-full w-full flex-col items-start p-6 text-left transition-shadow hover:border-primary hover:shadow-elegant"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <role.icon className="size-6" />
              </span>
              <span className="mt-4 text-lg font-semibold text-foreground">{role.label}</span>
              <span className="mt-1 flex-1 text-sm text-muted-foreground">{role.description}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open dashboard <ArrowRight className="size-4" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
