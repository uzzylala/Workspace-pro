import { query } from "@/lib/db";

export async function GET() {
  try {
    const result = await query("SELECT NOW() AS current_time");

    return Response.json({
      success: true,
      message: "Database connected successfully!",
      time: result.rows[0].current_time,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return Response.json(
      {
        success: false,
        message: "Database connection failed.",
      },
      { status: 500 }
    );
  }
}