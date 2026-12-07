# M8 Stage 2 · sunrise video arrival (Jason, 2026-12-07 1:33 PM ET): his ~4 s sunrise clip of the property photo,
# played once at ~3.5 s with an ease-out pace, wordmark settles, then hands off to a static hero that IS the last frame.
# Return visits and reduced motion get the static hero at once; the page is usable from the first frame.
import re
from kit import *
import home as H, s1
P = T['paper']
HERO_FINAL = '0f57f36d1050f7e0fa8a87a2037b972c'   # last decoded frame of sunrise-1920.mp4 (1920 x 1072)
POSTER = '1cdb690bd17b6426f5339521806636cf'       # first frame
WEBM = '6cab02ef5790c48fdba6c9047faa2905'         # VP9 1920
MP4 = '140cda3532236f83dc6a4e5d58a0c0b3'          # H.264 1920 (source was HEVC, which Chrome can't always play)
MP4S = 'e502d0d63b5b8f24dff323b20e584345'         # H.264 1280 for phones
R0, R1 = 1.52, 0.85   # playback rate falls linearly with progress: 4.04 s of footage in ~3.5 s, slowing as it lands
OBJPOS, OBJPOS_M = '50% 60%', '42% 70%'

CSS = '''
.arr-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .45s ease-out;pointer-events:none}
.arr-bigmark{opacity:0}
.vwait .arr-ui{opacity:0}
.vrun .arr-bigmark{animation:vbig 3.5s cubic-bezier(.22,.61,.36,1) both}
.vrun .arr-ui{animation:vui 3.5s cubic-bezier(.22,.61,.36,1) both}
.vdone .arr-video{opacity:0}
@keyframes vbig{0%{opacity:0;transform:translate(-50%,-50%) translateY(12px);letter-spacing:.04em}20%{opacity:0;transform:translate(-50%,-50%) translateY(12px);letter-spacing:.04em}42%{opacity:1;transform:translate(-50%,-50%);letter-spacing:0}64%{opacity:1;transform:translate(-50%,-50%) scale(1)}84%{opacity:0;transform:translate(-50%,-50%) translateY(-8px) scale(.94)}100%{opacity:0;transform:translate(-50%,-50%) translateY(-8px) scale(.94)}}
@keyframes vui{0%{opacity:0;transform:translateY(10px)}68%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.arr-video{display:none}.arr-bigmark{display:none}.arr-ui{animation:none !important;opacity:1 !important;transform:none !important}}
'''

def vhero(w=1440, h=860, mobile=False):
    s = H.hero(w, h, arrival=True, mobile=mobile)
    # the static hero becomes the clip's last frame, so the hand-off is pixel for pixel
    s = s.replace(f'/_blob/{H.HERO}', f'/_blob/{HERO_FINAL}', 1).replace('class="arr-photo" ', '', 1)
    # the CSS-drawn light (shade, glow, sweeps) goes: the clip carries the light now, with no flare discs
    s = re.sub(r'<div class="arr-shade".*?<div class="arr-scrim"', '<div class="arr-scrim"', s, count=1, flags=re.S)
    # top scrim, Sign in and the nav stay put and visible the whole time (no fade classes)
    s = s.replace('class="arr-scrim" ', '', 1).replace('class="arr-nav" ', '')
    # the new last frame puts the sun right behind the links: a soft local shade keeps them at 4.5:1 or better
    # (measured: Features 3.3:1 worst pixel with the top scrim alone, 4.8:1 with this), top scrim unchanged
    shade = ('<div aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 0; height: 110px; pointer-events: none; '
             f'background: radial-gradient(ellipse 30% 100% at {90 if mobile else 84}% 0%, rgba(16,36,29,0.30) 0%, rgba(16,36,29,0.26) 60%, rgba(16,36,29,0) 100%)"></div>')
    k = s.index('height: 96px; background: linear-gradient(180deg, rgba(23,37,31,0.45)')
    k = s.index('</div>', k) + 6
    s = s[:k] + shade + s[k:]
    srcs = (f'<source src="/_blob/{MP4S}" type="video/mp4"><source src="/_blob/{WEBM}" type="video/webm">' if mobile else
            f'<source src="/_blob/{WEBM}" type="video/webm"><source src="/_blob/{MP4}" type="video/mp4">')
    video = (f'<sc-if value="{{{{ showVideo }}}}" hint-placeholder-val="{{{{ true }}}}"><video class="arr-video" aria-hidden="true" muted autoplay playsinline preload="auto" poster="/_blob/{POSTER}" '
             f'style="object-position: {OBJPOS_M if mobile else OBJPOS}" onLoadedMetadata="{{{{ meta }}}}" onPlaying="{{{{ playing }}}}" onEnded="{{{{ ended }}}}" onError="{{{{ err }}}}">{srcs}</video></sc-if>')
    i = s.index('>', s.index('<img ')) + 1
    s = s[:i] + video + s[i:]
    # any pointer, wheel or key inside the hero skips to the end; nothing waits on the clip
    return s.replace('<section class="on-photo" ', '<section class="on-photo {{ cls }}" onPointerDown="{{ skip }}" onWheel="{{ skip }}" onKeyDown="{{ skip }}" ', 1)

def script(board=False):
    ctl = ''
    if board:
        ctl = '''
    replay: () => this.replay(),
    ret: () => this.still('ret'),
    rm: () => this.still('rm'),
    first: on('first') ? 'true' : 'false', firstBg: on('first') ? '#1F4A36' : 'transparent', firstFg: on('first') ? '#FAF7F0' : '#17251F',
    retP: on('ret') ? 'true' : 'false', retPBg: on('ret') ? '#1F4A36' : 'transparent', retPFg: on('ret') ? '#FAF7F0' : '#17251F',
    rmP: on('rm') ? 'true' : 'false', rmPBg: on('rm') ? '#1F4A36' : 'transparent', rmPFg: on('rm') ? '#FAF7F0' : '#17251F','''
    return ('''class Component extends DCLogic {
state = { phase: 'wait', mode: 'first' };
componentDidMount() {
  let rm = false, seen = false;
  try { rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { seen = window.localStorage.getItem('hortara-arrival-seen') === '1'; } catch (e) {}
  if (BOARD) seen = false;
  if (rm || seen) { this.setState({ phase: 'done', mode: rm ? 'rm' : 'ret' }); return; }
  this.arm();
}
componentWillUnmount() { clearTimeout(this.t); cancelAnimationFrame(this.raf); }
arm() { clearTimeout(this.t); this.t = setTimeout(() => { if (this.state.phase === 'wait') this.finish(); }, 900); }
finish() {
  this.running = false; clearTimeout(this.t); cancelAnimationFrame(this.raf);
  try { window.localStorage.setItem('hortara-arrival-seen', '1'); } catch (e) {}
  if (this.v) { try { this.v.pause(); } catch (e) {} }
  if (this.state.phase !== 'done') this.setState({ phase: 'done' });
}
ramp() {
  const v = this.v;
  if (!v || !this.running) return;
  const p = v.duration ? Math.min(1, v.currentTime / v.duration) : 0;
  v.playbackRate = R0 + (R1 - R0) * p;
  this.raf = requestAnimationFrame(() => this.ramp());
}
replay() {
  this.running = false; cancelAnimationFrame(this.raf);
  this.setState({ phase: 'wait', mode: 'first' });
  const v = this.v;
  if (v && v.isConnected) { try { v.currentTime = 0; v.playbackRate = R0; const pr = v.play(); if (pr && pr.catch) pr.catch(() => this.finish()); } catch (e) {} }
  this.arm();
}
still(m) { this.running = false; clearTimeout(this.t); cancelAnimationFrame(this.raf); this.setState({ phase: 'done', mode: m }); }
renderVals() {
  const s = this.state;
  const on = (m) => s.mode === m;
  return {
    cls: 'v' + s.phase,
    showVideo: s.mode === 'first',
    meta: (e) => { const v = e.currentTarget; this.v = v; v.muted = true; v.playbackRate = R0; if (this.state.phase === 'wait') { const pr = v.play(); if (pr && pr.catch) pr.catch(() => this.finish()); } },
    playing: (e) => {
      this.v = e.currentTarget;
      if (this.running || this.state.phase === 'done') return;
      clearTimeout(this.t); this.t = setTimeout(() => this.finish(), 4300);
      this.running = true; this.setState({ phase: 'run' }); this.ramp();
    },
    ended: () => this.finish(),
    err: () => this.finish(),
    skip: () => { if (this.state.phase !== 'done') this.finish(); },''' + ctl + '''
  };
}
}''').replace('BOARD', 'true' if board else 'false').replace('R0', str(R0)).replace('R1', str(R1)).replace('(R1 - R0)', f'({R1} - {R0})')

def arrival():
    ctl = lambda label, fn, pressed: (f'<button type="button" onClick="{{{{ {fn} }}}}" aria-pressed="{{{{ {pressed} }}}}" style="min-height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid {T["ink3"]}; '
                                      f'background: {{{{ {pressed}Bg }}}}; color: {{{{ {pressed}Fg }}}}; {fr(13, weight=500, lh=1)}; cursor: pointer">{label}</button>')
    controls = (f'<div style="display: flex; align-items: center; gap: 12px; height: 80px; padding: 0 56px; background: {T["cream"]}; border-top: 1px solid {T["rule"]}">'
                f'<span style="{eyebrow()}; margin-right: 12px">Storyboard controls</span>'
                + ctl('Play first visit (3.5 s)', 'replay', 'first') + ctl('Return visit: still hero', 'ret', 'retP') + ctl('Reduced motion', 'rm', 'rmP')
                + f'<span style="margin-left: auto; max-width: 520px; {fr(13, T["ink2"], 400, 1.4)}">Usable from the first frame. A click, key or scroll in the hero skips to the end; if the clip isn&#x27;t playing within 0.9 s the still hero shows.</span></div>')
    body = (f'<div style="width: 1440px; height: 940px; background: {P}; font-family: {FR}">{vhero()}{controls}</div>')
    return doc('M8 Stage 2: arrival, sunrise video (3.5 s)', 1440, 940, body, css=CSS, script=script(True))

def home_desktop():
    body = (f'<div style="width: 1440px; background: {P}; font-family: {FR}; color: {T["ink"]}">{vhero()}{H.how()}{s1.sources_s1()}{s1.closing_s1()}</div>')
    return doc('M8 Stage 2: home page, desktop (sunrise video)', 1440, 2900, body, css=CSS, script=script())

def home_mobile():
    body = (f'<div style="width: 390px; background: {P}; font-family: {FR}; color: {T["ink"]}">{vhero(390, 760, mobile=True)}{H.how(390, True)}{s1.sources_s1(True)}{s1.closing_s1(True)}</div>')
    return doc('M8 Stage 2: home page, phone (sunrise video)', 390, 3846, body, css=CSS, script=script())

if __name__ == '__main__':
    O = '/home/user/m8/out/project/'
    for n, f in [('M8-S2-Arrival-video', arrival), ('M8-S2-Home-desktop', home_desktop), ('M8-S2-Home-phone', home_mobile)]:
        open(O + n + '.dc.html', 'w').write(f()); print(n)
