import axios from 'axios';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import {
  completeOccurrence,
  type CompleteOccurrenceInput,
  type OccurrenceCompletionDto,
  type TodayDto,
  type TodayItemDto,
} from '../api/TodayAPI';
import type { HabitVersionDto } from '../api/HabitAPI';

const DATABASE_NAME = 'orbit-working-copy.db';
const DATABASE_VERSION = 1;

type OutboxStatus = 'pending' | 'failed';

interface OutboxRow {
  owner_id: string;
  client_mutation_id: string;
  occurrence_id: string;
  habit_version_id: string;
  version_mode: number;
  version_title: string;
  target_minutes: number;
  completed_at: string;
  completed_local_date: string;
  time_zone_id: string;
  status: OutboxStatus;
  attempt_count: number;
}

interface CachedTodayRow {
  payload_json: string;
}

export interface CompletionCommand {
  ownerId: string;
  occurrence: TodayItemDto;
  version: HabitVersionDto;
  clientMutationId: string;
  completedAt: string;
  completedLocalDate: string;
  timeZoneId: string;
}

export interface FlushResult {
  accepted: OccurrenceCompletionDto[];
  pendingCount: number;
  failedCount: number;
}

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(DATABASE_NAME).then(async database => {
      await database.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      const version = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      if ((version?.user_version ?? 0) < DATABASE_VERSION) {
        await database.withExclusiveTransactionAsync(async transaction => {
          await transaction.execAsync(`
            CREATE TABLE IF NOT EXISTS today_cache (
              owner_id TEXT NOT NULL,
              local_date TEXT NOT NULL,
              time_zone_id TEXT NOT NULL,
              payload_json TEXT NOT NULL,
              cached_at_utc TEXT NOT NULL,
              PRIMARY KEY (owner_id, local_date)
            );

            CREATE TABLE IF NOT EXISTS completion_outbox (
              owner_id TEXT NOT NULL,
              client_mutation_id TEXT NOT NULL PRIMARY KEY,
              occurrence_id TEXT NOT NULL,
              habit_version_id TEXT NOT NULL,
              version_mode INTEGER NOT NULL,
              version_title TEXT NOT NULL,
              target_minutes INTEGER NOT NULL,
              completed_at TEXT NOT NULL,
              completed_local_date TEXT NOT NULL,
              time_zone_id TEXT NOT NULL,
              status TEXT NOT NULL DEFAULT 'pending',
              attempt_count INTEGER NOT NULL DEFAULT 0,
              last_error TEXT NULL,
              created_at_utc TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS ix_completion_outbox_owner_status
              ON completion_outbox (owner_id, status, created_at_utc);

            PRAGMA user_version = ${DATABASE_VERSION};
          `);
        });
      }
      return database;
    }).catch(error => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function cacheToday(ownerId: string, today: TodayDto): Promise<TodayDto> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO today_cache (owner_id, local_date, time_zone_id, payload_json, cached_at_utc)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(owner_id, local_date) DO UPDATE SET
       time_zone_id = excluded.time_zone_id,
       payload_json = excluded.payload_json,
       cached_at_utc = excluded.cached_at_utc`,
    ownerId,
    today.localDate,
    today.timeZoneId,
    JSON.stringify(today),
    new Date().toISOString(),
  );
  await database.runAsync(
    `DELETE FROM today_cache
     WHERE owner_id = ?
       AND local_date NOT IN (
         SELECT local_date FROM today_cache
         WHERE owner_id = ?
         ORDER BY local_date DESC
         LIMIT 14
       )`,
    ownerId,
    ownerId,
  );

  return overlayOutbox(ownerId, today);
}

export async function getCachedToday(
  ownerId: string,
  localDate: string,
): Promise<TodayDto | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<CachedTodayRow>(
    'SELECT payload_json FROM today_cache WHERE owner_id = ? AND local_date = ?',
    ownerId,
    localDate,
  );
  if (!row) return null;

  try {
    return overlayOutbox(ownerId, JSON.parse(row.payload_json) as TodayDto);
  } catch {
    await database.runAsync(
      'DELETE FROM today_cache WHERE owner_id = ? AND local_date = ?',
      ownerId,
      localDate,
    );
    return null;
  }
}

export async function enqueueCompletion(command: CompletionCommand): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO completion_outbox (
       owner_id, client_mutation_id, occurrence_id, habit_version_id,
       version_mode, version_title, target_minutes, completed_at,
       completed_local_date, time_zone_id, status, created_at_utc
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
     ON CONFLICT(client_mutation_id) DO NOTHING`,
    command.ownerId,
    command.clientMutationId,
    command.occurrence.id,
    command.version.id,
    command.version.mode,
    command.version.title,
    command.version.targetMinutes,
    command.completedAt,
    command.completedLocalDate,
    command.timeZoneId,
    new Date().toISOString(),
  );
}

export async function retryFailedCompletions(ownerId: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE completion_outbox
     SET status = 'pending', last_error = NULL
     WHERE owner_id = ? AND status = 'failed'`,
    ownerId,
  );
}

export async function flushCompletionOutbox(ownerId: string): Promise<FlushResult> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<OutboxRow>(
    `SELECT owner_id, client_mutation_id, occurrence_id, habit_version_id,
            version_mode, version_title, target_minutes, completed_at,
            completed_local_date, time_zone_id, status, attempt_count
     FROM completion_outbox
     WHERE owner_id = ? AND status = 'pending'
     ORDER BY created_at_utc`,
    ownerId,
  );
  const accepted: OccurrenceCompletionDto[] = [];

  for (const row of rows) {
    const input: CompleteOccurrenceInput = {
      habitVersionId: row.habit_version_id,
      clientMutationId: row.client_mutation_id,
      completedAt: row.completed_at,
      timeZoneId: row.time_zone_id,
    };

    try {
      const completion = await completeOccurrence(row.occurrence_id, input);
      accepted.push(completion);
      await database.runAsync(
        'DELETE FROM completion_outbox WHERE client_mutation_id = ? AND owner_id = ?',
        row.client_mutation_id,
        ownerId,
      );
    } catch (error) {
      const permanent = isPermanentFailure(error);
      await database.runAsync(
        `UPDATE completion_outbox
         SET status = ?, attempt_count = attempt_count + 1, last_error = ?
         WHERE client_mutation_id = ? AND owner_id = ?`,
        permanent ? 'failed' : 'pending',
        describeFailure(error),
        row.client_mutation_id,
        ownerId,
      );

      if (!permanent) break;
    }
  }

  const counts = await database.getAllAsync<{ status: OutboxStatus; count: number }>(
    `SELECT status, COUNT(*) AS count
     FROM completion_outbox
     WHERE owner_id = ?
     GROUP BY status`,
    ownerId,
  );

  return {
    accepted,
    pendingCount: counts.find(row => row.status === 'pending')?.count ?? 0,
    failedCount: counts.find(row => row.status === 'failed')?.count ?? 0,
  };
}

async function overlayOutbox(ownerId: string, today: TodayDto): Promise<TodayDto> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<OutboxRow>(
    `SELECT owner_id, client_mutation_id, occurrence_id, habit_version_id,
            version_mode, version_title, target_minutes, completed_at,
            completed_local_date, time_zone_id, status, attempt_count
     FROM completion_outbox
     WHERE owner_id = ?`,
    ownerId,
  );
  const byOccurrence = new Map(rows.map(row => [row.occurrence_id, row]));

  return {
    ...today,
    items: today.items.map(item => {
      const row = byOccurrence.get(item.id);
      if (!row || item.status === 2) return item;

      return {
        ...item,
        status: 2,
        syncState: row.status === 'failed' ? 'needsAttention' : 'pending',
        completion: {
          occurrenceId: item.id,
          habitVersionId: row.habit_version_id,
          versionMode: row.version_mode,
          versionTitle: row.version_title,
          targetMinutes: row.target_minutes,
          completedAtUtc: row.completed_at,
          completedLocalDate: row.completed_local_date,
          timeZoneId: row.time_zone_id,
          clientMutationId: row.client_mutation_id,
        },
      };
    }),
  };
}

function isPermanentFailure(error: unknown): boolean {
  if (!axios.isAxiosError(error) || !error.response) return false;
  const status = error.response.status;
  return status >= 400 && status < 500 && ![401, 408, 429].includes(status);
}

function describeFailure(error: unknown): string {
  if (axios.isAxiosError(error) && error.response) {
    return `HTTP ${error.response.status}`;
  }
  return 'Network unavailable';
}
