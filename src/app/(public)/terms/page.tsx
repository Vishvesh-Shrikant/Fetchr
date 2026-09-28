export default function TermsOfServicePage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "4rem 2rem", minHeight: "60vh" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: 900, marginBottom: "2rem" }}>Terms of Service</h1>
      <div style={{ color: "var(--color-text)", lineHeight: 1.6 }}>
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>1. Acceptance of Terms</h2>
        <p>By using Fetchr, you agree to these terms of service.</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>2. Use of Service</h2>
        <p>You agree to use Fetchr QR tags only for their intended purpose of pet identification.</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>3. Liability</h2>
        <p>Fetchr is not responsible for lost pets. We provide tools to help recover them, but cannot guarantee recovery.</p>
      </div>
    </div>
  );
}
