import requests
import json

url = "https://dbkknspgjrvvduksqtnq.supabase.co/rest/v1/temples?select=*"
headers = {
    "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM",
    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM"
}

response = requests.get(url, headers=headers)
print(response.status_code)
print(response.text[:200])
