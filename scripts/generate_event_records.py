import json
import re
import pandas as pd

with open('src/data/students.json', 'r', encoding='utf-8') as f:
    students = json.load(f)

id_to_student = {s['id']: s for s in students}

def norm(text):
    return re.sub(r'[^a-zA-Z0-9]', '', str(text)).lower()

norm_name_to_students = {}
for s in students:
    norm_name_to_students.setdefault(norm(s['name']), []).append(s)

def match_id(name_str):
    q = name_str.strip()
    qn = norm(q)
    if qn in norm_name_to_students:
        return norm_name_to_students[qn][0]['id']
    tokens = [t for t in q.lower().split() if len(t) > 2]
    for s in students:
        s_tokens = s['name'].lower().split()
        if all(any(tok in st for st in s_tokens) for tok in tokens):
            return s['id']
    return None

# Load UTR participants
utr_df = pd.read_excel(r'C:\Users\Harsh\.gemini\antigravity\brain\3b7b7ef9-157d-46ea-b3f7-3eb4202a3ac0\.user_uploaded\media_1795865273903_ce4a9d78.xlsx')

badminton_utr_ids = set()
pool_utr_ids = set()
cricket_utr_ids = set()

for idx, row in utr_df.iterrows():
    name = str(row['Name']).strip()
    part = str(row.get('participation', '')).lower()
    sid = match_id(name)
    if sid:
        if 'badminton' in part:
            badminton_utr_ids.add(sid)
        if 'pool' in part:
            pool_utr_ids.add(sid)
        if 'cricket' in part or 'captain' in part:
            cricket_utr_ids.add(sid)

events_records = [
    # ─── Shuttle Showdown: 5 Divisions ──────────────────────────────────────────
    {
        "id": "shuttle-showdown-ms",
        "name": "Shuttle Showdown — Men's Singles",
        "parentEvent": "Shuttle Showdown",
        "sport": "Badminton",
        "division": "Men's Singles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "High-intensity singles tournament featuring 32 competitors in a single-elimination bracket. Sahil S fought through four rounds, overcoming Siddhu 21-17, 21-19 in a marathon championship final.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI02MBA2535"], "note": "Men's Singles Champion" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02MBA26035"], "note": "Men's Singles Runner-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI02MBD26005", "UAI04BBA2541"], "note": "Men's Singles Semifinalists" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI02MBA2535", "UAI02MBA26035", "UAI02MBD26005", "UAI04BBA2541"}))
    },
    {
        "id": "shuttle-showdown-ws",
        "name": "Shuttle Showdown — Women's Singles",
        "parentEvent": "Shuttle Showdown",
        "sport": "Badminton",
        "division": "Women's Singles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "Masterful baseline play and razor-sharp drop shots characterized the Women's Singles bracket. Janhavi Patil dominated the court, securing gold in straight sets 21-14, 21-16.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI10BSP2506"], "note": "Women's Singles Champion" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02BI12533"], "note": "Women's Singles Runner-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI10BSP2403", "UAI02MBA26036"], "note": "Women's Singles Semifinalists" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI10BSP2506", "UAI02BI12533", "UAI10BSP2403", "UAI02MBA26036"}))
    },
    {
        "id": "shuttle-showdown-md",
        "name": "Shuttle Showdown — Men's Doubles",
        "parentEvent": "Shuttle Showdown",
        "sport": "Badminton",
        "division": "Men's Doubles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "Explosive smash-and-net rallies in the 16-team Men's Doubles tournament. Akhil Barman & Bhavya Jindal combined aggressive court coverage to secure championship gold.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI05BT12405", "UAI05BT22509"], "note": "Men's Doubles Champions" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02MFC2547", "UAI04BBA2648"], "note": "Men's Doubles Runners-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI05BT12421", "UAI02MFC26008"], "note": "Men's Doubles Semifinalists" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI05BT12405", "UAI05BT22509", "UAI02MFC2547", "UAI04BBA2648", "UAI05BT12421", "UAI02MFC26008"}))
    },
    {
        "id": "shuttle-showdown-wd",
        "name": "Shuttle Showdown — Women's Doubles",
        "parentEvent": "Shuttle Showdown",
        "sport": "Badminton",
        "division": "Women's Doubles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "Synchronized teamwork and clinical tactical execution led Janhavi Patil & Gauri Paricharak to the Women's Doubles title over runners-up Hritiza Bandral & Mohi Jain.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI10BSP2506", "UAI08BTS2503"], "note": "Women's Doubles Champions" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02MBD26029", "UAI02BI12529"], "note": "Women's Doubles Runners-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI02BI12525", "UAI02BI12533"], "note": "Women's Doubles Semifinalists" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI10BSP2506", "UAI08BTS2503", "UAI02MBD26029", "UAI02BI12529", "UAI02BI12525", "UAI02BI12533"}))
    },
    {
        "id": "shuttle-showdown-xd",
        "name": "Shuttle Showdown — Mixed Doubles",
        "parentEvent": "Shuttle Showdown",
        "sport": "Badminton",
        "division": "Mixed Doubles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "Thrilling mixed doubles action marked by relentless fast-paced defense. Hritiza Bandral & Bhavya Jindal forged an unstoppable partnership to capture gold in straight games.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI02MBD26029", "UAI05BT22509"], "note": "Mixed Doubles Champions" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI04BBA2523", "UAI05BT22548"], "note": "Mixed Doubles Runners-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI02MBA26009", "UAI02MBA26046"], "note": "Mixed Doubles Semifinalists" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI02MBD26029", "UAI05BT22509", "UAI04BBA2523", "UAI05BT22548", "UAI02MBA26009", "UAI02MBA26046"}))
    },

    # ─── Carnival: 3 Sub-Events ─────────────────────────────────────────────────
    {
        "id": "carnival-badminton",
        "name": "Carnival — Badminton",
        "parentEvent": "Carnival",
        "sport": "Badminton",
        "division": "Doubles",
        "date": "February 2026",
        "venue": "UAI Main Indoor Sports Complex",
        "summary": "High-octane campus festival badminton showdown featuring competitive doubles fixtures. The dynamic duo of Bhavya Jindal & Akhil Barman clinched the crown in an edge-of-the-seat 3-set finale.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI05BT22509", "UAI05BT12405"], "note": "Carnival Badminton Champions" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02MFC2547", "UAI04BBA2648"], "note": "Carnival Badminton Runners-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI05BT12421", "UAI02MFC26008"], "note": "Carnival Badminton 3rd Place" }
        ],
        "participantStudentIds": list(badminton_utr_ids.union({"UAI05BT22509", "UAI05BT12405", "UAI02MFC2547", "UAI04BBA2648", "UAI05BT12421", "UAI02MFC26008"}))
    },
    {
        "id": "carnival-pool",
        "name": "Carnival — 8-Ball Pool",
        "parentEvent": "Carnival",
        "sport": "Pool",
        "division": "Singles",
        "date": "February 2026",
        "venue": "Student Recreational Clubhouse",
        "summary": "Precision cues, tactical banking, and nerve-testing pressure defined the 8-Ball Pool tournament. Param Shah demonstrated surgical pot accuracy through every round to capture individual gold.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI05BT22527"], "note": "8-Ball Pool Champion" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02MBA26007"], "note": "8-Ball Pool Runner-Up" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI02MBA26011", "UAI02MBD26048"], "note": "8-Ball Pool Joint Bronze Medalists" }
        ],
        "participantStudentIds": list(pool_utr_ids.union({"UAI05BT22527", "UAI02MBA26007", "UAI02MBA26011", "UAI02MBD26048"}))
    },
    {
        "id": "carnival-cricket",
        "name": "Carnival — Box Cricket",
        "parentEvent": "Carnival",
        "sport": "Box Cricket",
        "division": "Team Championship",
        "date": "February 2026",
        "venue": "Floodlit Campus Sports Turf",
        "summary": "Rapid-fire 6-a-side box cricket filled with clutch run-chases, tight death overs, and electric fielding under lights. Shivam's Strikers emerged victorious after defending 14 runs in a dramatic final over.",
        "scoringScheme": { "gold": 5, "silver": 3, "bronze": 1, "participation": 0 },
        "placements": [
            { "position": 1, "medal": "GOLD", "points": 5, "studentIds": ["UAI04BBA2428"], "note": "Winning Captain — Shivam's Strikers" },
            { "position": 2, "medal": "SILVER", "points": 3, "studentIds": ["UAI02BI12562"], "note": "Runner-Up Captain — Rishav's Royals" },
            { "position": 3, "medal": "BRONZE", "points": 1, "studentIds": ["UAI02MBD26017"], "note": "3rd Place Captain — Avesh's All-Stars" }
        ],
        "participantStudentIds": list(cricket_utr_ids.union({"UAI04BBA2428", "UAI02BI12562", "UAI02MBD26017"}))
    }
]

# Validation Step
print("=== Validating event_records.json ===")
errors = []
for ev in events_records:
    part_set = set(ev['participantStudentIds'])
    for p_id in ev['participantStudentIds']:
        if p_id not in id_to_student:
            errors.append(f"Event {ev['id']} has unknown participant ID: {p_id}")
    
    seen_students_in_event = set()
    for plc in ev['placements']:
        pts_expected = ev['scoringScheme']['gold'] if plc['position'] == 1 else ev['scoringScheme']['silver'] if plc['position'] == 2 else ev['scoringScheme']['bronze']
        if plc['points'] != pts_expected:
            errors.append(f"Event {ev['id']} placement pos {plc['position']} points {plc['points']} != expected {pts_expected}")
        for sid in plc['studentIds']:
            if sid not in id_to_student:
                errors.append(f"Event {ev['id']} placement has unknown student ID: {sid}")
            if sid not in part_set:
                errors.append(f"Event {ev['id']} placed student {sid} not in participant list!")
            if sid in seen_students_in_event:
                errors.append(f"Event {ev['id']} student {sid} placed in multiple positions in this event!")
            seen_students_in_event.add(sid)

if errors:
    print(f"FAILED with {len(errors)} errors:")
    for err in errors:
        print("  -", err)
else:
    print("ALL VALIDATION CHECKS PASSED: 0 errors!")
    with open('src/data/event_records.json', 'w', encoding='utf-8') as f:
        json.dump(events_records, f, indent=2, ensure_ascii=False)
    print("Successfully wrote src/data/event_records.json")
