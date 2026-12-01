import { connectDB } from "@/lib/mongodb";
import Transaction from "@/models/Transaction";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import User from "@/models/User";
export async function POST(req) { 
  try {
    await connectDB();

    // 🔐 Get token from cookies
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 🔓 Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const { title, amount, type, category, date, icon } = await req.json();

    // 🧠 Extra validation (basic safety)
    if (!title || !amount || !type || !category) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // 💾 Create transaction
    const newTransaction = await Transaction.create({
      title,
      amount,
      type,
      category,
      icon,
      date,
      user: userId,
    });

    return NextResponse.json(
      { message: "Transaction added", transaction: newTransaction },
      { status: 201 }
    );

  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Failed to add transaction" },
      { status: 500 }
    );
  }
}
export async function GET(req) {
  try {
    await connectDB();

    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const transactions = await Transaction.find({ user: userId })
      .sort({ date: -1 });
    const user = await User.findById(userId);
    const imageUrl = user.profileImage || "";
    const username = user.name || "User";
    // 🔥 Calculate totals
    const totalIncome = transactions
      .filter(t => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);

    const balance = totalIncome - totalExpense;

    return NextResponse.json({
      imageUrl,
      username,
      transactions,
      totalIncome,
      totalExpense,
      balance,
    });

  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}
