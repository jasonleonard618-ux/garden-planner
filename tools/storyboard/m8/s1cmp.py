import json
from kit import *
from compare3 import pair
PAIRS = [
 pair('M8-S1C-Tokens', 'Tokens: Gate 1 vs Stage 1', 'M8-00-Tokens', 'M8-S1-Tokens', 1440, 4740, 5454,
      'New A0 section: forest band for header and title zones, paper working surfaces, two on-forest colours (mist #C9D6CC for secondary type, terraglow #EFA582 for one accent, 5.0:1), a hairline for forest, and square row pictures. Every Gate 1 token stays.', 'Previous M8 · Gate 1'),
 pair('M8-S1C-Home', 'Home / arrival: previous M8 vs Stage 1', 'M8-P1-Home-desktop', 'M8-S1-Home-desktop', 1440, 2900, 2900,
      'Hero, arrival and the 96 px top scrim behind How it works / Features / Sources / Sign in unchanged. Sources band moves from cream to deep forest; the closing band goes to ink #17251F so two greens never touch.', 'Previous M8 · Gate 2 polish'),
 pair('M8-S1C-Grow', 'Grow crop picks: previous M8 vs Stage 1', 'M8-P2r-Grow-desktop', 'M8-S1-Grow-desktop', 1440, 2050, 2125,
      'Header, step bar, title and lede sit on a deep forest band with paper type and a terraglow accent. Photos, the 2-column list, helper and perennial rows, Picked pills and the Your garden rail are unchanged; counts still follow the picks.', 'Previous M8 · R1'),
 pair('M8-S1C-Build', 'Build summary: previous M8 vs Stage 1', 'M8-P3r-Build-desktop', 'M8-S1-Build-desktop', 1440, 1330, 1598,
      'Forest band holds the header, the 01 to 05 sub-nav, title and lede. Each line (Beds, Soil, Paths, Water, Fence) has a 72 px square picture again, the same crops M7 used plus a new topsoil / tank-mix picture; Change swaps the picture with the pick. Soil line, Size and amount, the Excellent spec block, Plex Mono figures and the summary rail are kept. The R1 bed + fence pictures leave the rail, since the rows now carry them.', 'Previous M8 · R1'),
]
if __name__ == '__main__':
    for key, html, W, H in PAIRS:
        open(f'/home/user/m8/out/project/{key}.dc.html', 'w').write(html.replace('M8 Gate 2 · Field system carried over', 'M8 Stage 1 · richer direction'))
        print(key, W, H)
