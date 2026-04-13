import sys, json
from graphify.extract import collect_files, extract
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html
from pathlib import Path

# 1. AST Extraction
code_files = []
detect = json.loads(Path('.graphify_detect_tmp.json').read_text())
for f in detect.get('files', {}).get('code', []):
    code_files.extend(collect_files(Path(f)) if Path(f).is_dir() else [Path(f)])

result = extract(code_files)
Path('.graphify_extract.json').write_text(json.dumps(result, indent=2))

# 2. Build Graph and Output
extraction = json.loads(Path('.graphify_extract.json').read_text())

G = build_from_json(extraction)
communities = cluster(G)
cohesion = score_all(G, communities)
tokens = {'input': 0, 'output': 0}
gods = god_nodes(G)
surprises = surprising_connections(G, communities)
labels = {cid: 'Community ' + str(cid) for cid in communities}

# Custom manual overrides based on our findings
custom_labels = {
    0: "HTTP Auth Handlers",
    1: "Admins & Base Models",
    4: "Bookings & Event Slots",
    6: "User Checkins & Profiles",
    8: "AI Agents",
    9: "Donations & Payments",
    11: "Notifications",
    23: "Audio/Video Transcription",
    100: "Live Supabase Data",
}
labels.update(custom_labels)

# INJECT SUPABASE Live Data as Nodes
try:
    import requests
    url = "https://dbkknspgjrvvduksqtnq.supabase.co/rest/v1/temples?select=*"
    headers = {
        "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM",
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM"
    }
    resp = requests.get(url, headers=headers)
    if resp.status_code == 200:
        temples = resp.json()
        live_community = []
        for t in temples:
            node_id = "LIVE_" + str(t.get("id"))
            G.add_node(node_id, label="db: " + str(t.get("name")), source_file="supabase")
            G.add_edge(node_id, "Temple", relation="instance_of", confidence="EXTRACTED")
            live_community.append(node_id)
        if live_community:
            communities[100] = live_community
            print(f"Injected {len(live_community)} live temples into graph!")
except Exception as e:
    print("Supabase fetch error:", e)

questions = suggest_questions(G, communities, labels)

Path('graphify-out').mkdir(exist_ok=True)
report = generate(G, communities, cohesion, labels, gods, surprises, detect, tokens, '.', suggested_questions=questions)
Path('graphify-out/GRAPH_REPORT.md').write_text(report, encoding='utf-8')
to_json(G, communities, 'graphify-out/graph.json')
to_html(G, communities, 'graphify-out/graph.html', community_labels=labels)
print("Finished!")
