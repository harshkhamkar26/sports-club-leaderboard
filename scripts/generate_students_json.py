import csv
import json
import re

def clean_str(val):
    if val is None:
        return ""
    return str(val).strip()

def main():
    students = []
    reg_id_counts = {}
    name_counts = {}

    with open('src/data/master_students.csv', mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        # strip column headers
        reader.fieldnames = [c.strip() for c in reader.fieldnames]
        
        for row in reader:
            sr_no = int(row['Sr. No'])
            name = clean_str(row['Name'])
            reg_id = clean_str(row.get('Registration Id', ''))
            gender_raw = clean_str(row.get('Gender', '')).upper()
            school_name = clean_str(row.get('School Name', ''))
            department = clean_str(row.get('Department', ''))
            program = clean_str(row.get('Program', ''))
            year = clean_str(row.get('Year', ''))

            # Standardize gender
            if gender_raw in ['MALE', 'M']:
                gender = 'MALE'
            elif gender_raw in ['FEMALE', 'F']:
                gender = 'FEMALE'
            else:
                gender = 'OTHER'

            # Unique ID generation
            if reg_id:
                canonical_id = reg_id
                has_official_id = True
            else:
                canonical_id = f"UAI-SR-{sr_no:04d}"
                has_official_id = False

            # School Code mapping
            if "AI" in school_name:
                school_code = "SOAIF"
                school_short = "School of AI"
                school_color = "#8B5CF6"
            elif "Management PG" in school_name:
                school_code = "SOM-PG"
                school_short = "Management (PG)"
                school_color = "#F59E0B"
            elif "Management UG" in school_name or "Management" in school_name and program == "UG":
                school_code = "SOM-UG"
                school_short = "Management (UG)"
                school_color = "#EAB308"
            elif "Music" in school_name or "Cinematics" in school_name:
                school_code = "SOMSC"
                school_short = "Music & Sound"
                school_color = "#06B6D4"
            elif "Liberal" in school_name or "Psychology" in school_name or "Social" in school_name:
                school_code = "SOLA"
                school_short = "Liberal Arts"
                school_color = "#F97316"
            elif "Design" in school_name:
                school_code = "SOD"
                school_short = "School of Design"
                school_color = "#EC4899"
            else:
                school_code = "UAI"
                school_short = school_name
                school_color = "#3B82F6"

            student = {
                "id": canonical_id,
                "srNo": sr_no,
                "name": name,
                "registrationId": reg_id if has_official_id else None,
                "rollNumber": canonical_id,
                "gender": gender,
                "school": {
                    "name": school_name,
                    "code": school_code,
                    "short": school_short,
                    "color": school_color
                },
                "department": department,
                "program": program,
                "year": year,
                "className": f"{year} • {department}" if department else year,
                "house": "Phoenix House",
                "photoUrl": None
            }
            students.append(student)

    print(f"Total students parsed: {len(students)}")
    with open('src/data/students.json', 'w', encoding='utf-8') as f:
        json.dump(students, f, indent=2, ensure_ascii=False)
    print("Successfully wrote src/data/students.json")

if __name__ == '__main__':
    main()
