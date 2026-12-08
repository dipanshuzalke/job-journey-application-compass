import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Mail,
  MapPin,
  Search,
  Send,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type JobCategory = "Design" | "Engineering" | "Data" | "Marketing" | "Operations";
type ApplicationStatus = "Under review" | "Withdrawn";
type PageView = "discover" | "applications";

type Job = {
  id: string;
  title: string;
  company: string;
  initials: string;
  mark: string;
  location: string;
  salary: string;
  category: JobCategory;
  summary: string;
  description: string;
  skills: string[];
  posted: string;
};

type JobApplication = {
  id: string;
  jobId: string;
  title: string;
  company: string;
  initials: string;
  mark: string;
  location: string;
  salary: string;
  status: ApplicationStatus;
  submittedAt: string;
  applicantName: string;
  applicantEmail: string;
  note: string;
};

const STORAGE_KEY = "openrole-applications-v1";
const categories = ["All roles", "Design", "Engineering", "Data", "Marketing", "Operations"] as const;

const jobs: Job[] = [
  {
    id: "product-designer",
    title: "Product Designer",
    company: "Morrow",
    initials: "M",
    mark: "morrow",
    location: "New York, NY · Hybrid",
    salary: "$118k – $145k",
    category: "Design",
    summary: "Shape thoughtful tools for the next generation of independent teams.",
    description:
      "You'll partner with a small, close-knit product team to turn complex workflows into clear, calm experiences. From early sketches to polished details, your work will make a difference in the everyday rhythm of creative teams.",
    skills: ["Product thinking", "Figma", "Prototyping", "Design systems"],
    posted: "2 days ago",
  },
  {
    id: "frontend-engineer",
    title: "Frontend Engineer",
    company: "Fieldnote",
    initials: "F",
    mark: "fieldnote",
    location: "Remote · US",
    salary: "$130k – $165k",
    category: "Engineering",
    summary: "Build a fast, friendly workspace that helps good ideas take root.",
    description:
      "Work across the product surface with a thoughtful engineering team. You'll own meaningful features, collaborate closely with design, and help keep the app approachable as the product grows.",
    skills: ["TypeScript", "React", "Accessibility", "Web performance"],
    posted: "1 day ago",
  },
  {
    id: "data-analyst",
    title: "Product Data Analyst",
    company: "Brightside",
    initials: "B",
    mark: "brightside",
    location: "Austin, TX · Hybrid",
    salary: "$92k – $118k",
    category: "Data",
    summary: "Turn product questions into clear, useful decisions for the team.",
    description:
      "Partner with product and customer teams to understand how people use Brightside. You'll shape practical metrics, build clear reporting, and help teams focus on what matters to customers.",
    skills: ["SQL", "Product analytics", "Looker", "Communication"],
    posted: "3 days ago",
  },
  {
    id: "product-marketer",
    title: "Product Marketing Manager",
    company: "Loomly",
    initials: "L",
    mark: "loomly",
    location: "Chicago, IL · Hybrid",
    salary: "$110k – $138k",
    category: "Marketing",
    summary: "Help small businesses find a more human way to show up online.",
    description:
      "Bring product stories to life through launches, customer insight, and practical go-to-market plans. You'll work with a collaborative team that values clarity and useful work over noise.",
    skills: ["Positioning", "Launch strategy", "Research", "Writing"],
    posted: "4 days ago",
  },
  {
    id: "backend-engineer",
    title: "Backend Engineer",
    company: "CloudRail",
    initials: "C",
    mark: "cloudrail",
    location: "Remote · North America",
    salary: "$145k – $180k",
    category: "Engineering",
    summary: "Make reliable infrastructure feel simple for the people who use it.",
    description:
      "Design and improve the services behind a growing developer platform. You'll help the team build dependable systems, make sound technical decisions, and keep the developer experience in focus.",
    skills: ["Node.js", "APIs", "Distributed systems", "PostgreSQL"],
    posted: "5 days ago",
  },
  {
    id: "operations-coordinator",
    title: "People Operations Coordinator",
    company: "Sunday Goods",
    initials: "S",
    mark: "sunday",
    location: "Remote · US",
    salary: "$68k – $82k",
    category: "Operations",
    summary: "Create a warm, organized experience for a distributed team.",
    description:
      "Keep the details of team life running smoothly, from welcoming new teammates to improving everyday processes. You'll bring care, organization, and a helpful point of view to a growing remote-first company.",
    skills: ["Coordination", "People support", "Documentation", "Remote work"],
    posted: "1 week ago",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Openrole — Find work that fits" },
      {
        name: "description",
        content: "Browse thoughtful job openings, apply in a few steps, and keep your applications organized in Openrole.",
      },
      { property: "og:title", content: "Openrole — Find work that fits" },
      {
        property: "og:description",
        content: "Browse thoughtful job openings, apply in a few steps, and keep your applications organized in Openrole.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [view, setView] = useState<PageView>("discover");
  const [category, setCategory] = useState<(typeof categories)[number]>("All roles");
  const [applicationFilter, setApplicationFilter] = useState<"All" | "Active" | "Withdrawn">("All");
  const [search, setSearch] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id ?? "");
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setApplications(parsed as JobApplication[]);
      }
    } catch {
      setApplications([]);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // The demo remains usable for the current visit if browser storage is unavailable.
    }
  }, [applications, storageReady]);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesCategory = category === "All roles" || job.category === category;
      const matchesSearch =
        query.length === 0 ||
        `${job.title} ${job.company} ${job.location} ${job.category}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const selectedJob = jobs.find((job) => job.id === selectedJobId) ?? filteredJobs[0] ?? jobs[0];
  const existingApplication = applications.find(
    (application) => application.jobId === selectedJob?.id && application.status !== "Withdrawn",
  );
  const visibleApplications = applications.filter((application) => {
    if (applicationFilter === "Active") return application.status !== "Withdrawn";
    if (applicationFilter === "Withdrawn") return application.status === "Withdrawn";
    return true;
  });

  function chooseCategory(nextCategory: (typeof categories)[number]) {
    setCategory(nextCategory);
    const firstMatch = jobs.find((job) => nextCategory === "All roles" || job.category === nextCategory);
    if (firstMatch) setSelectedJobId(firstMatch.id);
  }

  function startApplication() {
    setFormError("");
    setApplyOpen(true);
  }

  function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedJob || existingApplication) return;
    const cleanName = applicantName.trim();
    const cleanEmail = applicantEmail.trim();
    if (!cleanName || !cleanEmail) {
      setFormError("Add your name and email to continue.");
      return;
    }

    const newApplication: JobApplication = {
      id: `${selectedJob.id}-${Date.now()}`,
      jobId: selectedJob.id,
      title: selectedJob.title,
      company: selectedJob.company,
      initials: selectedJob.initials,
      mark: selectedJob.mark,
      location: selectedJob.location,
      salary: selectedJob.salary,
      status: "Under review",
      submittedAt: new Date().toISOString(),
      applicantName: cleanName,
      applicantEmail: cleanEmail,
      note: note.trim(),
    };

    setApplications((current) => [newApplication, ...current]);
    setApplyOpen(false);
    setApplicantName("");
    setApplicantEmail("");
    setNote("");
    setView("applications");
  }

  function withdrawApplication(applicationId: string) {
    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId ? { ...application, status: "Withdrawn" } : application,
      ),
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a
            href="#top"
            className="brand-lockup"
            aria-label="Openrole home"
            onClick={() => setView("discover")}
          >
            <span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span>
            <span>openrole</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <Button
              type="button"
              variant="ghost"
              className={`nav-tab ${view === "discover" ? "is-active" : ""}`}
              aria-current={view === "discover" ? "page" : undefined}
              onClick={() => setView("discover")}
            >
              Explore jobs
            </Button>
            <Button
              type="button"
              variant="ghost"
              className={`nav-tab ${view === "applications" ? "is-active" : ""}`}
              aria-current={view === "applications" ? "page" : undefined}
              onClick={() => setView("applications")}
            >
              My applications
              <span className="nav-count">{applications.length}</span>
            </Button>
          </nav>
          <div className="workspace-chip"><span className="workspace-dot" /> Demo workspace</div>
        </div>
      </header>

      <main id="top" className="workspace">
        <section className="welcome-row" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">A better way to find your next role</p>
            <h1 id="page-title">Find work that <span>fits.</span></h1>
            <p className="welcome-copy">Thoughtful openings, all in one place.</p>
          </div>
          <div className="summary-stats" aria-label="Job search summary">
            <div className="summary-stat">
              <span className="stat-number">{jobs.length.toString().padStart(2, "0")}</span>
              <span className="stat-label">open roles</span>
            </div>
            <span className="stat-divider" aria-hidden="true" />
            <div className="summary-stat">
              <span className="stat-number">{applications.length.toString().padStart(2, "0")}</span>
              <span className="stat-label">your applications</span>
            </div>
          </div>
        </section>

        <div className="page-tabs" role="tablist" aria-label="Job workspace views">
          <Button
            type="button"
            variant="ghost"
            role="tab"
            aria-selected={view === "discover"}
            className={`page-tab ${view === "discover" ? "is-active" : ""}`}
            onClick={() => setView("discover")}
          >
            <Search aria-hidden="true" /> Explore jobs <span className="tab-count">{jobs.length}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            role="tab"
            aria-selected={view === "applications"}
            className={`page-tab ${view === "applications" ? "is-active" : ""}`}
            onClick={() => setView("applications")}
          >
            <FileText aria-hidden="true" /> My applications <span className="tab-count">{applications.length}</span>
          </Button>
        </div>

        {view === "discover" ? (
          <section className="discover-view" aria-label="Explore job openings">
            <div className="search-row">
              <label className="search-field">
                <Search aria-hidden="true" />
                <Input
                  type="search"
                  aria-label="Search jobs, companies, or locations"
                  placeholder="Job title, company, or location"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <div className="search-hint"><span className="search-hint-dot" /> {filteredJobs.length} roles to explore</div>
            </div>

            <div className="category-row" aria-label="Filter jobs by category">
              {categories.map((item) => (
                <Button
                  type="button"
                  key={item}
                  variant="ghost"
                  size="sm"
                  className={`category-chip ${category === item ? "is-selected" : ""}`}
                  aria-pressed={category === item}
                  onClick={() => chooseCategory(item)}
                >
                  {item}
                </Button>
              ))}
            </div>

            <div className="results-heading">
              <div>
                <h2>Open roles <span>{filteredJobs.length}</span></h2>
                <p>Hand-picked opportunities from good teams.</p>
              </div>
              <span className="sort-label">Recently added <span className="sort-caret">⌄</span></span>
            </div>

            {filteredJobs.length > 0 ? (
              <div className="results-layout">
                <div className="job-list" aria-label="Job openings">
                  {filteredJobs.map((job) => (
                    <Button
                      key={job.id}
                      type="button"
                      variant="ghost"
                      className={`job-card ${selectedJob?.id === job.id ? "is-selected" : ""}`}
                      aria-label={`View ${job.title} at ${job.company}`}
                      aria-pressed={selectedJob?.id === job.id}
                      onClick={() => setSelectedJobId(job.id)}
                    >
                      <span className={`company-mark mark-${job.mark}`} aria-hidden="true">{job.initials}</span>
                      <span className="job-card-main">
                        <span className="job-card-topline">
                          <span className="job-card-title">{job.title}</span>
                          {applications.some((application) => application.jobId === job.id && application.status !== "Withdrawn") ? (
                            <span className="applied-indicator"><Check aria-hidden="true" /> Applied</span>
                          ) : null}
                        </span>
                        <span className="job-card-company">{job.company} <span>·</span> {job.location}</span>
                        <span className="job-card-bottom"><span>{job.category}</span><span>{job.salary}</span></span>
                      </span>
                      <ArrowUpRight className="job-card-arrow" aria-hidden="true" />
                    </Button>
                  ))}
                </div>

                {selectedJob ? (
                  <article className="job-detail" aria-label={`${selectedJob.title} details`}>
                    <div className="detail-topline">
                      <span className={`company-mark company-mark-large mark-${selectedJob.mark}`} aria-hidden="true">{selectedJob.initials}</span>
                      <span className="detail-posted"><Clock3 aria-hidden="true" /> {selectedJob.posted}</span>
                    </div>
                    <p className="detail-company">{selectedJob.company}</p>
                    <h2>{selectedJob.title}</h2>
                    <p className="detail-summary">{selectedJob.summary}</p>
                    <div className="detail-facts">
                      <span><MapPin aria-hidden="true" /> {selectedJob.location}</span>
                      <span><Building2 aria-hidden="true" /> {selectedJob.category}</span>
                      <span><BriefcaseBusiness aria-hidden="true" /> Full-time</span>
                    </div>
                    <div className="salary-block">
                      <span>Salary range</span>
                      <strong>{selectedJob.salary}<small> / year</small></strong>
                    </div>
                    <div className="detail-section">
                      <h3>About the role</h3>
                      <p>{selectedJob.description}</p>
                    </div>
                    <div className="detail-section skills-section">
                      <h3>What you'll bring</h3>
                      <div className="skill-list">
                        {selectedJob.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}
                      </div>
                    </div>
                    <div className="detail-actions">
                      <Button type="button" className="apply-button" onClick={startApplication} disabled={Boolean(existingApplication)}>
                        {existingApplication ? <><Check aria-hidden="true" /> Application sent</> : <><Send aria-hidden="true" /> Apply for this role</>}
                      </Button>
                      <p>Quick application · No account needed</p>
                    </div>
                  </article>
                ) : null}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon"><Search aria-hidden="true" /></span>
                <h3>No matching roles</h3>
                <p>Try a different search or browse all openings.</p>
                <Button type="button" variant="outline" onClick={() => { setSearch(""); chooseCategory("All roles"); }}>Clear filters</Button>
              </div>
            )}
          </section>
        ) : (
          <section className="applications-view" aria-label="Your job applications">
            <div className="applications-heading">
              <div>
                <p className="eyebrow">Your search, in one place</p>
                <h2>My applications</h2>
                <p className="applications-subtitle">Keep track of where you've applied and what comes next.</p>
              </div>
              <Button type="button" variant="outline" className="browse-button" onClick={() => setView("discover")}>
                Explore jobs <ArrowUpRight aria-hidden="true" />
              </Button>
            </div>

            <div className="application-filters" aria-label="Filter applications">
              {(["All", "Active", "Withdrawn"] as const).map((filter) => (
                <Button
                  type="button"
                  key={filter}
                  variant="ghost"
                  size="sm"
                  className={`category-chip ${applicationFilter === filter ? "is-selected" : ""}`}
                  aria-pressed={applicationFilter === filter}
                  onClick={() => setApplicationFilter(filter)}
                >
                  {filter}{filter === "All" ? ` (${applications.length})` : filter === "Active" ? ` (${applications.filter((application) => application.status !== "Withdrawn").length})` : ` (${applications.filter((application) => application.status === "Withdrawn").length})`}
                </Button>
              ))}
            </div>

            {visibleApplications.length > 0 ? (
              <div className="application-list">
                <div className="application-list-header"><span>Role</span><span>Applied</span><span>Status</span><span /></div>
                {visibleApplications.map((application) => (
                  <div className="application-row" key={application.id}>
                    <div className="application-role">
                      <span className={`company-mark mark-${application.mark}`} aria-hidden="true">{application.initials}</span>
                      <div><h3>{application.title}</h3><p>{application.company} <span>·</span> {application.location}</p><small>{application.salary} / year</small></div>
                    </div>
                    <div className="application-date"><CalendarDays aria-hidden="true" /><span>{new Date(application.submittedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span></div>
                    <span className={`status-pill ${application.status === "Withdrawn" ? "is-withdrawn" : "is-review"}`}>
                      <span className="status-dot" />{application.status}
                    </span>
                    <div className="application-row-action">
                      {application.status !== "Withdrawn" ? (
                        <Button type="button" variant="ghost" size="sm" className="withdraw-button" onClick={() => withdrawApplication(application.id)}>
                          Withdraw
                        </Button>
                      ) : <span className="withdrawn-label">Closed</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state applications-empty">
                <span className="empty-icon"><FileText aria-hidden="true" /></span>
                <h3>{applications.length === 0 ? "Your next step starts here" : "Nothing in this view"}</h3>
                <p>{applications.length === 0 ? "Apply to a role and it will appear here, ready to track." : "Try another filter to see your applications."}</p>
                {applications.length === 0 ? <Button type="button" onClick={() => setView("discover")}>Explore open roles <ArrowUpRight aria-hidden="true" /></Button> : null}
              </div>
            )}
          </section>
        )}

        <footer className="page-footer"><span>Openrole</span><span>Good work starts with a good fit.</span><span>{jobs.length} thoughtful openings</span></footer>
      </main>

      {applyOpen && selectedJob ? (
        <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setApplyOpen(false); }}>
          <section className="apply-dialog" role="dialog" aria-modal="true" aria-labelledby="apply-title">
            <div className="dialog-header">
              <div>
                <span className="dialog-kicker">Quick application</span>
                <h2 id="apply-title">Apply to {selectedJob.company}</h2>
                <p>{selectedJob.title}</p>
              </div>
              <Button type="button" variant="ghost" size="icon" className="close-button" aria-label="Close application form" onClick={() => setApplyOpen(false)}><X aria-hidden="true" /></Button>
            </div>
            <form onSubmit={submitApplication} className="apply-form">
              <label className="form-field">
                <span>Full name</span>
                <Input autoFocus required value={applicantName} onChange={(event) => setApplicantName(event.target.value)} placeholder="Your name" />
              </label>
              <label className="form-field">
                <span>Email address</span>
                <span className="input-with-icon"><Mail aria-hidden="true" /><Input required type="email" value={applicantEmail} onChange={(event) => setApplicantEmail(event.target.value)} placeholder="you@example.com" /></span>
              </label>
              <label className="form-field">
                <span>Note to the team <small>Optional</small></span>
                <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="A few words about why this role interests you…" rows={3} />
              </label>
              {formError ? <p className="form-error" role="alert">{formError}</p> : null}
              <div className="form-footer">
                <p>Your application is saved privately in this demo.</p>
                <Button type="submit" className="apply-button"><Send aria-hidden="true" /> Send application</Button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
