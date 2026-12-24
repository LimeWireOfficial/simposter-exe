// BIOS power-on self test on an 800x600 CRT, shared by the prologue (composited into the
// monitor in the garage shot) and the opening of Act 1 (full screen), so the cut matches.
// p = seconds since the tube lit up. Generic Award-style text: no real brand or board names.
(function () {
  const LINES = [
    [0.5, 'hdr', '  Modular BIOS v4.51PG, Copyright (C) 1984-2001'],
    [0.5, 'hdr', '  RVR-694X Rev 1.2  06/14/2001'],
    [0.5, '', ''],
    [0.9, '', '  Main Processor : x86 Family 6  866MHz'],
    [1.0, 'mem', ''],
    [0.5, '', ''],
    [5.0, '', '  Detecting IDE drives ...'],
    [5.7, '', '  Primary Master   : ATA DISK 20.4GB'],
    [6.5, '', '  Primary Slave    : None'],
    [7.2, '', '  Secondary Master : CD-ROM 52X'],
    [7.8, '', '  Secondary Slave  : None'],
  ];
  const MEM_A = 1.0, MEM_B = 4.4, MEM_K = 131072;
  const CLEAR = 10.9, WIN = 11.4, BLACK = 13.2;

  function make(host) {
    const s = document.createElement('div');
    s.className = 'post';
    s.innerHTML = `<style>
      .post { position:absolute; inset:0; background:#000; color:#b8b8b8; overflow:hidden;
              font: 700 19px/25px Menlo, "Courier New", monospace; letter-spacing: .5px; white-space: pre; }
      .post .txt { position:absolute; left:6px; top:18px; transform: scaleY(1.14); transform-origin: 0 0; }
      .post .hdr { color:#e8e8e8; }
      .post .foot { position:absolute; left:6px; bottom:22px; transform: scaleY(1.14); transform-origin: 0 100%; }
      .post .cur::after { content:'_'; }
      .post .win { position:absolute; left:6px; top:18px; }
    </style><div class="txt"></div><div class="foot"></div><div class="win"></div>`;
    host.append(s);
    const txt = s.querySelector('.txt');
    const rows = LINES.map(([at, cls]) => { const d = document.createElement('div'); d.className = cls; txt.append(d); return d; });
    return { root: s, txt, rows, foot: s.querySelector('.foot'), win: s.querySelector('.win') };
  }

  function draw(o, p) {
    const blink = Math.floor(p * 2.2) % 2 === 0;
    const showPost = p < CLEAR;
    o.txt.style.display = o.foot.style.display = showPost ? '' : 'none';
    LINES.forEach(([at, , text], i) => {
      const r = o.rows[i];
      r.style.visibility = p >= at ? 'visible' : 'hidden';
      if (o.rows[i].className === 'mem') {
        const k = Math.min(1, Math.max(0, (p - MEM_A) / (MEM_B - MEM_A)));
        const kb = Math.floor(k * MEM_K / 1024) * 1024;
        r.textContent = `  Memory Testing : ${String(kb).padStart(6)}K${p >= MEM_B + 0.25 ? ' OK' : ''}`;
      } else {
        r.textContent = text;
      }
    });
    const last = LINES.filter(([at]) => p >= at).length - 1;
    o.rows.forEach((r, i) => r.classList.toggle('cur', i === last && blink && p > 5));
    o.foot.textContent = p >= 0.5 ? 'Press DEL to enter SETUP\n06/14/2001-694X-686B-2A6LGR39C-00' : '';
    o.win.textContent = p >= WIN && p < BLACK ? 'Starting Windows 98...' : '';
    o.win.classList.toggle('cur', p >= CLEAR && p < WIN && blink);
  }

  window.POST = { make, draw, CLEAR, WIN, BLACK, END: BLACK };
})();
