// Migration utility to hash existing plain-text passwords
// Run this once to convert old user data to hashed passwords

const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'steakz_salt_2025');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const migrateExistingPasswords = async () => {
  try {
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    
    if (users.length === 0) {
      console.log('No users to migrate');
      return;
    }
    
    let migrated = 0;
    
    for (let user of users) {
      // Check if password is already hashed (hashed passwords are 64 chars long)
      if (user.password && user.password.length !== 64) {
        const hashedPassword = await hashPassword(user.password);
        user.password = hashedPassword;
        migrated++;
      }
    }
    
    if (migrated > 0) {
      localStorage.setItem('mockUsers', JSON.stringify(users));
      console.log(`✅ Successfully migrated ${migrated} user password(s) to hashed format`);
    } else {
      console.log('ℹ️ All passwords are already hashed');
    }
    
    return { success: true, migrated };
  } catch (error) {
    console.error('❌ Password migration failed:', error);
    return { success: false, error: error.message };
  }
};

// Auto-run migration on module load
if (typeof window !== 'undefined') {
  migrateExistingPasswords();
}
