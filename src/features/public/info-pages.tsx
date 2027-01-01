import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Mail, MapPin, Minus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { Pill } from "@/components/common/badges";
import { IndependenceNotice } from "@/components/common/independence-notice";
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
import { ADMOB } from "@/constants/ads";
import { BRAND, INDEPENDENCE_NOTICE } from "@/constants/brand";
import { BLOG_POSTS, CAREER_TOOLS, FAQS, HOW_IT_WORKS, SUCCESS_STORIES } from "@/constants/content";
import { PLANS } from "@/constants/plans";
import { ROLES } from "@/constants/roles";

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
  to: "/auth/sign-up" | "/auth/login" | "/contact";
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
      <IndependenceNotice className="mb-6" />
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
      <CtaBand title="Create your NearKaam account" primary="Sign up" to="/auth/sign-up" />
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
          <li key={step.title} className="surface grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4 sm:gap-5 sm:p-6">
            <span className="font-display text-3xl font-extrabold text-brand sm:text-4xl">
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
        title="Use these tools after you sign in"
        primary="Log in"
        to="/auth/login"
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
      <CtaBand title="Create an employer account" primary="Sign up" to="/auth/sign-up" />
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
      <CtaBand title="Create a consultancy account" primary="Sign up" to="/auth/sign-up" />
    </PublicPage>
  );
}

const COMPARISON: [string, boolean[]][] = [
  ["Job search, profile and resume", [true, true, true, true]],
  ["Community access", [true, true, true, true]],
  ["Career tools, assessments and interview practice", [true, true, true, true]],
  ["Ad-free experience", [false, true, true, true]],
  ["Higher daily AI career-agent usage", [false, true, true, true]],
  ["CV distribution with your consent", [false, true, true, true]],
  ["Career diagnosis and salary comparison", [true, true, true, true]],
  ["Highest daily AI career-agent usage", [false, false, false, true]],
];

export function PlanComparison() {
  return (
    <div className="surface max-w-full overflow-x-auto">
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
  return (
    <PublicPage
      eyebrow="Free"
      title="NearKaam is free to use"
      lead="Job search, profile, resume, community and career tools are available without a membership purchase."
    >
      <div className="surface max-w-3xl p-6">
        <h2 className="text-lg font-semibold text-foreground">No paid membership for now</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          NearKaam does not sell Career Plus, Career Pro or Career Premium at this time. The website
          and Android app do not take membership payments. Gig earnings and wallet withdrawals stay
          separate from app access.
        </p>
        <Button asChild className="mt-5">
          <Link to="/auth/sign-up">Create a free account</Link>
        </Button>
      </div>
    </PublicPage>
  );
}

export function SuccessStoriesPage() {
  return (
    <PublicPage
      eyebrow="How people use NearKaam"
      title="What you can do on the platform"
      lead="These are product outcomes, not testimonials from named members."
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SUCCESS_STORIES.map((story) => (
          <article key={story.title} className="surface p-6">
            <h2 className="text-lg font-semibold text-foreground">{story.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{story.body}</p>
          </article>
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
      <CtaBand title="Join the community" primary="Sign up" to="/auth/sign-up" />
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
            onSubmit={handleSubmit((values) => {
              const subject = encodeURIComponent(`NearKaam support from ${values.name}`);
              const body = encodeURIComponent(
                `${values.message}\n\nFrom: ${values.name}\nEmail: ${values.email}`,
              );
              window.location.href = `mailto:${BRAND.supportEmail}?subject=${subject}&body=${body}`;
            })}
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
                <a className="text-primary hover:underline" href={`mailto:${BRAND.supportEmail}`}>
                  {BRAND.supportEmail}
                </a>
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin className="size-5 shrink-0 text-primary" />
              <span>NearKaam support is available by email. We reply to messages sent to {BRAND.supportEmail}.</span>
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
      lead="Practical guides for resumes, interviews, gig work, referrals and job safety."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <article key={post.title} className="surface flex flex-col p-6">
            <div className="flex items-center gap-2">
              <Pill tone="info">{post.tag}</Pill>
              <span className="text-xs text-muted-foreground">{post.minutes} min read</span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{post.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{post.summary}</p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">{post.body}</p>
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
        "Who we are",
        `NearKaam (${BRAND.fullName}) is a job, career and gig platform for job seekers, employers, consultancies and task publishers. This policy covers the website https://nearkaam.online and the Android app online.nearkaam.app. Contact: ${BRAND.supportEmail}.`,
      ],
      [
        "Information we collect",
        "We collect the mobile number used to sign in, your email address if you add one, and profile details you provide (name, city, education, work history, skills, resume details, job preferences and expected salary). We also collect job and gig activity, assessment results, interview practice answers, messages you send to the AI Job Agent, community posts and comments, messages you send to support, and device information needed to run the service. If you withdraw gig earnings, we collect the account holder name and UPI ID you enter. The Android app does not request location permission and does not collect precise GPS location.",
      ],
      [
        "How it is used",
        "To create your account, match you with jobs and gigs, provide career tools, answer your AI Job Agent messages, pay approved gig earnings to your UPI ID, send service notifications, show ads, and keep the platform safe.",
      ],
      [
        "Sharing and consent",
        "When you apply for a job, the employer can see your profile, resume details, cover note, mobile number and email address. Consultancies can see these details only if you give consent in Settings, and you can withdraw that consent at any time. We do not sell your personal information. Google processes advertising data as described in the Advertising section and in the Ads Policy.",
      ],
      [
        "Service providers",
        "An SMS provider receives your mobile number to deliver the login OTP. Messages you send to the AI Job Agent may be processed by an AI provider, such as Google (Gemini) or OpenAI, to write a reply. We send the text of your message and the title, company and city of matching jobs, and we do not add your mobile number, email address or UPI ID. Please do not type sensitive personal or financial information into the chat.",
      ],
      [
        "Community",
        "Your name, headline, posts and comments in the community are visible to other people. Your city is shown too unless you turn it off in Settings. You can delete your own posts.",
      ],
      [
        "Advertising",
        `The Android app may show Google AdMob ads. Publisher ID: ${ADMOB.publisherId}. App ID: ${ADMOB.appId}. Ad formats used: banner, native, rewarded and interstitial. We do not use app-open or app-close ads, and we do not show ads when you leave or close the app. Ads are labelled. Watching an ad is never required to apply for a job. Google may receive the advertising ID, IP address, device information and ad interaction data to deliver and measure ads. You can limit ad personalisation in Android Settings > Google > Ads. Full details are on the Ads Policy page.`,
      ],
      [
        "Payments",
        "NearKaam is free to use. We do not sell membership plans at this time, and we do not take membership payments on the website or in the Android app. Gig wallet payouts are separate from app access.",
      ],
      [
        "Your choices",
        `You can update your information, change notification and consent preferences, limit ad personalisation in Android settings, and delete your account from Settings. Public deletion steps are at https://nearkaam.online/delete-account. You can also email ${BRAND.supportEmail} to request access, correction or deletion.`,
      ],
      [
        "Retention",
        "We keep account and transaction records while your account is active and as needed for security, disputes and legal obligations. Deleted accounts are anonymised. Google may retain advertising records under Google's own privacy policy.",
      ],
      [
        "Children",
        "NearKaam is for people who are old enough to work under applicable Indian law. It is not directed at children.",
      ],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      [
        "Using the platform",
        "You agree to provide accurate information and to use NearKaam lawfully and respectfully. You must be old enough to work under applicable Indian law, or use the platform with a parent or guardian where required.",
      ],
      [
        "Jobs and employers",
        "Listings are posted by employers and partners. Hiring decisions are made by the employer. Job offers are not transferable. NearKaam does not guarantee a job, interview or salary.",
      ],
      [
        "No government affiliation",
        `${INDEPENDENCE_NOTICE} Posting or sharing government vacancies, recruitment exams or schemes is not allowed, and such content is removed.`,
      ],
      [
        "Gigs and wallet",
        "Earnings are released after the task publisher approves the work. Disputes are reviewed by the platform team. Wallet withdrawals are for approved gig earnings.",
      ],
      [
        "Memberships",
        "NearKaam is free to use. Membership plans are not on sale. The website and Android app do not take membership payments.",
      ],
      [
        "Advertising",
        "The Android app may show labelled Google AdMob ads, including banner, native, rewarded and interstitial ads. Ads are not shown on login or legal pages, and they are not shown when you close or leave the app. A rewarded ad grants its stated reward only if you watch it to the end. Invalid clicks, automated traffic and attempts to interfere with ads are not allowed. See the Ads Policy for publisher details and your choices.",
      ],
      [
        "Content and conduct",
        "Community posts must be genuine and respectful. Do not post fake jobs, ask candidates for money, or share another person's CV without consent. Content that breaks the rules may be removed.",
      ],
      [
        "Contact",
        `Questions about these terms can be sent to ${BRAND.supportEmail}.`,
      ],
    ],
  },
  ads: {
    title: "Ads Policy",
    sections: [
      [
        "Who serves ads",
        `Ads on the NearKaam Android app are served by Google AdMob. Publisher ID: ${ADMOB.publisherId}. App ID: ${ADMOB.appId}. Authorised seller files: https://nearkaam.online/app-ads.txt and https://nearkaam.online/ads.txt.`,
      ],
      [
        "Ad units",
        `Banner: ${ADMOB.units.banner}. Native: ${ADMOB.units.native}. Rewarded: ${ADMOB.units.rewarded}. Interstitial: ${ADMOB.units.interstitial}. App-open and app-close units are not used.`,
      ],
      [
        "Where ads appear",
        "Users may see a banner or native ad on job, gig and community screens, an interstitial after some successful applications, and an optional rewarded ad that gives 2 extra AI Job Agent messages that day. Ads are not shown on login, privacy, terms, refund, ads policy or delete-account pages. Ads are not shown when you close or leave the app.",
      ],
      [
        "Free access",
        "NearKaam is free to use. Membership plans are not on sale, so ads are not removed by a paid plan.",
      ],
      [
        "Rewarded ads",
        "A rewarded ad is optional. The reward is stated before the ad plays. Closing the ad early, or leaving before it finishes, gives no reward. Applying for jobs does not require watching an ad.",
      ],
      [
        "Data used for ads",
        "Google may use the advertising ID, IP address, device information and ad interactions to show, frequency-cap and measure ads. NearKaam does not use precise location for ads. The Android app does not request location permission.",
      ],
      [
        "Your choices",
        "You can limit ad personalisation in Android Settings > Google > Ads, including resetting or deleting the advertising ID. Questions: " +
          BRAND.supportEmail +
          ".",
      ],
    ],
  },
  refund: {
    title: "Refund Policy",
    sections: [
      [
        "Membership plans",
        "NearKaam is free to use. Membership plans are not on sale, so there is no membership fee to refund.",
      ],
      [
        "Membership payments",
        `The website and Android app do not take membership payments. If a payment was taken in error, email ${BRAND.supportEmail} with your registered mobile number.`,
      ],
      [
        "When a membership refund may apply",
        "If you were charged for a membership while plans were not on sale, contact us and we will check the payment.",
      ],
      [
        "Ads",
        "Watching an ad is optional and is not a purchase. There is no cash refund for ads. A rewarded-ad bonus is given only after the ad is watched to the end.",
      ],
      [
        "Gig payments",
        "Gig earnings are not membership fees. A pending gig payment is released only after the publisher approves the work, or after a dispute review.",
      ],
      [
        "How to request",
        `Email ${BRAND.supportEmail} with your registered mobile number.`,
      ],
    ],
  },
} as const;

const LEGAL_UPDATED: Record<keyof typeof LEGAL, string> = {
  privacy: "1 January 2027",
  terms: "30 December 2026",
  ads: "1 January 2027",
  refund: "25 December 2026",
};

export function LegalPage({ kind }: { kind: keyof typeof LEGAL }) {
  const doc = LEGAL[kind];
  return (
    <PublicPage eyebrow="Legal" title={doc.title}>
      <div className="mx-auto max-w-3xl space-y-4">
        <p className="text-sm text-muted-foreground">
          Last updated {LEGAL_UPDATED[kind]}. Contact {BRAND.supportEmail}.
        </p>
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

export function DeleteAccountPage() {
  return (
    <PublicPage
      eyebrow="Account"
      title="Delete your NearKaam account"
      lead="You can delete your account in the app, or ask us to do it by email."
    >
      <div className="mx-auto max-w-3xl space-y-4">
        <section className="surface p-6">
          <h2 className="text-lg font-semibold text-foreground">Delete in the app</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Log in with your registered mobile number.</li>
            <li>Open Settings.</li>
            <li>Choose Delete account, type DELETE, and confirm.</li>
          </ol>
          <Button asChild className="mt-5">
            <Link to="/auth/login">Log in to delete your account</Link>
          </Button>
        </section>
        <section className="surface p-6">
          <h2 className="text-lg font-semibold text-foreground">Ask us by email</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Send a deletion request from the email you can access to {BRAND.supportEmail}. Include
            your registered mobile number. We anonymise the account after we confirm the request.
          </p>
        </section>
        <section className="surface p-6">
          <h2 className="text-lg font-semibold text-foreground">What is removed</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Deletion removes your profile, applications and wallet history from active use. Payment
            records required for disputes or law may be kept in anonymised form. After deletion we
            stop using the account for NearKaam ads. Google may keep advertising records under
            Google's privacy policy. Membership plans are not on sale, so there is no membership
            refund. Other payment questions follow the Refund Policy.
          </p>
        </section>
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
