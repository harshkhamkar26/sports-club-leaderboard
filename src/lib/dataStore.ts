import fs from 'fs';
import path from 'path';
import {
  SportCatalogItem,
  StudentMaster,
  SubEventRecord,
  getRawSports,
  getRawStudents,
  getRawSubEvents,
  invalidateComputeCache,
} from './tournamentEngine';
import { SCHOOL_CATALOG, resolveSchoolMeta } from './schoolsCatalog';

export { SCHOOL_CATALOG, resolveSchoolMeta };

const SPORTS_PATH = path.resolve(process.cwd(), 'src/data/sports_catalog.json');
const EVENTS_PATH = path.resolve(process.cwd(), 'src/data/event_records.json');
const STUDENTS_PATH = path.resolve(process.cwd(), 'src/data/students.json');

export function readStudentsLive(): StudentMaster[] {
  try {
    if (fs.existsSync(STUDENTS_PATH)) {
      return JSON.parse(fs.readFileSync(STUDENTS_PATH, 'utf-8')) as StudentMaster[];
    }
  } catch {
    // fallback to bundled JSON
  }
  return getRawStudents();
}

export function writeStudentsLive(students: StudentMaster[]): boolean {
  try {
    fs.writeFileSync(STUDENTS_PATH, JSON.stringify(students, null, 2), 'utf-8');
    invalidateComputeCache();
    return true;
  } catch (err) {
    console.warn('Unable to persist students.json on read-only filesystem:', err);
    return false;
  }
}

export function readSportsCatalogLive(): SportCatalogItem[] {
  try {
    if (fs.existsSync(SPORTS_PATH)) {
      const list = JSON.parse(fs.readFileSync(SPORTS_PATH, 'utf-8')) as SportCatalogItem[];
      return [...list].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
    }
  } catch {
    // fallback to bundled JSON
  }
  return getRawSports();
}

export function writeSportsCatalogLive(sports: SportCatalogItem[]): void {
  try {
    fs.writeFileSync(SPORTS_PATH, JSON.stringify(sports, null, 2), 'utf-8');
    invalidateComputeCache();
  } catch (err) {
    console.warn('Unable to write sports_catalog.json on read-only filesystem:', err);
  }
}

export function readEventRecordsLive(): SubEventRecord[] {
  try {
    if (fs.existsSync(EVENTS_PATH)) {
      return JSON.parse(fs.readFileSync(EVENTS_PATH, 'utf-8')) as SubEventRecord[];
    }
  } catch {
    // fallback
  }
  return getRawSubEvents();
}

export function writeEventRecordsLive(events: SubEventRecord[]): void {
  try {
    fs.writeFileSync(EVENTS_PATH, JSON.stringify(events, null, 2), 'utf-8');
    invalidateComputeCache();
  } catch (err) {
    console.warn('Unable to write event_records.json on read-only filesystem:', err);
  }
}
