-- ============================================================================
-- seed.sql — Initial admin user seed
-- ============================================================================
-- IMPORTANT: Before deploying, generate a real bcrypt hash for your password:
--
--   node -e "const b=require('bcryptjs'); b.hash('your_password', 12).then(console.log)"
--
-- Then replace the PLACEHOLDER_HASH below with the generated hash.
-- The placeholder below is NOT a valid bcrypt hash and will not allow login.
-- ============================================================================

INSERT INTO admin_users (email, password_hash)
VALUES (
  'admin@anirudhkurgund.dpdns.org',
  '$2b$12$PLACEHOLDER_HASH_REPLACE_BEFORE_DEPLOYING'
)
ON CONFLICT (email) DO NOTHING;
