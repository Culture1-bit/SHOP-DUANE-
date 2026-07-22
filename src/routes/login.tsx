import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";
import { randomBytes, scryptSync } from "node:crypto";

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  const verifyHash = scryptSync(password, salt, 64).toString("hex");
  return hash === verifyHash;
}

const login = createServerFn({ method: "POST" }).handler(async (data: unknown) => {
  const { email, password } = data as { email: string; password: string };

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const safeEmail = email.replace(/'/g, "''");
  const customers = db(`SELECT id, email, name, password_hash FROM customers WHERE email = '${safeEmail}'`);

  if (customers.length === 0) {
    return { error: "Invalid email or password" };
  }

  const customer = customers[0];
  if (!verifyPassword(password, customer.password_hash)) {
    return { error: "Invalid email or password" };
  }

  const token = randomBytes(32).toString("hex");
  db(`INSERT INTO sessions (customer_id, token) VALUES (${customer.id}, '${token}')`);

  return {
    success: true,
    customer: { id: customer.id, email: customer.email, name: customer.name },
    token,
  };
});

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const result = await login(data);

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
          <h1 className="text-3xl font-display font-bold">Welcome Back</h1>
          <p className="text-gray-500 mt-2 text-sm">Sign in to your LuxeLane account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              className="input-field"
              placeholder="Your password"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Sign In
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-luxe-dark font-medium hover:text-luxe-gold underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}