import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  employment_type: string;
  salary: string;
  category: string;
  description: string;
  skills: string;
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; location?: string; type?: string }>;
}) {
  const params = await searchParams;
  const keyword = (params.q ?? "").trim();
  const location = (params.location ?? "").trim();
  const jobType = (params.type ?? "").trim();

  let filteredJobs: Job[] = [];
  let error = "";

  try {
    const result = await pool.query(
      `SELECT * FROM jobs
       WHERE ($1 = '' OR title ILIKE '%' || $1 || '%' OR company ILIKE '%' || $1 || '%'
              OR skills ILIKE '%' || $1 || '%' OR category ILIKE '%' || $1 || '%')
         AND ($2 = '' OR location ILIKE '%' || $2 || '%')
         AND ($3 = '' OR employment_type = $3)
       ORDER BY created_at DESC`,
      [keyword, location, jobType]
    );
    filteredJobs = result.rows;
  } catch (err) {
    console.error("Jobs page error:", err);
    error = "Unable to load jobs. Please try again.";
  }

  return (
    <main>
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="logo">
          Job<span>Connect</span>
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/jobs">Find Jobs</Link>
          <Link href="/employer/jobs/new">Post a Job</Link>
        </div>

        <Link href="/employer/jobs/new" className="post-btn">
          Post a Job
        </Link>
      </nav>

      {/* Hero */}
      <section className="jobs-hero">
        <h1>Find Your Dream Job</h1>
        <p>
          Discover opportunities that match your skills and career goals.
        </p>
      </section>

      {/* Filters */}
      <section className="job-search-container">
        <form className="filter-box" action="/jobs" method="GET">
          <div className="filter-input">
            <label htmlFor="q">Job Title / Keyword</label>
            <input id="q" name="q" type="text" placeholder="Search jobs, skills or companies" defaultValue={keyword} />
          </div>

          <div className="filter-input">
            <label htmlFor="location">Location</label>
            <input id="location" name="location" type="text" placeholder="Enter location" defaultValue={location} />
          </div>

          <div className="filter-input">
            <label htmlFor="type">Job Type</label>
            <select id="type" name="type" defaultValue={jobType}>
              <option value="">All Types</option>
              <option value="Full Time">Full Time</option>
              <option value="Part Time">Part Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <button type="submit" className="filter-reset">Search</button>
          <Link href="/jobs" className="filter-reset">Reset</Link>
        </form>
      </section>

      {/* Jobs List */}
      <section className="all-jobs">
        <div className="results-heading">
          <div>
            <h2>Available Jobs</h2>

            <p>
              {`${filteredJobs.length} jobs found`}
            </p>
          </div>

          <Link href="/employer/jobs/new" className="post-btn">
            + Post a Job
          </Link>
        </div>

        {error && (
          <div className="empty-jobs">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <Link href="/jobs" className="filter-reset">Retry</Link>
          </div>
        )}

        {!error && filteredJobs.length === 0 && (
          <div className="empty-jobs">
            <div>🔍</div>
            <h3>No jobs found</h3>
            <p>Try changing your search or filters.</p>

            <Link href="/jobs" className="filter-reset">Clear Filters</Link>
          </div>
        )}

        {!error && filteredJobs.length > 0 && (
          <div className="database-jobs-grid">
            {filteredJobs.map((job) => (
              <div className="database-job-card" key={job.id}>
                <div className="database-job-top">
                  <div className="database-job-logo">
                    💼
                  </div>

                  <span className="database-job-type">
                    {job.employment_type}
                  </span>
                </div>

                <h3>{job.title}</h3>

                <p className="database-job-company">
                  {job.company}
                </p>

                <div className="database-job-meta">
                  <span>📍 {job.location}</span>
                  <span>💰 {job.salary}</span>
                  <span>🏷️ {job.category}</span>
                </div>

                <p className="database-job-description">
                  {job.description}
                </p>

                {job.skills && (
                  <div className="database-job-skills">
                    <strong>Skills:</strong> {job.skills}
                  </div>
                )}

                <Link
                  href={`/jobs/${job.id}`}
                  className="database-job-details"
                >
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <h3>
          Job<span>Connect</span>
        </h3>

        <p>Connecting talented people with great opportunities.</p>

        <p>© 2026 JobConnect. Job Portal Project.</p>
      </footer>
    </main>
  );
}