import { BadRequestException, Injectable } from '@nestjs/common';

export type WishlistItemType = 'gemstone' | 'jewelry' | 'setting';

export interface WishlistEntry {
  id: string;
  userId: string;
  itemType: WishlistItemType;
  itemId: string;
  title: string;
  subtitle: string;
  price: number;
  imageUrl: string;
  createdAtIso: string;
}

const ALLOWED_ITEM_TYPES = new Set<WishlistItemType>(['gemstone', 'jewelry', 'setting']);
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

function normalizeUserId(raw: unknown): string {
  if (typeof raw === 'string' && ID_PATTERN.test(raw.trim())) {
    return raw.trim();
  }
  return 'guest';
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `item_${Date.now()}`;
}

@Injectable()
export class WishlistService {
  private readonly store = new Map<string, WishlistEntry[]>();

  getWishlist(rawUserId?: string) {
    const userId = normalizeUserId(rawUserId);
    const items = this.store.get(userId) ?? [];
    return {
      userId,
      items,
      total: items.length,
    };
  }

  addItem(body: Record<string, unknown> = {}) {
    const entry = this.validateEntry(body);
    const current = this.store.get(entry.userId) ?? [];
    const filtered = current.filter(
      (item) => item.id !== entry.id && item.itemId !== entry.itemId,
    );
    const next = [entry, ...filtered].slice(0, 100);
    this.store.set(entry.userId, next);
    return {
      saved: true,
      item: entry,
      items: next,
      total: next.length,
    };
  }

  toggleItem(body: Record<string, unknown> = {}) {
    const entry = this.validateEntry(body);
    const current = this.store.get(entry.userId) ?? [];
    const exists = current.some(
      (item) => item.id === entry.id || item.itemId === entry.itemId,
    );

    if (exists) {
      const next = current.filter(
        (item) => item.id !== entry.id && item.itemId !== entry.itemId,
      );
      this.store.set(entry.userId, next);
      return {
        saved: false,
        item: null,
        items: next,
        total: next.length,
      };
    }

    const next = [entry, ...current].slice(0, 100);
    this.store.set(entry.userId, next);
    return {
      saved: true,
      item: entry,
      items: next,
      total: next.length,
    };
  }

  removeItem(itemId: string, rawUserId?: string) {
    if (!ID_PATTERN.test(itemId)) {
      throw new BadRequestException({ error: 'Invalid wishlist item identifier.' });
    }
    const userId = normalizeUserId(rawUserId);
    const current = this.store.get(userId) ?? [];
    const next = current.filter((item) => item.id !== itemId && item.itemId !== itemId);
    this.store.set(userId, next);
    return {
      removed: next.length !== current.length,
      items: next,
      total: next.length,
    };
  }

  clearWishlist(rawUserId?: string) {
    const userId = normalizeUserId(rawUserId);
    this.store.set(userId, []);
    return {
      cleared: true,
      items: [],
      total: 0,
    };
  }

  private validateEntry(body: Record<string, unknown>): WishlistEntry {
    const userId = normalizeUserId(body.userId);
    const rawItemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    const itemType =
      typeof body.itemType === 'string' && ALLOWED_ITEM_TYPES.has(body.itemType as WishlistItemType)
        ? (body.itemType as WishlistItemType)
        : null;
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 140) : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim().slice(0, 300) : '';
    const price = Number(body.price);

    if (!rawItemId || !ID_PATTERN.test(rawItemId)) {
      throw new BadRequestException({ error: 'A valid itemId is required.' });
    }
    if (!itemType) {
      throw new BadRequestException({
        error: 'itemType must be gemstone, jewelry, or setting.',
      });
    }
    if (!title) {
      throw new BadRequestException({ error: 'A product title is required.' });
    }
    if (!Number.isFinite(price) || price < 0 || price > 5000000) {
      throw new BadRequestException({ error: 'A valid non-negative price is required.' });
    }

    const prefix = itemType === 'gemstone' ? 'gem' : itemType === 'setting' ? 'set' : 'jwl';
    const id =
      typeof body.id === 'string' && ID_PATTERN.test(body.id.trim())
        ? body.id.trim()
        : sanitizeId(`${prefix}_${rawItemId}`);

    return {
      id,
      userId,
      itemType,
      itemId: sanitizeId(rawItemId),
      title,
      subtitle,
      price,
      imageUrl,
      createdAtIso: new Date().toISOString(),
    };
  }
}
