import Link from "next/link";
import { notFound } from "next/navigation";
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

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) notFound();

  const result = await pool.query("SELECT * FROM jobs WHERE id = $1", [Number(id)]);

  if (result.rows.length === 0) notFound();

  const job: Job = result.rows[0];

  return (
    <main className="details-container">

      <Link href="/jobs" className="back-link">
        ← Back to Jobs
      </Link>

      <section className="details-header">

        <div className="details-company-logo">
          {job.company.charAt(0).toUpperCase()}
        </div>

        <div>
          <h1 className="details-title">{job.title}</h1>

          <p className="details-company">
            {job.company}
          </p>

          <div className="details-meta">
            <span>📍 {job.location}</span>
            <span>💼 {job.employment_type}</span>
            <span>💰 {job.salary}</span>
          </div>
        </div>

      </section>

      <div className="details-layout">

        <div className="details-main">

          <section className="details-card">
            <h2>Job Description</h2>

            <p className="job-description-text">
              {job.description}
            </p>
          </section>

          <section className="details-card">
            <h2>Required Skills</h2>

            <div className="details-skills">
              {(job.skills || "")
                .split(",")
                .filter((skill) => skill.trim())
                .map((skill, index) => (
                  <span key={index} className="skill-tag">
                    {skill.trim()}
                  </span>
                ))}
            </div>
          </section>

          <section className="details-card">
            <h2>Job Information</h2>

            <p>
              <strong>Category:</strong> {job.category}
            </p>

            <p>
              <strong>Employment Type:</strong> {job.employment_type}
            </p>

            <p>
              <strong>Location:</strong> {job.location}
            </p>

            <p>
              <strong>Salary:</strong> {job.salary}
            </p>
          </section>

        </div>

        <aside className="details-sidebar">

          <div className="details-card">
            <h2>Apply for this Job</h2>

            <p>
              Interested in this opportunity?
              Submit your application today.
            </p>

            <Link
              href={`/jobs/${job.id}/apply`}
              className="apply-button sidebar-apply"
            >
              Apply Now
            </Link>

          </div>

          <div className="details-card">
            <h2>Company</h2>

            <h3>{job.company}</h3>

            <p>{job.location}</p>
          </div>

        </aside>

      </div>

    </main>
  );
}