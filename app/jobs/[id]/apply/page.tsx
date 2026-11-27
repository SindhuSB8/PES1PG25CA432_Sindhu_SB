
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
};

export default function ApplyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [job, setJob] = useState<Job | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [resume, setResume] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch job details
  useEffect(() => {
    async function fetchJob() {
      try {
        const response = await fetch(`/api/jobs/${id}`);

        if (!response.ok) {
          throw new Error("Job not found");
        }

        const data = await response.json();
        setJob(data);
      } catch {
        setError("Unable to find this job.");
      } finally {
        setLoading(false);
      }
    }

    fetchJob();
  }, [id]);

  // Submit application
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!resume) {
      setError("Please upload your resume (PDF, DOC or DOCX, max 5 MB).");
      return;
    }

    setSubmitting(true);

    try {
      let uploadedResume = null;

      // Step 1: Upload resume if selected
      if (resume) {
        setUploadingResume(true);

        const formData = new FormData();
        formData.append("resume", resume);

        const uploadResponse = await fetch("/api/resumes", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || "Resume upload failed."
          );
        }

        uploadedResume = uploadData.resume;

        setUploadingResume(false);
      }

      // Step 2: Submit application
      const applicationResponse = await fetch(
        "/api/applications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            job_id: id,
            applicant_name: name,
            email,
            phone,
            cover_letter: coverLetter,

            resume_filename: uploadedResume?.filename || null,
            resume_path: uploadedResume?.path || null,
            resume_original_name:
              uploadedResume?.originalName || null,
            resume_mime_type:
              uploadedResume?.mimeType || null,
            resume_size: uploadedResume?.size || null,
          }),
        }
      );

      const applicationData =
        await applicationResponse.json();

      if (!applicationResponse.ok) {
        throw new Error(
          applicationData.message ||
            "Application submission failed."
        );
      }

      setSuccess(true);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit application."
      );
    } finally {
      setSubmitting(false);
      setUploadingResume(false);
    }
  }

  // Loading
  if (loading) {
    return (
      <main className="apply-page">
        <p>Loading job information...</p>
      </main>
    );
  }

  // Job not found
  if (!job) {
    return (
      <main className="apply-page">
        <h1>Job Not Found</h1>

        <Link href="/jobs" className="apply-submit">
          Browse Jobs
        </Link>
      </main>
    );
  }

  // Application successful
  if (success) {
    return (
      <main className="apply-page">
        <div className="apply-card apply-success">
          <div className="apply-success-icon">✓</div>

          <h1>Application Submitted!</h1>

          <p>
            Your application for <strong>{job.title}</strong>{" "}
            at <strong>{job.company}</strong> has been submitted
            successfully.
          </p>

          <Link href="/jobs" className="apply-submit">
            Browse More Jobs
          </Link>

          <Link href="/" className="apply-back">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="apply-page">
      <Link href={`/jobs/${id}`} className="apply-back">
        ← Back to Job Details
      </Link>

      {/* Job Information */}
      <div className="apply-job-info">
        <h1>Apply for Job</h1>

        <h2>{job.title}</h2>

        <p>{job.company}</p>

        <p>📍 {job.location}</p>
      </div>

      {/* Application Form */}
      <div className="apply-card">
        <h2>Application Details</h2>

        <p className="apply-description">
          Fill in your details to apply for this position.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div className="apply-form-group">
            <label htmlFor="name">Full Name *</label>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email */}
          <div className="apply-form-group">
            <label htmlFor="email">Email Address *</label>

            <input
              id="email"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Phone */}
          <div className="apply-form-group">
            <label htmlFor="phone">Phone Number *</label>

            <input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          {/* Cover Letter */}
          <div className="apply-form-group">
            <label htmlFor="coverLetter">Cover Letter</label>

            <textarea
              id="coverLetter"
              rows={5}
              placeholder="Tell the employer why you are suitable for this job..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
          </div>

          {/* Resume Upload */}
          <div className="apply-form-group">
            <label htmlFor="resume">
              Resume (PDF, DOC, DOCX)
            </label>

            <input
              id="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;

                if (file && file.size > 5 * 1024 * 1024) {
                  setError("Resume must be smaller than 5 MB.");
                  e.target.value = "";
                  setResume(null);
                  return;
                }

                setError("");
                setResume(file);
              }}
            />

            {resume && (
              <p className="resume-selected">
                Selected: {resume.name}
              </p>
            )}

            <small>
              Maximum file size: 5 MB.
            </small>
          </div>

          {/* Error */}
          {error && (
            <div className="apply-error">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="apply-submit"
            disabled={submitting}
          >
            {uploadingResume
              ? "Uploading Resume..."
              : submitting
              ? "Submitting Application..."
              : "Submit Application"}
          </button>
        </form>
      </div>
    </main>
  );
}
