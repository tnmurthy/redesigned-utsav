const { spawn } = require('child_process');
const url = spawn('npx.cmd', ['vercel', 'env', 'add', 'NEXT_PUBLIC_SUPABASE_URL', 'production']);
url.stdin.write('https://vwoouypmttyiaaqdcpbz.supabase.co');
url.stdin.end();
url.stdout.pipe(process.stdout);
url.stderr.pipe(process.stderr);

const anon = spawn('npx.cmd', ['vercel', 'env', 'add', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'production']);
anon.stdin.write('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI');
anon.stdin.end();
anon.stdout.pipe(process.stdout);
anon.stderr.pipe(process.stderr);

const pub = spawn('npx.cmd', ['vercel', 'env', 'add', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'production']);
pub.stdin.write('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI');
pub.stdin.end();
pub.stdout.pipe(process.stdout);
pub.stderr.pipe(process.stderr);
