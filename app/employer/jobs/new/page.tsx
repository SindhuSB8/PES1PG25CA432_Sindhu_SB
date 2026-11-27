"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PostJobPage() {
  const router = useRouter();

  // Authentication state
  const [checkingAccess, setCheckingAccess] = useState(true);

  // Job form states
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("Full Time");
  const [salary, setSalary] = useState("");
  const [category, setCategory] = useState("Technology");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");

  // Submission states
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Check authentication and employer role
  useEffect(() => {
    async function checkAccess() {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (data.user?.role !== "employer") {
          router.replace("/jobs");
          return;
        }

        setCheckingAccess(false);
      } catch (error) {
        console.error("Authentication check failed:", error);
        router.replace("/login");
      }
    }

    checkAccess();
  }, [router]);

  // Submit job form
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (
      !title.trim() ||
      !company.trim() ||
      !location.trim() ||
      !salary.trim() ||
      !description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (description.trim().length < 20) {
      setError(
        "Job description must contain at least 20 characters."
      );
      return;
    }

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          company,
          location,
          employment_type: type,
          salary,
          category,
          description,
          skills,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to post job.");
        return;
      }

      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setError("Unable to connect to the server.");
    }
  }

  // Reset form
  function resetForm() {
    setTitle("");
    setCompany("");
    setLocation("");
    setType("Full Time");
    setSalary("");
    setCategory("Technology");
    setDescription("");
    setSkills("");
    setSubmitted(false);
    setError("");
  }

  // Display while checking authentication
  if (checkingAccess) {
    return (
      <main className="post-job-container">
        <div className="post-job-card">
          <h2>Checking authentication...</h2>
          <p>Please wait.</p>
        </div>
      </main>
    );
  }

  // Success screen
  if (submitted) {
    return (
      <main className="post-success">
        <div className="post-success-card">
          <div className="post-success-icon">✓</div>

          <h1>Job Posted Successfully!</h1>

          <p>
            Your job posting for <strong>{title}</strong> at{" "}
            <strong>{company}</strong> has been submitted.
          </p>

          <p className="post-success-note">
            Your job has been saved to the database and is
            available for job seekers to browse.
          </p>

          <button
            className="submit-job-button"
            onClick={resetForm}
          >
            Post Another Job
          </button>

          <Link href="/jobs" className="post-back-link">
            Browse Jobs
          </Link>

          <Link
            href="/employer/applications"
            className="post-back-link"
          >
            Employer Dashboard
          </Link>

          <Link href="/" className="post-back-link">
            Back to Home
          </Link>
        </div>
      </main>
    );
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

        <Link href="/jobs" className="post-btn">
          Browse Jobs
        </Link>
      </nav>

      {/* Page Header */}
      <section className="post-job-header">
        <h1>Post a New Job</h1>

        <p>
          Find talented candidates by creating your job listing.
        </p>
      </section>

      {/* Form */}
      <section className="post-job-container">
        <div className="post-job-card">
          <div className="post-job-heading">
            <h2>Job Information</h2>
            <p>
              Enter the details about the job opportunity.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Job Title */}
            <div className="post-form-group">
              <label htmlFor="title">
                Job Title <span>*</span>
              </label>

              <input
                id="title"
                type="text"
                placeholder="e.g. Frontend Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Company */}
            <div className="post-form-group">
              <label htmlFor="company">
                Company Name <span>*</span>
              </label>

              <input
                id="company"
                type="text"
                placeholder="Enter company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>

            {/* Location */}
            <div className="post-form-group">
              <label htmlFor="location">
                Job Location <span>*</span>
              </label>

              <input
                id="location"
                type="text"
                placeholder="e.g. Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            {/* Job Type */}
            <div className="post-form-group">
              <label htmlFor="type">
                Employment Type <span>*</span>
              </label>

              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            {/* Salary */}
            <div className="post-form-group">
              <label htmlFor="salary">
                Salary <span>*</span>
              </label>

              <input
                id="salary"
                type="text"
                placeholder="e.g. 4 - 8 LPA"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                required
              />
            </div>

            {/* Category */}
            <div className="post-form-group">
              <label htmlFor="category">
                Job Category
              </label>

              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Data">Data & Analytics</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="HR">Human Resources</option>
                <option value="Sales">Sales</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Description */}
            <div className="post-form-group">
              <label htmlFor="description">
                Job Description <span>*</span>
              </label>

              <textarea
                id="description"
                rows={6}
                placeholder="Describe the job role, responsibilities and expectations..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* Skills */}
            <div className="post-form-group">
              <label htmlFor="skills">
                Required Skills
              </label>

              <input
                id="skills"
                type="text"
                placeholder="e.g. React, JavaScript, HTML, CSS"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />

              <small>Separate skills using commas.</small>
            </div>

            {/* Error */}
            {error && (
              <div className="post-form-error">
                {error}
              </div>
            )}

            {/* Buttons */}
            <div className="post-form-buttons">
              <button
                type="submit"
                className="submit-job-button"
              >
                Post Job
              </button>

              <Link href="/" className="cancel-job-button">
                Cancel
              </Link>
            </div>
          </form>
        </div>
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