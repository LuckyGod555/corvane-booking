export type DemoRole = "customer" | "admin";

export type DemoAccount = {
  role: DemoRole;
  email: string;
  password: string;
  fullName: string;
};

export const demoAccounts: Record<DemoRole, DemoAccount> = {
  customer: {
    role: "customer",
    email: "demo.customer@corvane-demo.com",
    password: "corvane-demo-customer",
    fullName: "Alex Carter"
  },
  admin: {
    role: "admin",
    email: "demo.admin@corvane-demo.com",
    password: "corvane-demo-admin",
    fullName: "Maya Brooks"
  }
};
