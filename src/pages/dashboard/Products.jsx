import { useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductArt from '../../components/products/ProductArt.jsx';
import Price from '../../components/products/Price.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { SLOTS, USAGE, addedProduct } from '../../data/products.js';
import { BRANDS, CATEGORIES, CONCERNS, INGREDIENTS, SKIN_TYPES } from '../../data/taxonomy.js';
import { searchProducts, sizeLabel } from '../../utils/catalog.js';
import { applyChange, isExpiring, isLow } from '../../utils/store.js';
import { Badge, Card, ChipSet, Chips, Empty, Input, numberIn, useDates } from './ui.jsx';

const FILTERS = { all: () => true, low: isLow, expiring: isExpiring, uncounted: (p) => p.stock == null, hidden: (p) => p.hidden };
const UNITS = ['ml', 'g', 'pcs'];

/** Fits an uploaded photo into the shop's 4:5 frame, on the colour of the photo's own corner. */
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const [w, h] = [640, 800];
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const draw = canvas.getContext('2d');
      draw.fillStyle = '#ece4d8';
      draw.fillRect(0, 0, w, h);
      draw.drawImage(image, 0, 0, 1, 1, 0, 0, w, h);
      const scale = Math.min(w / image.width, h / image.height);
      draw.drawImage(image, (w - image.width * scale) / 2, (h - image.height * scale) / 2, image.width * scale, image.height * scale);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Not a photo'));
    };
    image.src = url;
  });
}

const toDraft = (p) => ({
  brand: p.brand, category: p.category, name: p.name, description: p.description, usage: p.usage, photo: p.photo ?? null,
  size: p.size ?? '', unit: p.unit || 'ml', skinTypes: p.skinTypes, concerns: p.concerns, ingredients: p.ingredients,
  price: p.wasPrice ?? (p.price || ''), percentOff: p.percentOff || '', stock: p.stock ?? '', expiry: p.expiry ?? '',
  groups: p.shelves.filter((s) => s !== 'clearance'),
});

function Editor({ product, onClose }) {
  const { t, L, money } = usePrefs();
  const { original } = useCatalog();
  const { saveProduct } = useStore();
  const { notify } = useUI();
  const isNew = !product;
  const [shown] = useState(() => product ?? applyChange(addedProduct(''), {}));
  const [draft, setDraft] = useState(() => ({ ...toDraft(shown), ...(isNew && { brand: Object.keys(BRANDS)[0] }) }));
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const set = (key, value) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const bind = (key) => ({ value: draft[key], error: errors[key], onChange: (e) => set(key, e.target.value) });
  const bindText = (key, lang) => ({ value: draft[key][lang], lang, onChange: (e) => set(key, { ...draft[key], [lang]: e.target.value }) });
  const makeup = draft.category === 'makeup';
  const price = numberIn(draft.price, { min: 0.5, max: 1000 });
  const percentOff = numberIn(draft.percentOff, { min: 0, max: 90, whole: true });

  const changeCategory = (event) => {
    const category = event.target.value;
    // Directions nobody has rewritten follow the category.
    const untouched = JSON.stringify(draft.usage) === JSON.stringify(USAGE[draft.category]);
    setDraft((d) => ({ ...d, category, ...(untouched && { usage: USAGE[category] }) }));
  };
  const choosePhoto = async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    try {
      set('photo', await readPhoto(file));
    } catch {
      setErrors((e) => ({ ...e, photo: t('dashboard.products.errors.badPhoto') }));
    }
  };

  const save = (event) => {
    event.preventDefault();
    const stock = numberIn(draft.stock, { min: 0, max: 9999, whole: true });
    const size = numberIn(draft.size, { min: 0.1, max: 5000 });
    const both = ({ en, km }) => ({ en: en.trim() || km.trim(), km: km.trim() || en.trim() });
    const found = {};
    if (!draft.name.en.trim()) found.name = t('dashboard.products.errors.name');
    if (!makeup && !draft.skinTypes.length) found.skinTypes = t('dashboard.products.errors.skin');
    if (isNew && !draft.photo) found.photo = t('dashboard.products.errors.photo');
    if (size === undefined) found.size = t('dashboard.products.errors.size');
    if (!price) found.price = t('dashboard.products.errors.price');
    if (percentOff === undefined) found.percentOff = t('dashboard.products.errors.percent');
    if (stock === undefined) found.stock = t('dashboard.products.errors.stock');
    // A half-typed date reads as empty, so ask the field itself.
    if (event.target.elements.expiry.validity.badInput || (draft.expiry && !/^20\d\d-/.test(draft.expiry))) found.expiry = t('dashboard.products.errors.expiry');
    setErrors(found);
    if (Object.keys(found).length) {
      notify(Object.values(found)[0]);
      requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    const name = both(draft.name);
    const slug = `${draft.brand}-${name.en}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const base = isNew ? addedProduct(`${slug}-${Date.now().toString(36)}`) : original[product.id];
    const { brand, category, photo } = draft;
    // Makeup makes no skin claims, the same as in products.js.
    const skin = makeup ? { skinTypes: [], concerns: [], ingredients: [] } : { skinTypes: draft.skinTypes, concerns: draft.concerns, ingredients: draft.ingredients };
    const saved = saveProduct(base, {
      ...(isNew && { added: true }),
      stock, expiry: draft.expiry || null, price, percentOff: percentOff ?? 0, groups: draft.groups,
      details: {
        name, brand, category, slots: category === base.category ? base.slots : SLOTS[category], photo, size, unit: draft.unit === 'ml' ? null : draft.unit, ...skin,
        description: both(draft.description), usage: draft.usage.en.trim() || draft.usage.km.trim() ? both(draft.usage) : USAGE[category],
      },
    });
    notify(t(saved ? 'dashboard.saved' : 'dashboard.products.errors.full'));
    if (saved) onClose();
  };

  const names = (object, label) => Object.entries(object).map(([id, item]) => [id, label(item)]);

  return (
    <form ref={form} noValidate onSubmit={save} className="space-y-4">
      <Card title={t(isNew ? 'dashboard.products.add' : 'dashboard.products.editTitle')}>
        <div className="space-y-4">
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <Input as="select" label={t('dashboard.products.brand')} {...bind('brand')}>{names(BRANDS, (b) => b.name).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</Input>
            <Input as="select" label={t('dashboard.products.category')} value={draft.category} onChange={changeCategory}>{names(CATEGORIES, (c) => L(c.label)).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</Input>
            <Input label={t('dashboard.products.nameEn')} error={errors.name} {...bindText('name', 'en')} />
            <Input label={t('dashboard.products.nameKm')} {...bindText('name', 'km')} />
          </div>
          {!makeup && (
            <>
              <ChipSet legend={t('dashboard.products.skin')} error={errors.skinTypes} options={names(SKIN_TYPES, L)} value={draft.skinTypes} onChange={(v) => set('skinTypes', v)} />
              <ChipSet legend={t('dashboard.products.concerns')} options={names(CONCERNS, (c) => L(c.label))} value={draft.concerns} onChange={(v) => set('concerns', v)} />
            </>
          )}
        </div>
      </Card>

      <Card title={t('dashboard.products.photo')}>
        <div className="flex flex-wrap items-center gap-4">
          {(draft.photo || !isNew) && <span className="w-24 shrink-0 overflow-hidden rounded-2xl border border-line"><ProductArt product={{ ...shown, photo: draft.photo }} alt="" /></span>}
          <div className="min-w-0 flex-1 basis-48">
            <input type="file" accept="image/*" onChange={choosePhoto} aria-label={t('dashboard.products.photo')} aria-invalid={Boolean(errors.photo)} aria-describedby="photo-help"
              className="w-full text-sm file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-line file:bg-paper file:px-4 file:font-semibold file:text-forest" />
            <p id="photo-help" className="mt-2 text-xs text-stone">{t('dashboard.products.photoHint')}</p>
            {errors.photo && <p role="alert" className="mt-1 text-xs font-semibold text-error">{errors.photo}</p>}
          </div>
        </div>
      </Card>

      <Card title={t('dashboard.products.priceTitle')}>
        <div className="grid grid-cols-2 items-start gap-3 lg:grid-cols-4">
          <Input inputMode="decimal" autoComplete="off" label={t('dashboard.products.size')} {...bind('size')} />
          <Input as="select" label={t('dashboard.products.unit')} {...bind('unit')}>{UNITS.map((u) => <option key={u}>{u}</option>)}</Input>
          <Input inputMode="decimal" autoComplete="off" label={t('dashboard.products.price')} {...bind('price')} />
          <Input inputMode="numeric" autoComplete="off" placeholder="0" label={t('dashboard.products.percent')} {...bind('percentOff')} />
        </div>
        {price > 0 && percentOff > 0 && <p className="mt-2 text-sm font-semibold" role="status">{t('dashboard.products.now', { a: money(Math.round(price * (100 - percentOff)) / 100) })}</p>}
        <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
          <Input inputMode="numeric" autoComplete="off" label={t('dashboard.products.stock')} hint={t('dashboard.products.stockHint')} {...bind('stock')} />
          <Input name="expiry" type="date" label={t('dashboard.products.expiry')} hint={t('dashboard.products.expiryHint')} {...bind('expiry')} />
        </div>
        <div className="mt-3">
          <ChipSet legend={t('dashboard.products.groups')} options={['best', 'new'].map((g) => [g, t(`shop.shelves.${g}.title`)])} value={draft.groups} onChange={(v) => set('groups', v)} />
        </div>
      </Card>

      <Card>
        <div className="space-y-3">
          <Input as="textarea" rows={3} label={t('dashboard.products.aboutEn')} {...bindText('description', 'en')} />
          <Input as="textarea" rows={3} label={t('dashboard.products.aboutKm')} {...bindText('description', 'km')} />
          <Input as="textarea" rows={2} label={t('dashboard.products.usageEn')} {...bindText('usage', 'en')} />
          <Input as="textarea" rows={2} label={t('dashboard.products.usageKm')} {...bindText('usage', 'km')} />
          {!makeup && (
            <details open={isNew} className="group">
              <summary className="flex min-h-10 items-center text-sm font-bold underline underline-offset-4">{t('dashboard.products.ingredients')} ({draft.ingredients.length})</summary>
              <div className="pt-2"><ChipSet legend={<span className="sr-only">{t('dashboard.products.ingredients')}</span>} hint={t('dashboard.products.ingredientsHint')} options={names(INGREDIENTS, (i) => L(i.label))} value={draft.ingredients} onChange={(v) => set('ingredients', v)} /></div>
            </details>
          )}
        </div>
      </Card>

      <div className="flex gap-2">
        <button type="button" className="btn btn-secondary flex-1" onClick={onClose}>{t('common.cancel')}</button>
        <button type="submit" className="btn btn-primary flex-1">{t('common.save')}</button>
      </div>
    </form>
  );
}

function Row({ product: p, onEdit }) {
  const { t, L } = usePrefs();
  const { original } = useCatalog();
  const { saveProduct } = useStore();
  const { notify } = useUI();
  const dates = useDates();
  const name = L(p.name);
  const size = sizeLabel(p, t);
  return (
    <Card>
      <div className="flex gap-3">
        <span className="w-16 shrink-0 self-start overflow-hidden rounded-2xl border border-line"><ProductArt product={p} alt="" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-stone uppercase">{BRANDS[p.brand].name}</p>
          <h2 className="font-sans text-sm font-bold">{name}</h2>
          <p className="mt-1 text-sm">
            {size && `${size} · `}<Price product={p} />{' · '}
            <span className={isLow(p) ? 'font-bold text-error' : p.stock == null ? 'text-stone' : ''}>{p.stock == null ? t('dashboard.products.uncounted') : t('dashboard.products.left', { n: p.stock })}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            {p.expiry && <span className={p.expired || p.expiring ? 'font-bold text-error' : 'text-stone'}>{t(p.expired ? 'dashboard.products.expired' : 'dashboard.products.expires', { date: dates.day(p.expiry) })}</span>}
            {p.hidden && <Badge tone="cancelled">{t('dashboard.products.hidden')}</Badge>}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" className="chip" aria-label={`${t(p.hidden ? 'dashboard.products.show' : 'dashboard.products.hide')}: ${name}`} onClick={() => notify(t(saveProduct(original[p.id], { hidden: !p.hidden }) ? 'dashboard.saved' : 'dashboard.products.errors.full'))}>{t(p.hidden ? 'dashboard.products.show' : 'dashboard.products.hide')}</button>
        <button type="button" className="btn btn-primary btn-sm" aria-label={`${t('dashboard.products.edit')}: ${name}`} onClick={onEdit}>{t('dashboard.products.edit')}</button>
      </div>
    </Card>
  );
}

export default function Products() {
  const { t } = usePrefs();
  const { all, allById } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // a product id, or 'new'
  // The form opens at its top, and closing it returns to the same place in the list.
  const place = useRef(0);
  const open = (id) => {
    place.current = window.scrollY;
    setEditing(id);
  };
  useLayoutEffect(() => {
    window.scrollTo({ top: editing ? 0 : place.current, behavior: 'instant' });
  }, [editing]);

  if (editing) return <Editor product={allById[editing]} onClose={() => setEditing(null)} />;

  const filter = Object.hasOwn(FILTERS, params.get('show') || '') ? params.get('show') : 'all';
  const shown = searchProducts(all, query.trim()).filter(FILTERS[filter]);

  return (
    <>
      <button type="button" className="btn btn-primary max-md:w-full" onClick={() => open('new')}>+ {t('dashboard.products.add')}</button>
      <input type="search" className="field rounded-full! px-5!" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t('dashboard.products.search')} placeholder={t('dashboard.products.search')} />
      <Chips label={t('dashboard.products.filter')} value={filter} onChange={(v) => setParams(v === 'all' ? {} : { show: v }, { replace: true })}
        options={Object.entries(FILTERS).map(([value, test]) => ({ value, label: t(value === 'all' ? 'dashboard.all' : `dashboard.products.filters.${value}`), count: all.filter(test).length }))} />
      {shown.length ? shown.map((p) => <Row key={p.id} product={p} onEdit={() => open(p.id)} />) : <Card><Empty /></Card>}
    </>
  );
}
