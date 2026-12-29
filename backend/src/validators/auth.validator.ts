import { email, z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least two characters")
    .max(50, "Name is too long"),

  email: z.string().trim().email("Please enter valid email"),

  password: z
    .string()
    .min(8, "Password must contain atleast 8 characters")
    .max(128, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email"),

  password: z.string().min(1, "Password is Required"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
