// ------------------------------------------------------------
// VERBINDUNGSTEST
// Jeder tippt auf „Ich bin da“. Das Haupthandy sieht, wer verbunden ist
// und wie schnell die Antwort ankam. Dient auch als Vorlage für neue Spiele:
//   mount(ctx) → { update(room), unmount() }
//   Spielstand immer unter ctx.path speichern (wird beim Beenden gelöscht).
// ------------------------------------------------------------
export function mount(ctx) {
  const { esc } = ctx;
  let players = ctx.players;
  let g = null;

  const avatar = (p) => `<span class="avatar" style="background:${esc(p.color)}">${esc(p.name[0])}</span>`;

  function draw() {
    const pings = g?.pings || {};
    const done = players.filter((p) => pings[p.id]).length;
    let html = `<div class="row between"><span class="label">Verbindungstest</span><span class="muted small">${done} / ${players.length}</span></div>`;
    if (ctx.isPlayer) {
      const mine = pings[ctx.me];
      html += `<div class="grow"></div>
        <div class="stack" style="align-items:center;text-align:center;gap:12px">
          <h1>${mine ? 'Verbunden ✓' : 'Bist du da?'}</h1>
          <p class="muted" style="margin:0">${mine ? 'Das Haupthandy hat dich gesehen.' : 'Tipp auf den Knopf, damit das Haupthandy dich sieht.'}</p>
        </div>
        <div class="grow"></div>
        <button class="btn" data-a="ping">${mine ? 'Nochmal senden' : 'Ich bin da'}</button>`;
    }
    if (ctx.isHost) {
      html += `<div class="card players">${players.map((p) => `
          <div class="player">${avatar(p)}<span class="nm">${esc(p.name)}</span>
            <span class="small ${pings[p.id] ? '' : 'muted'}">${pings[p.id] ? '✓ verbunden' : p.online === false ? 'offline' : 'wartet …'}</span></div>`).join('')}</div>
        <div class="grow"></div>
        <button class="btn secondary" data-a="reset">Neu starten</button>
        <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    }
    ctx.root.innerHTML = html;
  }

  function onClick(e) {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'ping') ctx.db.set(`${ctx.path}/pings/${ctx.me}`, Date.now());
    if (a === 'reset') ctx.db.remove(`${ctx.path}/pings`);
    if (a === 'end') ctx.endGame();
  }

  ctx.root.addEventListener('click', onClick);
  const stop = ctx.db.listen(ctx.path, (v) => { g = v; draw(); });
  draw();
  return {
    update(room) { players = room.playersList; draw(); },
    unmount() { stop(); ctx.root.removeEventListener('click', onClick); }
  };
}
