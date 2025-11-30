// WARNING: While this separates the code, the values are STILL visible
// in the deployed JavaScript bundle. For true security, use environment variables
// or server-side key management.

// 1. The Strong Encryption Secret Key (Generated as discussed)
export const ENCRYPTION_SECRET_KEY = "5^Tq@p!wJv#9$rYn2&bE7uZaXc0HsGkL3mF8jD";

// 2. The Admin Username and Hashed Password (for local login check)
// NOTE: Ideally, the password would be hashed using a strong algorithm (e.g., bcrypt)
// and stored here, and the login component would hash the user input for comparison.
export const ADMIN_USERNAME = "admin";
export const ADMIN_PASSWORD = "password123"; // Use a strong password here
