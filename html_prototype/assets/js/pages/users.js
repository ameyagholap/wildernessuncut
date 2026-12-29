/* Users: one fixed admin, who adds everyone else. */
(function () {
  const W = window.W, { h } = W;
  const form = (u) => W.form({
    title: u ? `Edit ${u.name}` : 'Add a user', record: u || { job: 'Operations' }, submit: u ? 'Save' : 'Add user', intro: u ? '' : 'They sign in with this email and a one-time code. No password to set.',
    fields: [{ name: 'name', label: 'Full name', required: true }, { name: 'email', label: 'Work email', type: 'email', required: true }, { name: 'phone', label: 'Phone', half: true, hint: 'Shared with drivers when they lead a tour' }, { name: 'job', label: 'Job', type: 'select', options: ['Founder', 'Operations', 'Tour leader', 'Guest relations', 'Finance'], required: true, half: true }],
    validate: (v) => (W.all('users').some((x) => x.email.toLowerCase() === v.email.toLowerCase() && (!u || x.id !== u.id)) ? 'Someone already uses that email.' : ''),
    onSave: (v, opId) => { v.email = v.email.toLowerCase(); if (!W.isAdmin()) return; if (u) W.update('users', u.id, v, { opId, summary: `Edited user ${v.name}` }); else W.insert('users', { id: W.uid('u'), role: 'user', active: true, ...v }, { opId, summary: `Added user ${v.name}` }); W.toast(u ? 'Saved' : `${v.name} can now sign in`); },
  });
  W.on('add', () => form());
  W.on('edit', (el) => form(W.get('users', el.dataset.id)));
  W.on('toggle', (el) => {
    const u = W.get('users', el.dataset.id); if (!W.isAdmin() || u.role === 'admin') return;
    const go = () => { W.update('users', u.id, { active: !u.active }, { summary: `${u.active ? 'Turned off' : 'Restored'} access for ${u.name}` }); W.refresh(); };
    const leads = W.all('tours').filter((t) => t.leaderId === u.id && t.end >= W.TODAY);
    if (u.active) W.confirm({ title: `Turn off access for ${u.name}?`, text: `They can no longer sign in. Their history stays in the audit log.${leads.length ? ` They still lead ${leads.map((t) => t.name).join(', ')}, so choose a new leader.` : ''}`, yes: 'Turn off access', danger: true, onYes: go }); else go();
  });
  W.page({
    nav: 'users', title: 'Users',
    render: () => W.isAdmin() ? h`${W.head('Users', 'One admin manages access. Everyone else can do everything except manage users and the photo library.', W.btn('Add user', 'add', {}, 'primary'))}
      ${W.table(['Name', 'Email', 'Job', 'Access', ''], W.all('users').map((u) => h`<tr><th scope="row">${u.name}</th><td>${u.email}</td><td>${u.job}</td><td>${u.role === 'admin' ? W.badge('Admin', 'ok') : W.badge(u.active ? 'Active' : 'Off')}</td><td class="row-actions">${W.btn('Edit', 'edit', { id: u.id }, 'small')}${u.role === 'admin' ? '' : W.btn(u.active ? 'Turn off access' : 'Restore access', 'toggle', { id: u.id }, 'small')}</td></tr>`))}` : W.empty('Only the admin can manage users', 'Ask Nandini Rao if someone needs access.'),
  });
})();
