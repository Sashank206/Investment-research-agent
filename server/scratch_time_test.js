import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function testTime() {
  const publicUrl = process.env.MYSQL_PUBLIC_URL?.trim();
  const connection = await mysql.createConnection(publicUrl);
  
  const [rows] = await connection.query("SELECT NOW() as db_now, UTC_TIMESTAMP() as db_utc, @@session.time_zone as session_tz, @@global.time_zone as global_tz");
  console.log("Database Time Info:");
  console.log(rows[0]);
  
  const [reportRows] = await connection.query("SELECT created_at FROM reports LIMIT 1");
  if (reportRows.length > 0) {
    console.log("Sample reports.created_at raw value:", reportRows[0].created_at);
    console.log("Type of created_at:", typeof reportRows[0].created_at);
  } else {
    console.log("No reports found to check.");
  }
  
  await connection.end();
}

testTime().catch(console.error);
