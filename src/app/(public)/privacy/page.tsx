export default function PrivacyPolicyPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "4rem 2rem", minHeight: "60vh" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: 900, marginBottom: "2rem" }}>Privacy Policy</h1>
      <div style={{ color: "var(--color-text)", lineHeight: 1.6 }}>
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>1. Data Collection</h2>
        <p>We collect only the essential information needed to keep your pets safe and manage your QR tags efficiently.</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>2. Data Usage</h2>
        <p>Your contact information is only shared when a finder scans your pet&apos;s lost tag.</p>
        <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>3. Data Protection</h2>
        <p>We use industry standard security to keep your information safe.</p>
      </div>
    </div>
  );
}
