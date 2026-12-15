import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import { processingFeeCents, campaignItems, lineLabel } from './campaign';

const require = createRequire(import.meta.url);
const server = require('../../functions/campaignOrder.js');

// The browser shows a fee and the server charges one; they must never differ.
describe('processingFeeCents twin', () => {
    it('matches the server for every subtotal up to $2,000', () => {
        for (let cents = 0; cents <= 200000; cents += 7) {
            expect(processingFeeCents(cents)).toBe(server.processingFeeCents(cents));
        }
    });
});

describe('campaignItems', () => {
    it('offers exactly the items the server will price', () => {
        const fields = {
            items: [
                { sys: { id: 'a' }, fields: { name: 'Adult', price: 40, maxPerOrder: 6 } },
                { sys: { id: 'f' }, fields: { name: 'Family', price: 100, unitsPerItem: 4 } },
                { sys: { id: 'x' }, fields: { name: 'Free', price: 0 } },
                { sys: { id: 'u' } },
            ],
        };
        const client = campaignItems(fields).map(i => i.id);
        const serverIds = server.normalizeCampaign({ fields }).items.map(i => i.id);
        expect(client).toEqual(serverIds);
        expect(campaignItems(fields)[0].maxPerOrder).toBe(6);
        expect(campaignItems(fields)[1]).toMatchObject({ unitsPerItem: 4, maxPerOrder: null });
    });
});

// The form offers the sizes the server accepts, and shows them as the sheet does.
describe('people range twin', () => {
    it('matches the server for every combination of settings', () => {
        const values = [undefined, '', 0, 1, 3, 6, 12, 60];
        const items = [];
        for (const minPeople of values) for (const maxPeople of values) for (const askNumberOfPeople of [true, false, undefined]) {
            items.push({ sys: { id: `i${items.length}` }, fields: { name: 'T', price: 10, askNumberOfPeople, minPeople, maxPeople } });
        }
        const serverItems = server.normalizeCampaign({ fields: { items } }).items;
        expect(campaignItems({ items }).map(i => i.people)).toEqual(serverItems.map(i => i.people));
    });

    it('labels a line like the server', () => {
        for (const line of [{ quantity: 2, name: 'Family', people: [3, 5] }, { quantity: 1, name: 'Duck' }, { quantity: 1, name: 'Solo', people: [1] }]) {
            expect(lineLabel(line)).toBe(server.lineLabel(line));
        }
    });
});
