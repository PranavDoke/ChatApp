import Link from "next/link";

export default function NotFound() {
  return (
    <html lang="en">
      <body
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          fontFamily: "system-ui, sans-serif",
          gap: "1rem",
        }}
      >
        <h1 style={{ fontSize: "3rem", fontWeight: "bold", margin: 0 }}>404</h1>
        <p style={{ color: "#6b7280" }}>Page not found</p>
        <Link
          href="/"
          style={{ color: "#6366f1", textDecoration: "underline" }}
        >
          Go home
        </Link>
      </body>
    </html>
  );
}
