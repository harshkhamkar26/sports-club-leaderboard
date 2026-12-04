import fs from 'fs';
import path from 'path';
import {
  SportCatalogItem,
  SubEventRecord,
  getRawSports,
  getRawSubEvents,
  invalidateComputeCache,
} from './tournamentEngine';

const SPORTS_PATH = path.resolve(process.cwd(), 'src/data/sports_catalog.json');
const EVENTS_PATH = path.resolve(process.cwd(), 'src/data/event_records.json');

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
