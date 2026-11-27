import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";
import { verifyToken } from "@/lib/auth";

// GET: Fetch all jobs (public access)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const location = searchParams.get("location")?.trim() || "";
    const type = searchParams.get("type")?.trim() || "";

    const result = await pool.query(
      `SELECT * FROM jobs
       WHERE ($1 = '' OR title ILIKE '%' || $1 || '%' OR company ILIKE '%' || $1 || '%'
              OR skills ILIKE '%' || $1 || '%' OR category ILIKE '%' || $1 || '%')
         AND ($2 = '' OR location ILIKE '%' || $2 || '%')
         AND ($3 = '' OR employment_type = $3)
       ORDER BY created_at DESC`,
      [q, location, type]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("GET jobs error:", error);

    return NextResponse.json(
      { message: "Failed to fetch jobs." },
      { status: 500 }
    );
  }
}

// POST: Create a job (employer only)
export async function POST(request: Request) {
  try {
    // 1. Check authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired token." },
        { status: 401 }
      );
    }

    // 2. Check employer role
    if (user.role !== "employer") {
      return NextResponse.json(
        { message: "Only employers can post jobs." },
        { status: 403 }
      );
    }

    // 3. Read request body
    const body = await request.json();

    const {
      title,
      company,
      location,
      employment_type,
      salary,
      category,
      description,
      skills,
    } = body;

    // 4. Validate required fields
    if (
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !employment_type?.trim() ||
      !salary?.trim() ||
      !description?.trim()
    ) {
      return NextResponse.json(
        { message: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!["Full Time", "Part Time", "Internship", "Contract"].includes(employment_type.trim())) {
      return NextResponse.json(
        { message: "Invalid employment type." },
        { status: 400 }
      );
    }

    // 5. Validate description
    if (description.trim().length < 20) {
      return NextResponse.json(
        { message: "Job description must contain at least 20 characters." },
        { status: 400 }
      );
    }

    // 6. Insert job and associate it with logged-in employer
    const result = await pool.query(
      `INSERT INTO jobs
      (
        title,
        company,
        location,
        employment_type,
        salary,
        category,
        description,
        skills,
        employer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        title.trim(),
        company.trim(),
        location.trim(),
        employment_type.trim(),
        salary.trim(),
        category?.trim() || "Other",
        description.trim(),
        skills?.trim() || "",
        user.id,
      ]
    );

    // 7. Success response
    return NextResponse.json(
      {
        message: "Job posted successfully!",
        job: result.rows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST job error:", error);

    return NextResponse.json(
      { message: "Failed to post job." },
      { status: 500 }
    );
  }
}