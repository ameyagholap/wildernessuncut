/* Photo library: the admin adds, renames and removes photos. Everyone picks from it in the tour and day forms. */
(function () {
  const W = window.W, { h } = W;
  const MAX = 1400;
  // Shrinks to a JPEG no wider or taller than MAX. Redrawing also drops the camera's location data.
  const shrink = (file) => new Promise((done, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(); };
    img.src = url;
  });
  const taken = (name, id) => (W.all('photos').some((p) => p.id !== id && p.name.toLowerCase() === name.toLowerCase()) ? 'Another photo already has that name.' : '');
  const nameField = { name: 'name', label: 'Name', required: true, hint: 'What the photo shows, such as “Tiger at rest”' };

  W.on('add', () => {
    let image = '', problem = 'Choose a photo.';
    const d = W.form({
      title: 'Add a photo', submit: 'Add photo', fields: [nameField],
      extra: h`<div class="field photo-upload"><label for="photo-file">Photo</label><input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp"><p class="hint">JPG, PNG or WebP. Wide photos work best. Use only photos you have the right to use.</p><img alt="Preview" hidden></div>`,
      validate: (v) => (image ? taken(v.name) : problem),
      onSave: (v, opId, form) => {
        const err = W.addPhoto(v.name, image, opId);
        if (!err) { W.toast(`${v.name} added`); return; }
        const box = form.querySelector('.form-error'); box.textContent = err; box.hidden = false;
        return false;
      },
    });
    const input = d.querySelector('#photo-file'), preview = d.querySelector('.photo-upload img'), name = d.querySelector('[name=name]');
    input.addEventListener('change', async () => {
      const file = input.files[0];
      image = ''; preview.hidden = true; problem = file ? 'The photo is still loading. Try again in a moment.' : 'Choose a photo.';
      if (!file) return;
      let out = '';
      try { out = await shrink(file); } catch (e) { /* not an image this browser can read */ }
      if (input.files[0] !== file) return; // another file was chosen meanwhile
      image = out;
      if (!out) { problem = 'That file could not be read as a photo. Try a JPG or PNG.'; return; }
      preview.src = out; preview.hidden = false;
      if (!name.value) name.value = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
    });
  });
  W.on('rename', (el) => {
    const p = W.get('photos', el.dataset.id);
    W.form({ title: `Rename ${p.name}`, record: p, fields: [nameField], validate: (v) => taken(v.name, p.id), onSave: (v, opId) => { if (!W.isAdmin()) return; const r = W.update('photos', p.id, v, { opId, summary: `Renamed photo ${p.name}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); } });
  });
  W.on('remove', (el) => {
    const p = W.get('photos', el.dataset.id);
    W.confirm({ title: `Remove ${p.name}?`, text: 'No tour uses this photo. It will no longer be offered when choosing one.', yes: 'Remove photo', danger: true, onYes: () => { W.removePhoto(p.id); W.refresh(); } });
  });

  W.page({
    nav: 'photos', title: 'Photos',
    render: () => {
      if (!W.isAdmin()) return W.empty('Only the admin can manage photos', 'You can choose any photo in the library when you edit a tour or a day.');
      const card = (p) => {
        const uses = W.photoUses(p.id);
        return h`<article class="photo-card"><img src="${W.photo(p.id)}" alt="" loading="lazy"><div><h2>${p.name}</h2>${uses.length ? h`<ul>${uses.map((x) => h`<li><a href="${x.href}">${x.text}</a></li>`)}</ul>` : h`<p class="muted">Not used yet</p>`}
          <div class="row-actions">${W.btn('Rename', 'rename', { id: p.id }, 'small')}${uses.length ? '' : W.btn('Remove', 'remove', { id: p.id }, 'small')}</div></div></article>`;
      };
      return h`${W.head('Photos', 'Choose from these for a tour’s cover or any day of its itinerary. A photo in use cannot be removed.', W.btn('Add photo', 'add', {}, 'primary'))}<div class="tour-grid">${W.all('photos').map(card)}</div>`;
    },
  });
})();
