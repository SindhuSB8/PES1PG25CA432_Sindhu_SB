import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";
import { verifyToken } from "@/lib/auth";

// PATCH: Update application status (job owner only)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate user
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

    // 2. Employer role check
    if (user.role !== "employer") {
      return NextResponse.json(
        { message: "Only employers can update application status." },
        { status: 403 }
      );
    }

    // 3. Validate application ID
    const { id } = await params;
    const applicationId = Number(id);

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
      return NextResponse.json(
        { message: "Invalid application ID." },
        { status: 400 }
      );
    }

    // 4. Read request body
    const body = await request.json();
    const { status } = body;

    // 5. Validate status
    const allowedStatuses = [
      "Pending",
      "Reviewed",
      "Selected",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid application status." },
        { status: 400 }
      );
    }

    // 6. Verify that application belongs to this employer
    const ownershipCheck = await pool.query(
      `
      SELECT a.id
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      WHERE a.id = $1
        AND j.employer_id = $2
      `,
      [applicationId, user.id]
    );

    if (ownershipCheck.rows.length === 0) {
      return NextResponse.json(
        {
          message:
            "Application not found or you are not authorized to update it.",
        },
        { status: 404 }
      );
    }

    // 7. Update status
    const result = await pool.query(
      `
      UPDATE applications
      SET status = $1
      WHERE id = $2
      RETURNING id, job_id, applicant_name, email, status, applied_at
      `,
      [status, applicationId]
    );

    // 8. Return success
    return NextResponse.json({
      message: "Application status updated successfully.",
      application: result.rows[0],
    });

  } catch (error) {
    console.error("PATCH Application Error:", error);

    return NextResponse.json(
      { message: "Failed to update application status." },
      { status: 500 }
    );
  }
}