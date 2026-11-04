export default function ContactPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "4rem 2rem", minHeight: "60vh" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: 900, marginBottom: "2rem" }}>Contact Us</h1>
      <div style={{ color: "var(--color-text)", lineHeight: 1.6 }}>
        <p style={{ marginBottom: "2rem" }}>Have a question or need help? We&apos;re here for you.</p>
        <div style={{ backgroundColor: "var(--color-surface)", padding: "2rem", borderRadius: "0.5rem", border: "1px solid var(--color-border)" }}>
          <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>Email Support</h2>
          <p style={{ marginBottom: "0.5rem" }}>General Inquiries: hello@fetchr.example.com</p>
          <p>Technical Support: support@fetchr.example.com</p>
        </div>
      </div>
    </div>
  );
}
