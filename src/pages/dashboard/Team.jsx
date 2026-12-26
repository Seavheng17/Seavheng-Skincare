import { useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { ROLES, SIGN_IN_ENDING } from '../../data/roles.js';
import { Badge, Card, ConfirmButton, Input, memberName } from './ui.jsx';

const EMPTY = { id: '', name: '', role: 'staff' };

export default function Team() {
  const { t } = usePrefs();
  const { team, member, addMember, setMemberRole, removeMember } = useStore();
  const { notify } = useUI();
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState('');
  const set = (key) => (e) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    if (key === 'id') setError('');
  };
  const roleOptions = ROLES.map((r) => <option key={r} value={r}>{t(`dashboard.roles.${r}.name`)}</option>);

  const add = (event) => {
    event.preventDefault();
    const id = draft.id.trim().toLowerCase().replace(SIGN_IN_ENDING, '');
    if (!/^[a-z0-9._-]{2,20}$/.test(id)) return setError(t('dashboard.team.badId'));
    if (team.some((m) => m.id === id)) return setError(t('dashboard.team.exists'));
    addMember(id, draft.name.trim() || id, draft.role);
    setDraft(EMPTY);
    notify(t('dashboard.saved'));
  };

  return (
    <>
      <Card>
        <ul className="divide-y divide-line">
          {team.map((m) => {
            const own = m.id === member.id;
            const shown = memberName(m, t);
            return (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <p className="min-w-0">
                  <strong className="block wrap-anywhere">{shown} {own && <Badge>{t('dashboard.team.you')}</Badge>}</strong>
                  <span className="block text-sm break-all text-stone">{m.id}{SIGN_IN_ENDING}</span>
                </p>
                {own ? <Badge tone="confirmed">{t(`dashboard.roles.${m.role}.name`)}</Badge> : (
                  <div className="flex flex-wrap gap-2">
                    <select className="field min-h-10! w-auto! rounded-full! py-1! text-base" aria-label={t('dashboard.team.roleOf', { name: shown })} value={m.role}
                      onChange={(e) => setMemberRole(m.id, e.target.value) && notify(t('dashboard.saved'))}>
                      {roleOptions}
                    </select>
                    <ConfirmButton label={`${t('dashboard.remove')}: ${shown}`} onConfirm={() => removeMember(m.id) && notify(t('dashboard.saved'))}>{t('dashboard.remove')}</ConfirmButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <Card title={t('dashboard.team.add')}>
        <form noValidate onSubmit={add} className="grid items-start gap-3 lg:grid-cols-2">
          <Input label={t('dashboard.signInName')} hint={t('dashboard.team.idHint')} error={error} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30} value={draft.id} onChange={set('id')} />
          <Input label={t('dashboard.team.name')} hint={t('dashboard.team.nameHint')} autoComplete="off" maxLength={30} value={draft.name} onChange={set('name')} />
          <Input as="select" className="lg:col-span-2" label={t('dashboard.team.role')} hint={t(`dashboard.roles.${draft.role}.can`)} value={draft.role} onChange={set('role')}>{roleOptions}</Input>
          <button type="submit" className="btn btn-primary lg:col-span-2">{t('dashboard.team.add')}</button>
        </form>
      </Card>
    </>
  );
}
