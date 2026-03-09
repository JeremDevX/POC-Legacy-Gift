import type { EventLogEntryDto } from "@legacygift/shared";

import type { EventLog, Gift } from "../domain/entities.js";

export type GiftRecord = {
  gift: Gift;
  eventLog: EventLog;
};

export type GiftStore = {
  getGift(giftId: string): Gift | undefined;
  getRecord(giftId: string): GiftRecord | undefined;
  listGifts(): Gift[];
  listRecords(): GiftRecord[];
  listStrategyAGifts(): Gift[];
  saveRecord(record: GiftRecord): GiftRecord;
  replaceAll(records: GiftRecord[]): void;
  reset(): void;
};

export function createInMemoryGiftStore(
  initialRecords: GiftRecord[] = [],
): GiftStore {
  const gifts = new Map<string, Gift>();
  const eventLogs = new Map<string, EventLogEntryDto[]>();

  const save = (record: GiftRecord): GiftRecord => {
    gifts.set(record.gift.id, cloneGift(record.gift));
    eventLogs.set(record.gift.id, cloneEntries(record.eventLog.entries));

    return buildRecord(record.gift.id);
  };

  const buildRecord = (giftId: string): GiftRecord => {
    const gift = gifts.get(giftId);

    if (!gift) {
      throw new Error(`Gift ${giftId} does not exist in the in-memory store.`);
    }

    return {
      gift: cloneGift(gift),
      eventLog: {
        giftId,
        entries: cloneEntries(eventLogs.get(giftId) ?? []),
      },
    };
  };

  const replaceAll = (records: GiftRecord[]): void => {
    gifts.clear();
    eventLogs.clear();

    for (const record of records) {
      save(record);
    }
  };

  replaceAll(initialRecords);

  return {
    getGift(giftId) {
      return gifts.has(giftId)
        ? cloneGift(gifts.get(giftId) as Gift)
        : undefined;
    },
    getRecord(giftId) {
      if (!gifts.has(giftId)) {
        return undefined;
      }

      return buildRecord(giftId);
    },
    listGifts() {
      return Array.from(gifts.values(), (gift) => cloneGift(gift));
    },
    listRecords() {
      return Array.from(gifts.keys(), (giftId) => buildRecord(giftId));
    },
    listStrategyAGifts() {
      return Array.from(gifts.values())
        .filter((gift) => gift.strategy === "strategy-a")
        .map((gift) => cloneGift(gift));
    },
    saveRecord(record) {
      return save(record);
    },
    replaceAll,
    reset() {
      replaceAll(initialRecords);
    },
  };
}

function cloneGift(gift: Gift): Gift {
  return {
    ...gift,
    trustedContacts: gift.trustedContacts.map((contact) => ({ ...contact })),
    checkInPolicy: gift.checkInPolicy ? { ...gift.checkInPolicy } : undefined,
    triggerAttempt: gift.triggerAttempt
      ? { ...gift.triggerAttempt }
      : undefined,
    civilStatusSignal: gift.civilStatusSignal
      ? { ...gift.civilStatusSignal }
      : undefined,
  };
}

function cloneEntries(entries: EventLogEntryDto[]): EventLogEntryDto[] {
  return entries.map((entry) => ({
    ...entry,
    detail: entry.detail ? { ...entry.detail } : undefined,
  }));
}
