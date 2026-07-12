import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const publicUrl = process.env.MYSQL_PUBLIC_URL?.trim();
const host = process.env.MYSQLHOST?.trim();
const user = process.env.MYSQLUSER?.trim();
const password = process.env.MYSQLPASSWORD?.trim();
const database = process.env.MYSQLDATABASE?.trim();
const port = process.env.MYSQLPORT
  ? parseInt(process.env.MYSQLPORT.trim(), 10)
  : 3306;

let pool;

try {
  if (publicUrl) {
    console.log("[DB Config] Initializing connection pool via MYSQL_PUBLIC_URL...");
    const urlObj = new URL(publicUrl);
    urlObj.searchParams.set("timezone", "Z");
    pool = mysql.createPool(urlObj.toString());
  } else if (host) {
    console.log("[DB Config] Initializing connection pool via HOST properties...");
    pool = mysql.createPool({
      host,
      user,
      password,
      database,
      port,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: "Z"
    });
  }

  
  if (pool) {
    pool.getConnection()
      .then(connection => {
        console.log("✅ Railway MySQL Connected Successfully");
        connection.release();
      })
      .catch(err => {
        console.error("❌ Database Connection Failed");
        console.error(err.message);
      });
  }

} catch (error) {
  console.error(error);
}

export default pool;