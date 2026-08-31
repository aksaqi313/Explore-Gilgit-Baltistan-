import 'dotenv/config'; // Load environment variables first
import bcrypt from 'bcrypt';
import pg from 'pg';
const { Pool } = pg;

// Database connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Admin user details
const ADMIN_CREDENTIALS = {
  username: 'admin',
  email: 'admin@example.com',
  password: '112233', // Default password to be hashed
  name: 'Administrator',
  userType: 'admin'
};

async function createAdminUser() {
  const client = await pool.connect();
  
  try {
    console.log('Starting admin user setup...');
    
    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(ADMIN_CREDENTIALS.password, saltRounds);
    
    // Check if admin exists
    const { rows } = await client.query(
      'SELECT id FROM users WHERE username = $1', 
      [ADMIN_CREDENTIALS.username]
    );

    if (rows.length > 0) {
      // Update existing admin
      await client.query(
        `UPDATE users SET 
         password = $1, 
         email = $2,
         name = $3,
         user_type = $4,
         is_approved = true,
         is_active = true,
         updated_at = NOW()
         WHERE username = $5`,
        [
          hashedPassword,
          ADMIN_CREDENTIALS.email,
          ADMIN_CREDENTIALS.name,
          ADMIN_CREDENTIALS.userType,
          ADMIN_CREDENTIALS.username
        ]
      );
      console.log('✅ Admin user updated successfully');
    } else {
      // Create new admin
      await client.query(
        `INSERT INTO users (
          username, email, password, name, 
          user_type, is_approved, is_active, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          ADMIN_CREDENTIALS.username,
          ADMIN_CREDENTIALS.email,
          hashedPassword,
          ADMIN_CREDENTIALS.name,
          ADMIN_CREDENTIALS.userType,
          true, // is_approved
          true, // is_active
        ]
      );
      console.log('✅ Admin user created successfully');
    }
  } catch (error) {
    console.error('❌ Error during admin setup:', error.message);
    throw error; // Re-throw to handle in calling function
  } finally {
    client.release();
    await pool.end();
  }
}

// Execute and handle errors
createAdminUser()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));