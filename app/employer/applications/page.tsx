"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Application = {
  application_id: number;
  job_id: number;
  applicant_name: string;
  email: string;
  phone: string;
  cover_letter: string;
  resume_filename: string | null;
  resume_path: string | null;
  resume_original_name: string | null;
  resume_mime_type: string | null;
  resume_size: number | null;
  status: string;
  applied_at: string;
  job_title: string;
  company: string;
  location: string;
};

export default function EmployerApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Load applications
  useEffect(() => {
    async function fetchApplications() {
      try {
        const response = await fetch("/api/applications");

        if (!response.ok) {
          throw new Error("Unable to fetch applications");
        }

        const data = await response.json();
        setApplications(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load applications.");
      } finally {
        setLoading(false);
      }
    }

    fetchApplications();
  }, []);

  // Update application status
  async function updateStatus(
    applicationId: number,
    newStatus: string
  ) {
    setUpdatingId(applicationId);

    try {
      const response = await fetch(
        `/api/applications/${applicationId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update status.");
        return;
      }

      setApplications((previous) =>
        previous.map((application) =>
          application.application_id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );
    } catch (err) {
      console.error(err);
      alert("Unable to connect to server.");
    } finally {
      setUpdatingId(null);
    }
  }

  // Filter applications
  const filteredApplications = applications.filter(
    (application) =>
      filter === "All" || application.status === filter
  );

  const pendingCount = applications.filter(
    (a) => a.status === "Pending"
  ).length;

  const reviewedCount = applications.filter(
    (a) => a.status === "Reviewed"
  ).length;

  const selectedCount = applications.filter(
    (a) => a.status === "Selected"
  ).length;

  const rejectedCount = applications.filter(
    (a) => a.status === "Rejected"
  ).length;

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatFileSize(size: number | null) {
    if (!size) return "Unknown size";

    return `${(size / 1024 / 1024).toFixed(2)} MB`;
  }

  return (
    <main className="employer-dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="logo">
          Job<span>Connect</span>
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/jobs">Find Jobs</Link>
          <Link href="/employer/jobs/new">Post a Job</Link>
          <Link href="/employer/applications">
            Applications
          </Link>
        </div>
      </nav>

      {/* Header */}
      <section className="employer-dashboard-header">
        <h1>Employer Dashboard</h1>

        <p>
          Manage job applications and review candidates.
        </p>
      </section>

      {/* Statistics */}
      <section className="application-stats">
        <div className="application-stat-card">
          <h3>Total Applications</h3>
          <p>{applications.length}</p>
        </div>

        <div className="application-stat-card">
          <h3>Pending</h3>
          <p>{pendingCount}</p>
        </div>

        <div className="application-stat-card">
          <h3>Reviewed</h3>
          <p>{reviewedCount}</p>
        </div>

        <div className="application-stat-card">
          <h3>Selected</h3>
          <p>{selectedCount}</p>
        </div>

        <div className="application-stat-card">
          <h3>Rejected</h3>
          <p>{rejectedCount}</p>
        </div>
      </section>

      {/* Application List */}
      <section className="application-dashboard-content">
        <div className="application-dashboard-title">
          <h2>Applications Received</h2>

          <p>
            Review candidates who applied to your job listings.
          </p>
        </div>

        {/* Filter */}
        <div className="application-filter">
          <label htmlFor="statusFilter">
            Filter by Status:
          </label>

          <select
            id="statusFilter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {loading && (
          <div className="application-empty">
            Loading applications...
          </div>
        )}

        {error && (
          <div className="application-error">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          filteredApplications.length === 0 && (
            <div className="application-empty">
              <h3>No applications found</h3>

              <p>
                Applications will appear here when job seekers apply.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          filteredApplications.length > 0 && (
            <div className="application-list">
              {filteredApplications.map((application) => (
                <article
                  className="application-card"
                  key={application.application_id}
                >
                  {/* Header */}
                  <div className="application-card-header">
                    <div>
                      <h3>{application.applicant_name}</h3>

                      <p className="application-job-title">
                        Applied for: {application.job_title}
                      </p>

                      <p className="application-company">
                        {application.company}
                      </p>
                    </div>

                    <span
                      className={`application-status status-${application.status.toLowerCase()}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  {/* Applicant Information */}
                  <div className="application-details">
                    <p>
                      <strong>Email:</strong>{" "}
                      {application.email}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {application.phone}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {application.location}
                    </p>

                    <p>
                      <strong>Applied:</strong>{" "}
                      {formatDate(application.applied_at)}
                    </p>
                  </div>

                  {/* Resume */}
                  <div className="application-cover-letter">
                    <h4>Resume</h4>

                    {application.resume_filename ? (
                      <>
                        <p>
                          <strong>File:</strong>{" "}
                          {application.resume_original_name ||
                            application.resume_filename}
                        </p>

                        <p>
                          <strong>Type:</strong>{" "}
                          {application.resume_mime_type || "Unknown"}
                        </p>

                        <p>
                          <strong>Size:</strong>{" "}
                          {formatFileSize(application.resume_size)}
                        </p>

                        <a
                          href={`/api/applications/${application.application_id}/resume`}
                          className="apply-submit"
                        >
                          View / Download Resume
                        </a>
                      </>
                    ) : (
                      <p>No resume uploaded.</p>
                    )}
                  </div>

                  {/* Cover Letter */}
                  <div className="application-cover-letter">
                    <h4>Cover Letter</h4>

                    <p>
                      {application.cover_letter ||
                        "No cover letter provided."}
                    </p>
                  </div>

                  {/* Status Update */}
                  <div className="application-update">
                    <label>
                      Update Status:
                    </label>

                    <select
                      value={application.status}
                      disabled={
                        updatingId === application.application_id
                      }
                      onChange={(e) =>
                        updateStatus(
                          application.application_id,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    {updatingId === application.application_id && (
                      <small>Updating status...</small>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <h3>
          Job<span>Connect</span>
        </h3>

        <p>
          Connecting talented people with great opportunities.
        </p>

        <p>© 2026 JobConnect. Job Portal Project.</p>
      </footer>
    </main>
  );
}