import Link from "next/link";

export default function JobNotFound() {
  return (
    <div className="details-container">
      <h2>Job Not Found</h2>
      <p>The job may have been removed or does not exist.</p>
      <Link href="/jobs" className="apply-button">Browse Jobs</Link>
    </div>
  );
}
