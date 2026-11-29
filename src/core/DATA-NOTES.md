# Mission data provenance and limits

The 2026.1 schedule and its 191 city entries are original application content.
City-centre coordinates are hand-curated approximations for a fictional globe
experience. They are not a navigation dataset, address gazetteer or claim of
complete geographic coverage. The country/region labels serve browsing, not a
statement about boundaries or sovereignty. City stories are original fictional
dispatches; they do not make claims about regional traditions or current events.

Every city gets a two-minute delivery stop. Authored gift weights are derived from
a stable city-ID hash, do not represent populations, and sum to the planned total.
The schedule starts in Kiritimati, traverses the published route and ends at Pago
Pago before returning to the North Pole. UTC times are generated only from
explicit frozen 2026 offsets and stable ordering, so device timezone and browser
timezone database versions never alter the actual route or gift totals.

Timezone identifiers follow the [IANA Time Zone Database](https://www.iana.org/time-zones).
Frozen December 2026 UTC offsets were checked against Node 24.22.3 / ICU 78.3 /
tzdata 2026e, and the test suite validates every local arrival falls between
December 24 at 18:00 and December 25 at 06:00. Timezone laws can change; review
this data for each new season, never merely change the year in the constants.

The schedule includes these 2026 timezone changes, verified in the primary IANA
release announcements on November 29, 2026:

- Morocco: UTC+00 from September 20; Alberta: permanent UTC−06.
  [IANA 2026c announcement](https://lists.iana.org/hyperkitty/list/tz%40iana.org/thread/NVHSX2PAQIT44U5FCCEVNJJYXQMMTJSA/).
- British Columbia: permanent UTC−07.
  [IANA discussion and linked Order in Council](https://lists.iana.org/hyperkitty/list/tz%40iana.org/thread/IEZR4HYQXZTUMGRA7FEZJAKAOGFGOPIP/).
- Manitoba: permanent UTC−05.
  [IANA tz-announce release archive](https://lists.iana.org/hyperkitty/list/tz-announce%40iana.org/2026/10/).

The site formats city times with `Intl.DateTimeFormat`. Between December 23 and
December 28, it uses the published mission's frozen offsets for city times so
old browser timezone databases cannot display incorrect arrivals in recently
changed zones. Outside that narrow season window, browser IANA data handles local
formatting. The canonical arrival is always the published UTC timestamp. No
external geographic or tracking API is called at runtime, and no location
permission is required.
