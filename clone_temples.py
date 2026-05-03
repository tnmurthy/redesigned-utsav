import requests
import json

OLD_URL = "https://dbkknspgjrvvduksqtnq.supabase.co/rest/v1/temples?select=*"
OLD_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM"

NEW_URL = "https://vwoouypmttyiaaqdcpbz.supabase.co/rest/v1/temples"
NEW_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI"

def clone():
    print("Fetching temples from old project...")
    headers_old = {
        "apikey": OLD_KEY,
        "Authorization": f"Bearer {OLD_KEY}"
    }
    r = requests.get(OLD_URL, headers=headers_old)
    if r.status_code != 200:
        print(f"Failed to fetch: {r.status_code} {r.text}")
        return
    
    temples = r.json()
    print(f"Found {len(temples)} temples. Pushing to new project...")
    
    headers_new = {
        "apikey": NEW_KEY,
        "Authorization": f"Bearer {NEW_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
    }
    
    # Supabase allows bulk insert. We might need to chunk if it's too large, but 500 should be fine.
    # We should strip any 'id' or 'created_at' if we want new ones, 
    # but the schema matches exactly (both from Django migrations), 
    # so we can keep the IDs if we want to preserve links (though there are no other tables yet).
    
    # Let's keep the IDs to ensure consistency with Graphify report if possible.
    
    # We'll do it in chunks of 100 just to be safe.
    for i in range(0, len(temples), 100):
        chunk = temples[i:i+100]
        r_post = requests.post(NEW_URL, headers=headers_new, data=json.dumps(chunk))
        if r_post.status_code not in [200, 201]:
            print(f"Failed to push chunk {i//100}: {r_post.status_code} {r_post.text}")
        else:
            print(f"Pushed chunk {i//100 + 1}...")

if __name__ == "__main__":
    clone()
