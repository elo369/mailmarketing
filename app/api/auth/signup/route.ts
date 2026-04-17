import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
        console.log("🔥 STEP 1: API HIT");

    const { name, email, password } = await req.json();
        console.log("🔥 STEP 2: BODY PARSED");

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 },
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    console.log("🔥 STEP 2/3: connectDB Before")
    // initialize connection
    await connectDB();
        console.log("🔥 STEP 3: DB CONNECTED");


    const existing = await User.findOne({ email: email.toLowerCase() });
        console.log("🔥 STEP 4: CHECK EXISTING");

    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 },
      );
    }

    // const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: password,
      settings: {}
    });
    console.log("🔥 STEP 5: USER CREATED");
    return NextResponse.json(
      { id: user._id, name: user.name, email: user.email },
      { status: 201 },
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 },
    );
  }
}
