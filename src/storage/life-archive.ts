import { decodeSave } from './schema';
import type { SaveRecord } from './schema';

export const lifeArchiveStore = 'life-archive';
export const lifeAlbumStore = 'life-albums';
export const lifeArchiveVersion = 1;
export const lifeAlbumVersion = 1;

export type ArchivedLifeStatus = 'completed' | 'interrupted';

export interface ArchivedLifeRecord {
  readonly version: typeof lifeArchiveVersion;
  readonly lifeId: string;
  readonly saved: SaveRecord;
  readonly status: ArchivedLifeStatus;
  readonly archivedAt: number;
}

export interface LifeAlbumRecord {
  readonly version: typeof lifeAlbumVersion;
  readonly lifeId: string;
  readonly revision: number;
  readonly eventIndexes: readonly number[];
}

export class InvalidLifeArchiveError extends Error {
  constructor(readonly raw: unknown) {
    super('Life archive record is corrupt');
  }
}

export class InvalidLifeAlbumError extends Error {
  constructor(readonly raw: unknown) {
    super('Life album record is corrupt');
  }
}

export class AlbumConflictError extends Error {
  constructor() {
    super('Life album revision changed');
  }
}

export class LifeArchiveNotFoundError extends Error {
  constructor() {
    super('Life no longer exists in the current save or archive');
  }
}

export class InvalidAlbumSelectionError extends Error {
  constructor() {
    super('Life album contains an invalid chronicle selection');
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 128;
}

function safeInteger(value: unknown, min = 0): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min;
}

export function decodeArchivedLife(raw: unknown): ArchivedLifeRecord {
  if (!object(raw) || raw.version !== lifeArchiveVersion || !validId(raw.lifeId)
    || !safeInteger(raw.archivedAt)
    || (raw.status !== 'completed' && raw.status !== 'interrupted')) {
    throw new InvalidLifeArchiveError(raw);
  }
  let saved: SaveRecord;
  try {
    saved = decodeSave(raw.saved);
  } catch {
    throw new InvalidLifeArchiveError(raw);
  }
  if (saved.lifeId !== raw.lifeId
    || (raw.status === 'completed') !== (saved.life.status.type === 'dead')) {
    throw new InvalidLifeArchiveError(raw);
  }
  return {
    version: lifeArchiveVersion,
    lifeId: raw.lifeId,
    saved,
    status: raw.status,
    archivedAt: raw.archivedAt,
  };
}

export function emptyLifeAlbum(lifeId: string): LifeAlbumRecord {
  return { version: lifeAlbumVersion, lifeId, revision: 0, eventIndexes: [] };
}

export function decodeLifeAlbum(raw: unknown): LifeAlbumRecord {
  if (!object(raw) || raw.version !== lifeAlbumVersion || !validId(raw.lifeId)
    || !safeInteger(raw.revision, 1)
    || !Array.isArray(raw.eventIndexes)
    || !raw.eventIndexes.every((index) => safeInteger(index))
    || new Set(raw.eventIndexes).size !== raw.eventIndexes.length) {
    throw new InvalidLifeAlbumError(raw);
  }
  return {
    version: lifeAlbumVersion,
    lifeId: raw.lifeId,
    revision: raw.revision,
    eventIndexes: raw.eventIndexes,
  };
}
