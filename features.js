/* Interactive features: Red/Blue team mode, hero terminal, career attack path. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CV_URL = 'assets/Rohan_Kardile_CV.pdf';
  const TEAM_KEY = 'rk-portfolio-team';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, reduceMotion ? 0 : ms));

  const scrollToId = (id, flash = true) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: id === 'contact' ? 'center' : 'start' });
    if (!flash) return;
    const target = id === 'contact' ? el.querySelector('.contact-panel') || el : el;
    target.classList.remove('is-flash');
    void target.offsetWidth; // restart the animation
    target.classList.add('is-flash');
    setTimeout(() => target.classList.remove('is-flash'), 1900);
  };

  const downloadCv = () => {
    const a = document.createElement('a');
    a.href = CV_URL;
    a.download = 'Rohan_Kardile_CV.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  /* ---------- 1. Red / Blue team mode ---------- */
  const teamButtons = [...document.querySelectorAll('[data-team-set]')];
  const swapTargets = [...document.querySelectorAll('[data-team-text]')];
  const teamStatus = document.getElementById('team-status');
  swapTargets.forEach(el => { el.dataset.textDefault = el.innerHTML; });

  const applyTeam = (team, { announce = false, persist = true } = {}) => {
    if (team !== 'red' && team !== 'blue') team = null;
    if (team) root.setAttribute('data-team', team); else root.removeAttribute('data-team');
    swapTargets.forEach(el => {
      const next = team ? el.dataset[team === 'red' ? 'textRed' : 'textBlue'] : el.dataset.textDefault;
      if (next != null) el.innerHTML = next;
    });
    teamButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.teamSet === team)));
    if (persist) {
      try { team ? localStorage.setItem(TEAM_KEY, team) : localStorage.removeItem(TEAM_KEY); } catch (_) { /* optional */ }
    }
    if (announce) {
      if (teamStatus) teamStatus.textContent = team ? `${team === 'red' ? 'Red' : 'Blue'} team view on. Matching experience is highlighted.` : 'Showing all experience.';
      if (!reduceMotion) {
        root.classList.add('team-switching');
        setTimeout(() => root.classList.remove('team-switching'), 460);
      }
    }
    return team;
  };

  let startTeam = root.getAttribute('data-team');
  try {
    const fromUrl = new URLSearchParams(location.search).get('team');
    if (fromUrl === 'red' || fromUrl === 'blue') startTeam = fromUrl;
  } catch (_) { /* ignore */ }
  applyTeam(startTeam, { persist: false });

  teamButtons.forEach(btn => btn.addEventListener('click', () => {
    const current = root.getAttribute('data-team');
    applyTeam(current === btn.dataset.teamSet ? null : btn.dataset.teamSet, { announce: true });
  }));

  /* ---------- 2. Hero terminal ---------- */
  const term = document.querySelector('[data-terminal]');
  if (term) {
    const out = term.querySelector('.term-output');
    const form = term.querySelector('.term-form');
    const input = term.querySelector('.term-input');
    const screen = term.querySelector('.term-screen');
    const PROMPT = 'guest@r3xsec:~$';
    const history = [];
    let historyIndex = 0;
    let busy = false;

    const line = (text = '', cls = '') => {
      const div = document.createElement('div');
      div.className = 'term-line' + (cls ? ` ${cls}` : '');
      div.textContent = text;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
      return div;
    };
    const echo = cmd => {
      const div = line('', 'term-cmd');
      const p = document.createElement('span');
      p.className = 'tp';
      p.textContent = PROMPT + ' ';
      div.append(p, document.createTextNode(cmd));
    };
    const linkLine = (label, href, text, external = true) => {
      const div = line(label);
      const a = document.createElement('a');
      a.href = href;
      a.textContent = text;
      if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      div.appendChild(a);
    };
    const lines = arr => arr.forEach(item => Array.isArray(item) ? line(item[0], item[1]) : line(item));

    const COMMANDS = ['help', 'whoami', 'nmap rohan', 'ls projects', 'open 1', 'open 2', 'cat certs', 'cat experience',
      'skills', 'path', 'cv', 'contact', 'team red', 'team blue', 'team off', 'sudo hire rohan', 'history', 'clear', 'ls -la'];

    const run = async raw => {
      const cmd = raw.trim().replace(/\s+/g, ' ');
      if (!cmd) return;
      echo(cmd);
      history.push(cmd);
      historyIndex = history.length;
      const c = cmd.toLowerCase();

      if (c === 'help' || c === '?') {
        lines([
          ['Available commands:', 'term-muted'],
          '  whoami           who is Rohan?',
          '  nmap rohan       scan for open "services"',
          '  ls projects      list labs (then: open 1|2)',
          '  cat certs        certifications',
          '  cat experience   roles, oldest to newest',
          '  skills           toolkit summary',
          '  cv               download my CV (PDF)',
          '  contact          ways to reach me',
          '  team red|blue    switch the site view',
          '  sudo hire rohan  ;)',
          '  clear            clear the screen',
          ['Tip: Tab completes, ↑/↓ recalls history.', 'term-muted']
        ]);
      } else if (c === 'whoami') {
        lines([
          'rohan kardile',
          'systems administrator · penetration tester',
          'CRTP · PNPT · PJPT · MSc Cyber Security',
          ['London, UK · type "help" to explore', 'term-muted']
        ]);
      } else if (c === 'nmap rohan' || c === 'nmap' || c.startsWith('nmap ')) {
        line('Starting scan against rohan.kardile ...', 'term-muted');
        await sleep(450);
        lines([
          'PORT     STATE  SERVICE  NOTES',
          '22/tcp   open   about    offence+defence+ops',
          '80/tcp   open   projects 2 security labs',
          '88/tcp   open   kerberos CRTP: AS-REP, PtT',
          '389/tcp  open   ldap     Active Directory',
          '443/tcp  open   contact  secure channel',
          ['3389/tcp closed rdp      hardened by me', 'term-muted'],
          ['Done: 1 host up, 5 services worth your time.', 'term-ok']
        ]);
      } else if (c === 'ls projects' || c === 'projects' || c === 'ls') {
        lines([
          '[1] Raspberry Pi Security Monitoring Lab',
          ['    Wazuh · Suricata · Pi-hole', 'term-muted'],
          '[2] Windows Telemetry with Sysmon + ELK',
          ['    Sysmon · Winlogbeat · Kibana', 'term-muted'],
          ['Type "open 1" or "open 2" to jump to a project.', 'term-muted']
        ]);
      } else if (c === 'ls -la' || c === 'ls -a') {
        lines([
          'drwxr-xr-x  projects/',
          'drwxr-xr-x  certs/',
          '-rw-r--r--  Rohan_Kardile_CV.pdf',
          ['-rw-------  .flag.txt', 'term-warn']
        ]);
      } else if (c === 'cat .flag.txt') {
        lines([['R3X{curiosity_is_a_security_skill}', 'term-ok'], ['Nice find. You clearly read the details. So do I.', 'term-muted']]);
      } else if (/^open [12]$/.test(c) || c === 'cd projects') {
        const cards = document.querySelectorAll('.project-card');
        const idx = c.endsWith('2') ? 1 : 0;
        line(`Opening project ${idx + 1} ...`, 'term-ok');
        if (cards[idx]) {
          if (!cards[idx].id) cards[idx].id = `project-${idx + 1}`;
          scrollToId(cards[idx].id);
        }
      } else if (c === 'cat certs' || c === 'certs') {
        lines([
          'CRTP  Red Team Professional (Altered)',
          'PNPT  Practical Pen Tester  (TCM)',
          'PJPT  Junior Pen Tester     (TCM)',
          ['MSc   Cyber Sec & Forensics (Greenwich)', 'term-muted']
        ]);
      } else if (c === 'cat experience' || c === 'experience' || c === 'path') {
        lines([
          '2019  SOC Analyst          Supersapiens',
          '2020  Security Engineer    Supersapiens',
          '2021  MSc Cyber Security   Greenwich',
          '2022  Jr. Pen Tester       VFS Global',
          '2023  Systems Admin        Acora (now)',
          ['Opening the attack path ...', 'term-ok']
        ]);
        await sleep(300);
        scrollToId('experience', false);
      } else if (c === 'skills') {
        lines([
          'offence  Burp · Nmap · Metasploit · SQLmap',
          'defence  Splunk · QRadar · Wazuh · ELK',
          'ops      Win Server · AD · GPO · M365 · Linux'
        ]);
      } else if (c === 'cv' || c === 'download cv' || c === 'wget cv' || c === 'cat cv' || c === 'resume') {
        line('Fetching Rohan_Kardile_CV.pdf ...', 'term-muted');
        await sleep(350);
        downloadCv();
        line('Saved: Rohan_Kardile_CV.pdf  [OK]', 'term-ok');
      } else if (c === 'contact' || c === 'ssh rohan' || c === 'email') {
        linkLine('email     ', 'mailto:ronkardile123@gmail.com?subject=Portfolio%20enquiry', 'ronkardile123@gmail.com', false);
        linkLine('linkedin  ', 'https://www.linkedin.com/in/therexsec/', 'linkedin.com/in/therexsec');
        linkLine('medium    ', 'https://therexsec.medium.com/', 'therexsec.medium.com');
      } else if (/^team (red|blue|off|none|all)$/.test(c)) {
        const t = c.split(' ')[1];
        const applied = applyTeam(t === 'red' || t === 'blue' ? t : null, { announce: true });
        line(applied ? `${applied.toUpperCase()} TEAM view enabled. Matching experience is highlighted.` : 'Neutral view restored.', 'term-ok');
      } else if (c === 'sudo hire rohan' || c === 'sudo hire') {
        busy = true;
        input.disabled = true;
        const steps = [
          ['[sudo] password for guest: ********', ''],
          ['[+] Verifying recruiter credentials ... OK', 'term-muted'],
          ['[+] Enumerating: CRTP ✓ PNPT ✓ PJPT ✓ MSc ✓', ''],
          ['[+] Escalating: guest → hiring-manager ... OK', 'term-warn'],
          ['[✓] Access granted. Opening secure channel', 'term-ok']
        ];
        for (const [text, cls] of steps) { await sleep(480); line(text, cls); }
        await sleep(500);
        scrollToId('contact');
        input.disabled = false;
        busy = false;
      } else if (c.startsWith('sudo')) {
        line('guest is not in the sudoers file. This incident will be reported.', 'term-err');
        line('(hint: try "sudo hire rohan")', 'term-muted');
      } else if (c.startsWith('rm ')) {
        line('Nice try. Blocked by policy: destructive commands are not permitted.', 'term-err');
      } else if (c === 'history') {
        history.forEach((h, i) => line(`${String(i + 1).padStart(3, ' ')}  ${h}`));
      } else if (c === 'clear' || c === 'cls') {
        out.textContent = '';
      } else if (c === 'exit' || c === 'logout') {
        line('There is no exit, only a CV. Try "cv".', 'term-muted');
      } else if (c === 'hello' || c === 'hi') {
        line('Hi! Type "help" to see what you can do here.');
      } else {
        line(`command not found: ${cmd}. Type "help".`, 'term-err');
      }
    };

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy) return;
      const value = input.value;
      input.value = '';
      await run(value);
    });

    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowUp' && history.length) {
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        input.value = history[historyIndex];
      } else if (event.key === 'ArrowDown' && history.length) {
        event.preventDefault();
        historyIndex = Math.min(history.length, historyIndex + 1);
        input.value = history[historyIndex] || '';
      } else if (event.key === 'Tab' && input.value.trim()) {
        const partial = input.value.trim().toLowerCase();
        const matches = COMMANDS.filter(cmd => cmd.startsWith(partial));
        if (matches.length === 1) { event.preventDefault(); input.value = matches[0]; }
        else if (matches.length > 1) { event.preventDefault(); line(matches.join('   '), 'term-muted'); }
      }
    });

    term.querySelectorAll('[data-cmd]').forEach(btn => btn.addEventListener('click', async () => {
      if (busy) return;
      await run(btn.dataset.cmd);
    }));

    screen.addEventListener('click', event => {
      if (event.target.closest('a')) return;
      if (window.getSelection && String(window.getSelection())) return;
      input.focus({ preventScroll: true });
    });

    // Intro: banner, then "type" whoami.
    (async () => {
      line('R3X shell v1.0: type "help" or tap a command below.', 'term-muted');
      await sleep(500);
      busy = true;
      const demo = 'whoami';
      if (!reduceMotion) {
        for (let i = 1; i <= demo.length; i += 1) { input.value = demo.slice(0, i); await sleep(85); }
        await sleep(250);
      }
      input.value = '';
      busy = false;
      await run(demo);
    })();
  }

  /* ---------- 3. Career attack path ---------- */
  const path = document.querySelector('[data-career-path]');
  if (path) {
    path.querySelectorAll('[data-target]').forEach(btn => btn.addEventListener('click', () => scrollToId(btn.dataset.target)));
    if ('IntersectionObserver' in window && !reduceMotion) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          path.classList.add('is-traversed');
          observer.disconnect();
        });
      }, { threshold: 0.35 });
      observer.observe(path);
    } else {
      path.classList.add('is-traversed');
    }
  }

  /* ---------- Easter egg for people who open DevTools ---------- */
  try {
    console.log('%cR3X', 'font:800 28px Manrope,sans-serif;color:#70e3d2');
    console.log('Inspecting the source? That is my kind of curiosity.\nCV: ' + new URL(CV_URL, location.href).href + '\nOr type "ls -la" in the terminal on the page.');
  } catch (_) { /* ignore */ }
})();
