import Dexie, { type EntityTable } from 'dexie';

export interface CoinLogoRecord {
    id: number;
    blob?: Blob;
    fallbackUrl?: string;
    updatedAt: number; // Timestamp в миллисекундах
}

const db = new Dexie('CoinAssetsDB') as Dexie & {
    logos: EntityTable<CoinLogoRecord, 'id'>;
};

db.version(1).stores({
    logos: 'id, updatedAt',
});

export { db };

const CLEANUP_INTERVAL = 30 * 24 * 60 * 60 * 1000;
const CLEANUP_KEY = "coin-logos-cleaned-at";

export function scheduleLogoCleanup() {
    const last = Number(localStorage.getItem(CLEANUP_KEY) ?? 0);
    if (Date.now() - last < CLEANUP_INTERVAL) {
        console.log("Logo cleanup already scheduled");
        return;
    }
    const run = () => {
        void db.logos.where('updatedAt').below(Date.now() - CLEANUP_INTERVAL).delete()
            .then(() => localStorage.setItem(CLEANUP_KEY, String(Date.now())))
            .then(() => console.log("Logo cleanup completed"))
            .catch((error) => console.error(error));
    };
    if ("requestIdleCallback" in window) {
        console.log("Logo cleanup scheduled by requestIdleCallback");
        requestIdleCallback(run);
    } else {
        console.log("Logo cleanup scheduled by setTimeout");
        setTimeout(run, 2000);
    }
}

