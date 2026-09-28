const { Pool } = require("pg");
const connectionString = process.env.DATABASE_URL || "postgresql://postgres.mcslhnfuhsmelorwiyfj:S2ifnyWnBlos6pPv@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true";
const pool = new Pool({ connectionString });
pool.query("SELECT NOW()").then(res => {
  console.log("Success:", res.rows[0]);
  process.exit(0);
}).catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
