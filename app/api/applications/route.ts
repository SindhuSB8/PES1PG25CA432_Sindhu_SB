import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isValidResumeRef } from "@/lib/storage";

// GET: applications for jobs owned by the logged-in employer only
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Please login first." }, { status: 401 });
    }
    if (user.role !== "employer") {
      return NextResponse.json(
        { message: "Only employers can view applications." },
        { status: 403 }
      );
    }

    const result = await pool.query(
      `SELECT a.id AS application_id, a.job_id, a.applicant_name, a.email, a.phone,
              a.cover_letter, a.resume_filename, a.resume_original_name,
              a.resume_mime_type, a.resume_size, a.status, a.applied_at,
              j.title AS job_title, j.company, j.location
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE j.employer_id = $1
       ORDER BY a.applied_at DESC`,
      [user.id]
    );
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("GET Applications Error:", error);
    return NextResponse.json({ message: "Failed to fetch applications." }, { status: 500 });
  }
}

// POST: authenticated job seeker applies once per job, with a resume
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Please login to apply." }, { status: 401 });
    }
    if (user.role !== "job_seeker") {
      return NextResponse.json(
        { message: "Only job seekers can apply for jobs." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      job_id, applicant_name, email, phone, cover_letter,
      resume_filename, resume_path, resume_original_name,
      resume_mime_type, resume_size,
    } = body;

    const jobId = Number(job_id);
    if (
      !Number.isInteger(jobId) || jobId <= 0 ||
      typeof applicant_name !== "string" || !applicant_name.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof phone !== "string" || !phone.trim()
    ) {
      return NextResponse.json({ message: "Please fill in all required fields." }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      return NextResponse.json({ message: "Please enter a valid phone number." }, { status: 400 });
    }
    if (typeof cover_letter === "string" && cover_letter.length > 5000) {
      return NextResponse.json({ message: "Cover letter is too long." }, { status: 400 });
    }

    // Resume is mandatory and must be a reference produced by /api/resumes
    if (!isValidResumeRef(resume_path)) {
      return NextResponse.json({ message: "A valid resume upload is required." }, { status: 400 });
    }
    if (Number(resume_size) > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "Resume must not exceed 5 MB." }, { status: 400 });
    }

    const jobCheck = await pool.query("SELECT id FROM jobs WHERE id = $1", [jobId]);
    if (jobCheck.rows.length === 0) {
      return NextResponse.json({ message: "Job not found." }, { status: 404 });
    }

    // Duplicate policy: one application per applicant per job (also enforced by UNIQUE)
    const duplicate = await pool.query(
      "SELECT id FROM applications WHERE job_id = $1 AND applicant_id = $2",
      [jobId, user.id]
    );
    if (duplicate.rows.length > 0) {
      return NextResponse.json(
        { message: "You have already applied for this job." },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO applications
        (job_id, applicant_id, applicant_name, email, phone, cover_letter,
         resume_filename, resume_path, resume_original_name, resume_mime_type, resume_size)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, job_id, status, applied_at`,
      [
        jobId, user.id, applicant_name.trim(), email.trim().toLowerCase(), phone.trim(),
        cover_letter || "", resume_filename || null, resume_path,
        resume_original_name || null, resume_mime_type || null, Number(resume_size) || null,
      ]
    );

    return NextResponse.json(
      { message: "Application submitted successfully!", application: result.rows[0] },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Application error:", error);
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({ message: "You have already applied for this job." }, { status: 409 });
    }
    return NextResponse.json({ message: "Failed to submit application." }, { status: 500 });
  }
}
