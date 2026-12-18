import { z } from "zod";
import { DISTRICTS } from "@/constants/districts";

/** Client mirror of the server rules (the server enforces them again; see krishihaat_server auth.validation.ts). */
export const PASSWORD_RULES = [
  { id: "length", label: "6 or more characters", test: (v: string) => v.length >= 6 },
  { id: "upper", label: "A capital letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "lower", label: "A small letter", test: (v: string) => /[a-z]/.test(v) },
] as const;

export const passwordSchema = z
  .string()
  .min(6, "Use at least 6 characters.")
  .regex(/[A-Z]/, "Add one capital letter.")
  .regex(/[a-z]/, "Add one small letter.");

export const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    accountType: z.enum(["user", "operator"]),
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, ""))
      .pipe(z.string().regex(BD_PHONE_REGEX, "Enter a Bangladeshi mobile number, e.g. 01712345678.")),
    email: z.email("Enter a valid email address."),
    district: z.enum(DISTRICTS as [string, ...string[]], { error: "Choose your district." }),
    farmName: z.string().trim().max(120).optional(),
    password: passwordSchema,
  })
  .superRefine((v, ctx) => {
    if (v.accountType === "operator" && (!v.farmName || v.farmName.length < 2)) {
      ctx.addIssue({ code: "custom", path: ["farmName"], message: "Enter your farm or group name." });
    }
  });
export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterValues = z.output<typeof registerSchema>;
