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
};

export default async function Home() {
  let jobs: Job[] = [];
  try {
    const result = await pool.query(
      "SELECT id, title, company, location, employment_type, salary, category FROM jobs ORDER BY created_at DESC LIMIT 4"
    );
    jobs = result.rows;
  } catch (error) {
    console.error("Home jobs error:", error);
  }

  return (
    <main>
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          Job<span>Connect</span>
        </div>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/jobs">Find Jobs</Link>
          <Link href="/employer/jobs/new">Post a Job</Link>
        </div>

        <div className="nav-buttons">
          <Link href="/login" className="login-btn">Login</Link>
          <Link href="/employer/jobs/new" className="post-btn">
            Post a Job
          </Link>
        </div>
      </nav>

      {/* Hero section */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-tag">YOUR CAREER STARTS HERE</p>

          <h1>
            Find Your
            <span> Dream Job</span>
          </h1>

          <p className="hero-description">
            Discover exciting opportunities, connect with top companies
            and take the next step in your career.
          </p>

          {/* Search */}
          <form action="/jobs" method="GET" className="search-box">
            <div className="search-field">
              <span>🔎</span>
              <input name="q" type="text" placeholder="Job title or company" />
            </div>

            <div className="search-field">
              <span>📍</span>
              <input name="location" type="text" placeholder="Location" />
            </div>

            <button type="submit" className="search-btn">
              Search Jobs
            </button>
          </form>

          <p className="popular">
            Popular: React Developer, Java, Python, Data Analyst
          </p>
        </div>

        <div className="hero-image">
          <div className="hero-emoji">👩🏻‍💻</div>
          <div className="floating-card">
            <span>🎯</span>
            <div>
              <strong>Career Opportunities</strong>
              <p>Find the right job for you</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories">
        <h2>Explore Job Categories</h2>
        <p className="section-description">
          Find opportunities in your preferred industry
        </p>

        <div className="category-grid">
          <div className="category-card">
            <span>💻</span>
            <h3>Technology</h3>
            <p>Development & IT</p>
          </div>

          <div className="category-card">
            <span>📊</span>
            <h3>Data & Analytics</h3>
            <p>Data-driven careers</p>
          </div>

          <div className="category-card">
            <span>🎨</span>
            <h3>Design</h3>
            <p>Creative opportunities</p>
          </div>

          <div className="category-card">
            <span>📈</span>
            <h3>Marketing</h3>
            <p>Business & growth</p>
          </div>
        </div>
      </section>

      {/* Jobs */}
      <section className="jobs-section" id="jobs-section">
        <div className="section-heading">
          <div>
            <h2>Featured Jobs</h2>
            <p className="section-description">
              Explore the latest opportunities
            </p>
          </div>

          <Link href="/jobs" className="view-all">
            View All Jobs →
          </Link>
        </div>

        <div className="job-grid">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div className="job-card" key={job.id}>
                <div className="job-top">
                  <div className="company-logo">💼</div>
                  <span className="job-type">{job.employment_type}</span>
                </div>

                <h3>{job.title}</h3>
                <p className="company-name">{job.company}</p>

                <div className="job-info">
                  <span>📍 {job.location}</span>
                  <span>💰 {job.salary}</span>
                </div>

                <div className="job-bottom">
                  <span className="category-tag">{job.category}</span>

                  <Link href={`/jobs/${job.id}`} className="apply-link">
                    View Details →
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <p className="no-jobs">
              No jobs posted yet. Employers can post the first one!
            </p>
          )}
        </div>
      </section>

      {/* Employer section */}
      <section className="employer-banner">
        <div>
          <h2>Are you hiring?</h2>
          <p>
            Find talented candidates and grow your team with JobConnect.
          </p>
        </div>

        <Link href="/employer/jobs/new" className="employer-btn">
          Post a Job →
        </Link>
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