const { execSync } = require('child_process');

const url = 'https://vwoouypmttyiaaqdcpbz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI';

console.log('Adding URL...');
execSync(`echo ${url} | npx vercel env add NEXT_PUBLIC_SUPABASE_URL production`, { stdio: 'inherit' });

console.log('Adding ANON KEY...');
execSync(`echo ${key} | npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production`, { stdio: 'inherit' });

console.log('Adding PUBLISHABLE KEY...');
execSync(`echo ${key} | npx vercel env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY production`, { stdio: 'inherit' });

console.log('Done!');
