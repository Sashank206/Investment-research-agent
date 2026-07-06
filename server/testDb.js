import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function testDatabase() {
  // Trim values since some variables in .env have leading spaces
  const publicUrl = process.env.MYSQL_PUBLIC_URL?.trim();
  const host = process.env.MYSQLHOST?.trim();
  const user = process.env.MYSQLUSER?.trim();
  const password = process.env.MYSQLPASSWORD?.trim();
  const database = process.env.MYSQLDATABASE?.trim();
  const port = process.env.MYSQLPORT ? parseInt(process.env.MYSQLPORT.trim(), 10) : 3306;

  let connection;
  try {
    if (publicUrl) {
      console.log("Connecting to database using MYSQL_PUBLIC_URL...");
      connection = await mysql.createConnection(publicUrl);
    } else {
      console.log("Connecting to database with configuration:");
      console.log({
        host,
        user,
        database,
        port,
        password: password ? "***" : undefined
      });
      connection = await mysql.createConnection({
        host,
        user,
        password,
        database,
        port,
      });
    }

    console.log("✅ Database connection established successfully!");

    const [rows] = await connection.query("SELECT 1 + 1 AS solution");
    console.log("📊 Simple query test (SELECT 1 + 1):", rows[0].solution === 2 ? "Success (result: 2)" : "Failure");

    // Try showing tables
    const [tables] = await connection.query("SHOW TABLES");
    console.log(`📋 Found ${tables.length} tables in database '${database}':`);
    console.log(tables);

    await connection.end();
    console.log("🔌 Connection closed clean.");
  } catch (error) {
    console.error("❌ Database connection failed:");
    console.error(error);
  }
}

testDatabase();
