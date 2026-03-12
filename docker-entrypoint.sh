#!/bin/sh
set -e

# Default to empty if not provided
: "${SUPABASE_URL:=}"
: "${SUPABASE_ANON_KEY:=}"

# Write runtime env into a JS file that the frontend can read.
# The frontend should load /env.js early and set window.__ENV__ accordingly.
cat > /usr/share/nginx/html/env.js <<EOF
window.__ENV__ = {
  SUPABASE_URL: "${SUPABASE_URL}",
  SUPABASE_ANON_KEY: "${SUPABASE_ANON_KEY}"
};
EOF

# Execute the container CMD (nginx)
exec "$@"
