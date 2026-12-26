import { createContext, useContext, useMemo } from 'react';
import { useStoredState } from '../hooks/useStoredState.js';
import { CONTACT, PAYMENT_METHODS } from '../data/config.js';
import { FIRST_TEAM, SIGN_IN_ENDING, can } from '../data/roles.js';
import { write } from '../utils/storage.js';
import { canReview, cleanContact, mergeChange, moveStock } from '../utils/store.js';

/**
 * Everything the dashboard manages, shared with the shop. Kept in this browser only.
 * Orders never contain a name, phone number or address (see orderService.js).
 */
const StoreContext = createContext(null);

const MAX_ORDERS = 200;
const FIRST_SETTINGS = { name: '', contact: {}, announcement: { en: '', km: '' }, payments: PAYMENT_METHODS };
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function StoreProvider({ children }) {
  const [changes, setChanges] = useStoredState('productChanges', {});
  const [orders, setOrders] = useStoredState('orders', []);
  const [reviews, setReviews] = useStoredState('reviews', []);
  const [coupons, setCoupons] = useStoredState('coupons', []);
  const [sets, setSets] = useStoredState('routineSets', {});
  const [settings, setSettings] = useStoredState('shopSettings', FIRST_SETTINGS);
  const [team, setTeam] = useStoredState('team', FIRST_TEAM);
  const [memberId, setMemberId] = useStoredState('teamMember', null);

  const value = useMemo(() => {
    const member = team.find((m) => m.id === memberId) || null;
    const allowed = (permission) => can(member?.role, permission);
    /** Runs a change only if the signed-in role may make it. */
    const guard = (permission, run) => (...args) => (allowed(permission) ? (run(...args) ?? true) : false);

    // Contact details are checked again here, because storage can be edited by hand.
    const contact = Object.fromEntries(Object.keys(CONTACT).map((k) => [k, cleanContact(k, settings.contact?.[k] ?? CONTACT[k]) || null]));
    const payments = PAYMENT_METHODS.filter((p) => settings.payments?.includes(p));

    return {
      changes, orders, reviews, coupons, sets, team, member, allowed,
      shop: { name: settings.name || '', contact, announcement: settings.announcement || FIRST_SETTINGS.announcement, payments: payments.length ? payments : PAYMENT_METHODS },

      /** Demonstration only: a sign-in name, no password. Returns false when nobody on the team has it. */
      signIn: (name) => {
        const id = name.trim().toLowerCase().replace(SIGN_IN_ENDING, '');
        const known = team.some((m) => m.id === id);
        if (known) setMemberId(id);
        return known;
      },
      signOut: () => setMemberId(null),

      // Used by shoppers, so these need no role.
      recordOrder: (order) => {
        setOrders((list) => [{ ...order, stage: 'new' }, ...list].slice(0, MAX_ORDERS));
        setChanges((c) => moveStock(c, order.lines, -1));
      },
      addReview: ({ productId, rating, text }) => {
        if (!canReview(productId, orders, reviews)) return;
        setReviews((list) => [{ id: newId(), productId, rating, text, createdAt: new Date().toISOString(), status: 'pending' }, ...list]);
      },
      clearOrders: () => {
        setOrders([]);
        setReviews([]);
      },

      setStage: guard('orders', (ref, stage) => {
        const order = orders.find((o) => o.ref === ref);
        if (!order || order.stage === stage) return;
        if (stage === 'cancelled') setChanges((c) => moveStock(c, order.lines, 1));
        else if (order.stage === 'cancelled') setChanges((c) => moveStock(c, order.lines, -1));
        setOrders((list) => list.map((o) => (o.ref === ref ? { ...o, stage, by: member.id } : o)));
      }),
      /**
       * `product` is the untouched catalogue product, or addedProduct() for a new one.
       * Returns false when the browser has no room left, which a few large photos can cause.
       */
      saveProduct: guard('products', (product, patch) => {
        const { [product.id]: saved, ...rest } = changes;
        const change = mergeChange(product, saved, patch);
        const next = Object.keys(change).length ? { ...rest, [product.id]: change } : rest;
        if (!write('productChanges', next)) return false;
        setChanges(next);
        return true;
      }),
      setReviewStatus: guard('reviews', (id, status) => setReviews((list) => list.map((r) => (r.id === id ? { ...r, status } : r)))),

      addCoupon: guard('coupons', (coupon) => setCoupons((list) => [{ ...coupon, active: true }, ...list.filter((c) => c.code !== coupon.code)])),
      toggleCoupon: guard('coupons', (code) => setCoupons((list) => list.map((c) => (c.code === code ? { ...c, active: !c.active } : c)))),
      removeCoupon: guard('coupons', (code) => setCoupons((list) => list.filter((c) => c.code !== code))),
      saveSet: guard('sets', (skinType, chosen) => setSets((s) => ({ ...s, [skinType]: chosen }))),
      saveSettings: guard('settings', (next) => setSettings(next)),

      addMember: guard('team', (id, name, role) => setTeam((list) => [...list.filter((m) => m.id !== id), { id, name, role }])),
      // Nobody can change or remove themselves, so there is always an owner left.
      setMemberRole: guard('team', (id, role) => { if (id !== member.id) setTeam((list) => list.map((m) => (m.id === id ? { ...m, role } : m))); }),
      removeMember: guard('team', (id) => { if (id !== member.id) setTeam((list) => list.filter((m) => m.id !== id)); }),
      /** Back to the catalogue as it ships. The team stays. */
      resetStore: guard('reset', () => {
        setChanges({});
        setOrders([]);
        setReviews([]);
        setCoupons([]);
        setSets({});
        setSettings(FIRST_SETTINGS);
      }),
    };
  }, [changes, orders, reviews, coupons, sets, settings, team, memberId, setChanges, setOrders, setReviews, setCoupons, setSets, setSettings, setTeam, setMemberId]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
