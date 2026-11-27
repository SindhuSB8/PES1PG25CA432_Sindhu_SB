import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

import path from "path";
import { saveResume } from "@/lib/storage";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function validateFileSignature(
  buffer: Buffer,
  extension: string
) {
  // PDF signature
  if (extension === ".pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  // DOC legacy Microsoft Word signature
  if (extension === ".doc") {
    return (
      buffer.subarray(0, 8).toString("hex") ===
      "d0cf11e0a1b11ae1"
    );
  }

  // DOCX is a ZIP archive
  if (extension === ".docx") {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }

  return false;
}

export async function POST(request: Request) {
  try {
    // 1. Authentication
    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login before uploading a resume." },
        { status: 401 }
      );
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired session." },
        { status: 401 }
      );
    }

    // Only job seekers can upload resumes
    if (user.role !== "job_seeker") {
      return NextResponse.json(
        { message: "Only job seekers can upload resumes." },
        { status: 403 }
      );
    }

    // 2. Read uploaded form data
    const formData = await request.formData();

    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Please select a resume file." },
        { status: 400 }
      );
    }

    // 3. Check file size
    if (file.size === 0) {
      return NextResponse.json(
        { message: "The uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Resume size must not exceed 5 MB." },
        { status: 400 }
      );
    }

    // 4. Validate extension
    const originalName = file.name;

    const extension = path.extname(originalName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return NextResponse.json(
        {
          message: "Only PDF, DOC and DOCX files are allowed.",
        },
        { status: 400 }
      );
    }

    // 5. Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { message: "Invalid file type." },
        { status: 400 }
      );
    }

    // 6. Read file
    const bytes = await file.arrayBuffer();

    const buffer = Buffer.from(bytes);

    // 7. Validate actual file signature
    if (!validateFileSignature(buffer, extension)) {
      return NextResponse.json(
        {
          message:
            "File content does not match the selected file type.",
        },
        { status: 400 }
      );
    }

    // 8. Store in managed object storage (Vercel Blob) / local disk in dev
    const saved = await saveResume(buffer, extension, file.type);

    // 11. Return information
    return NextResponse.json(
      {
        message: "Resume uploaded successfully.",
        resume: {
          filename: saved.filename,
          originalName: originalName,
          path: saved.ref,
          mimeType: file.type,
          size: file.size,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Resume upload error:", error);

    return NextResponse.json(
      { message: "Resume upload failed." },
      { status: 500 }
    );
  }
}