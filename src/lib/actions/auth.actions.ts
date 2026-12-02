"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";
import { actionFailure, type ActionResult } from "./action-result";
import { ValidationError } from "@/lib/errors";

export async function registerUserAction(
  input: RegisterInput
): Promise<ActionResult> {
  try {
    const parsed = registerSchema.parse(input);
    const email = parsed.email.toLowerCase();

    await connectToDatabase();

    const existing = await User.findOne({ email }).select("_id").lean();
    if (existing) {
      throw new ValidationError("An account with this email already exists.", {
        email: ["An account with this email already exists."],
      });
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);

    // Role is always locked to USER; admin promotion is impossible via UI
    await User.create({
      name: parsed.name,
      email,
      password: passwordHash,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch (error) {
    return actionFailure(error);
  }
}
