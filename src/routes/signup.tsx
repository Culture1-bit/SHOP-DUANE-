import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const register = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { name, email, password } = data as { name: string; email: string; password: string };

  if (!name || !email || !password) {
    return { error: "All fields are required" };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  // Check if email already exists
  const existing = db(`SELECT id FROM customers WHERE email = '${email.replace(/'/g, "''")}'`);
  if (existing.length > 0) {
    return { error: "An account with this email already exists" };
  }

  const passwordHash = hashPassword(password);
  const safeEmail = email.replace(/'/g, "''");
  const safeName = name.replace(/'/g, "''");

  db(`INSERT INTO customers (email, name, password_hash, preferences) VALUES ('${safeEmail}', '${safeName}', '${passwordHash}', '{}')`);

  // Get the new customer
  const customer = db(`SELECT id, email, name FROM customers WHERE email = '${safeEmail}'`);
  const token = randomBytes(32).toString("hex");
  db(`INSERT INTO sessions (customer_id, token) VALUES (${customer[0].id}, '${token}')`);

  return { success: true, customer: customer[0], token };
});

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const result = await register(data);

    if ((result as any).error) {
      alert((result as any).error);
      return;
    }

    const { customer, token } = result as any;
    localStorage.setItem("luxelane_token", token);
    localStorage.setItem("luxelane_customer", JSON.stringify(customer));
    navigate({ to: "/profile" });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold">Create Account</h1>
          <p className="text-gray-500 mt-2 text-sm">Join LuxeLane for a personalized shopping experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              required
              className="input-field"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              required
              className="input-field"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              className="input-field"
              placeholder="At least 6 characters"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Create Account
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-luxe-dark font-medium hover:text-luxe-gold underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}