"""Editorial constants for the v2 build.

These are presentation claims, not data: callsign era boundaries, the six
turning points, the four transmitter claims, and the short reference copy used
by placeholder pages.  Every message count is merged in from the CSVs at build
time; nothing numeric is typed here except dates that are themselves claims.
"""

from __future__ import annotations

import math

NAV = [
    {"key": "archive", "label": "Archive", "href": "archive/"},
    {"key": "station", "label": "Station", "href": "station/"},
    {"key": "sites", "label": "Sites", "href": "sites/"},
    {"key": "signals", "label": "Signals", "href": "signals/"},
    {"key": "data", "label": "Data", "href": "data/"},
    {"key": "about", "label": "About", "href": "about/"},
]

# Callsign eras.  Boundaries follow the archive's docs; the message counts are
# filled from the CSV in build.py.
ERAS = [
    {
        "name": "UZB-76",
        "name_ru": "УЗБ-76",
        "start": None,
        "end": "2010-09-07",
        "label": "to 7 Sep 2010",
        "long_label": "1970s – 7 September 2010",
    },
    {
        "name": "MDZhB",
        "name_ru": "МДЖБ",
        "start": "2010-09-07",
        "end": "2015-12-28",
        "label": "7 Sep 2010 – 28 Dec 2015",
        "long_label": "7 September 2010 – 28 December 2015",
    },
    {
        "name": "ZhUOZ",
        "name_ru": "ЖУОЗ",
        "start": "2015-12-28",
        "end": "2019-03-01",
        "label": "28 Dec 2015 – 1 Mar 2019",
        "long_label": "28 December 2015 – 1 March 2019",
    },
    {
        "name": "ANVF",
        "name_ru": "АНВФ",
        "start": "2019-03-01",
        "end": "2020-12-30",
        "label": "1 Mar 2019 – 30 Dec 2020",
        "long_label": "1 March 2019 – 30 December 2020",
    },
    {
        "name": "NZhTI",
        "name_ru": "НЖТИ",
        "start": "2020-12-30",
        "end": None,
        "label": "30 Dec 2020 – present",
        "long_label": "30 December 2020 – present",
        "current": True,
    },
]

# Six chronology items, exact copy from the IA deck (03-ia-content.md §3.8).
TURNING_POINTS = [
    {
        "date": "1997-12-24",
        "date_label": "24 Dec 1997",
        "title": "First well-documented voice message",
        "note": "18008 BROMAL 7427 9914, callsign UZB-76.",
        "mark": "confirmed",
    },
    {
        "date": "2010-09-07",
        "date_label": "7 Sep 2010",
        "title": "Callsign changes to MDZhB",
        "note": "The first of four changes in fifteen years.",
        "mark": "confirmed",
    },
    {
        "date": "2010-11",
        "date_label": "Nov 2010",
        "title": "The buzz lengthens",
        "note": "Tone grows to ~1.2 s; the “25 per minute” era ends.",
        "mark": "reported",
    },
    {
        "date": "2015-08-09",
        "date_label": "9 Aug 2015",
        "title": "Kerro Massiv dropped",
        "note": "The signal is re-attributed to Naro-Fominsk.",
        "mark": "reported",
    },
    {
        "date": "2022-01-04",
        "date_label": "4 Jan 2022",
        "title": "Pirate campaign",
        "note": "Marker variant, jamming and spectrogram images.",
        "mark": "reported",
    },
    {
        "date": "2026-03-14",
        "date_label": "14 Mar 2026",
        "title": "Marker changes again",
        "note": "Priyom reports a longer, steadier buzz; a period of ≈ 3.38 s is measured in October 2026.",
        "mark": "reported",
    },
]

# Home page doors, exact copy from 03-ia-content.md §3.5.
DOORS = [
    {
        "title": "The station",
        "text": "What UVB-76 is, the five callsigns it has used, and why nobody has confirmed what it is for.",
        "meta": "1970s → 2026",
        "href": "station/",
        "number": "01",
    },
    {
        "title": "The archive",
        "text": "Every logged message, searchable by word, date, callsign and era.",
        "meta": "3,026 messages",
        "href": "archive/",
        "number": "02",
    },
    {
        "title": "Transmitter sites",
        "text": "Four locations have been proposed. One has physical evidence. None is officially confirmed.",
        "meta": "4 sites · 3 evidence levels",
        "href": "sites/",
        "number": "03",
    },
    {
        "title": "Signals",
        "text": "Thirty-four things heard on 4625 kHz, from the marker to pirate jamming.",
        "meta": "34 types · 7 families",
        "href": "signals/",
        "number": "04",
    },
]

SEARCH_CHIPS = [
    {"label": "BROMAL", "q": "BROMAL"},
    {"label": "КРОТОВИСТ", "q": "КРОТОВИСТ"},
    {"label": "2024-12-11", "q": "2024-12-11"},
    {"label": "\"open microphone\"", "q": "\"open microphone\""},
    {"label": "NZhTI test", "q": "NZhTI test"},
]

# ---------------------------------------------------------------------------
# Transmitter sites — the full eight-claim dataset (04-sites.json, 2026-12-07)
# ---------------------------------------------------------------------------

SITE_CLAIMS = [{'id': 'povarovo',
  'name': 'Povarovo',
  'name_local': 'Поварово',
  'aliases': ['143rd Communication Hub', 'Povarovo transmitter site', 'voyenni gorodok near Lozhki'],
  'unit': "143rd Communication Hub (Priyom; repeated by the archive). UDXF's catalogue lists the same facility "
          "as '1st Comm. Hub'.",
  'settlement': 'near the village of Lozhki, between Zelenograd and Solnechnogorsk',
  'region': 'Moscow Oblast',
  'country': 'Russia',
  'role': 'Main transmitter site until September 2010; abandoned after the move.',
  'group': 'core',
  'card_order': 1,
  'status': 'documented',
  'status_sentence': 'Physical evidence: the abandoned compound exists, has been entered and photographed, and '
                     'military HF equipment and logbooks were recovered there.',
  'claim': 'That the abandoned military compound near Lozhki, northwest of Moscow, housed the 4625 kHz '
           'transmitter until September 2010.',
  'claim_detail': "Wired's 2011 feature describes 'a lonely rusted tower in a forest north of Moscow' and says "
                  "the signal was 'said to emanate' from the grounds of a voyenni gorodok near Povarovo. In "
                  '2011 urban explorers entered the abandoned compound and found discarded radio equipment and '
                  'logbooks; RT visited the same year. German Wikipedia lists the plant left behind as '
                  'Molniya-2M (PKM-15) and Molniya-3 (PKM-20) transmitters, a Viaz-M2 reserve and VGDSh '
                  'horizontal dipoles at about 20 m.',
  'evidence': [{'type': 'physical_site_visit',
                'strength': 'strong',
                'text': 'Urban explorers entered the abandoned compound in 2011, photographed transmitter '
                        'halls, antennas and discarded equipment, and recovered logbooks.',
                'source_ids': ['wired2011', 'wired2025']},
               {'type': 'equipment_remains',
                'strength': 'moderate',
                'text': 'Molniya-2M/3 transmitters, a Viaz-M2 reserve and VGDSh dipoles at ~20 m are '
                        'identified from site photographs and explorer reports; there is no official '
                        'inventory.',
                'source_ids': ['dewiki']},
               {'type': 'document_claim',
                'strength': 'weak',
                'text': 'A recovered radio log is said to confirm 4625 kHz operation. It has not been '
                        'independently authenticated or published in full.',
                'source_ids': ['wired2011', 'enwiki']},
               {'type': 'press_report',
                'strength': 'moderate',
                'text': 'Wired reported the site in 2011 and revisited it in 2025; RT visited in 2011.',
                'source_ids': ['wired2011', 'wired2025']},
               {'type': 'site_catalogue',
                'strength': 'moderate',
                'text': "UDXF's 2011 survey lists 'Radio Site Povarovo' as 'The Buzzer site until 2010' at "
                        '56N5 37E6.',
                'source_ids': ['udxf']}],
  'limits': 'No official document names the site, and English Wikipedia flags the explorer-log claim as '
            'needing a better source. The abandonment and the equipment are strong; the link to 4625 kHz rests '
            'on testimony.',
  'coordinates': {'lat': 56.08333,
                  'lon': 37.11028,
                  'dms': '56°05′00″N 37°06′37″E',
                  'source_id': 'enwiki',
                  'precision': '1 arcsecond as printed (~31 m), but the three published variants span ~1.3 km '
                               'east-west; treat the site as +/-0.7 km, not +/-30 m.',
                  'uncertainty_km': 0.7,
                  'status': 'published',
                  'variants': [{'lat': 56.08333,
                                'lon': 37.11028,
                                'dms': '56°05′00″N 37°06′37″E',
                                'source_id': 'enwiki',
                                'delta_km': 0.0},
                               {'lat': 56.0833,
                                'lon': 37.1,
                                'dms': '56°05′00″N 37°06′00″E',
                                'source_id': 'udxf',
                                'delta_km': 0.63},
                               {'lat': 56.08261,
                                'lon': 37.09,
                                'dms': '56°04′57″N 37°05′24″E',
                                'source_id': 'dewiki',
                                'delta_km': 1.26},
                               {'lat': 56.08278,
                                'lon': 37.08944,
                                'dms': '56°04′58″N 37°05′22″E',
                                'source_id': 'hfuwiki',
                                'delta_km': 1.29}],
                  'note': 'German Wikipedia prints both 37.09 and 37.11 in the same article; English Wikipedia '
                          'and HFUnderground split the difference at about 1.3 km. UDXF sits between them at '
                          '0.1 arcminute precision.'},
  'active_period': {'from': None,
                    'to': '2010-09',
                    'note': 'Abandoned after the September 2010 move; largely empty when explorers arrived in '
                            '2011.'},
  'first_reported': {'date': '1997',
                     'precision': 'year',
                     'source_id': 'enwiki',
                     'note': 'Wikipedia ties public knowledge of the location to the first known voice '
                             'broadcast of 1997.'},
  'last_reported': {'date': '2025-08-25',
                    'precision': 'day',
                    'source_id': 'wired2025',
                    'note': "Wired's follow-up restates the 2011 visit; no later source reports equipment "
                            'still present.'},
  'confidence': {'level': 'high',
                 'site_exists': 'high',
                 'uvb76_role': 'medium',
                 'coordinates': 'medium',
                 'rationale': 'The place and its abandonment are beyond doubt. That the 4625 kHz transmitter '
                              'sat inside it is strongly indicated but never officially confirmed and never '
                              'independently audited.'},
  'map': {'plottable': True, 'cluster': 'moscow', 'marker': 'povarovo'},
  'source_ids': ['enwiki', 'dewiki', 'hfuwiki', 'udxf', 'wired2011', 'wired2025', 'priyom'],
  'source_urls': ['https://en.wikipedia.org/wiki/UVB-76',
                  'https://de.wikipedia.org/wiki/The_Buzzer',
                  'https://hfunderground.com/wiki/index.php/UVB-76_(The_Buzzer)',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf',
                  'https://www.wired.com/2011/09/ff-uvb76/',
                  'https://www.wired.com/story/uvb-76-russia-us-nuclear-fears/',
                  'https://priyom.org/military-stations/russia/the-buzzer'],
  'notes': "Still the archive's strongest site and still not official. If the page shows one filled marker, it "
           'is this one.'},
 {'id': 'kerro-massiv',
  'name': 'Kerro Massiv',
  'name_local': 'Керро',
  'aliases': ['60th Communication Hub "Irtysh"', 'Irtysh', 'Kerro'],
  'unit': '60th Communication Hub ("Irtysh") per Priyom.',
  'settlement': 'Kerro settlement area, near Agalatovo',
  'region': 'Leningrad Oblast',
  'country': 'Russia',
  'role': 'Reported main transmitter site, September 2010 to 9 August 2015; still listed as a transmitter '
          'site, later described as disabled.',
  'group': 'core',
  'card_order': 2,
  'status': 'reported',
  'status_sentence': 'Monitor direction-finding plus a first-hand site visit in 2014; no official confirmation '
                     'and no independent engineering evidence.',
  'claim': 'That the 4625 kHz signal was transmitted from a military HF site at Kerro, Leningrad Oblast, '
           'between September 2010 and August 2015.',
  'claim_detail': "English Wikipedia places the post-2010 transmitter 'near the village of Kerro Massiv' at "
                  '60°18′40.73″N 30°16′45.06″E. On 18 May 2014 a Priyom member visited a site at 60°18′40.1″N '
                  '30°16′40.5″E, photographed the gate, compound and hub building, published an antenna '
                  'diagram, and received 4625 kHz at the gate. Priyom says the audio is fed to this and other '
                  'sites by R-414S radio relay from the 60th Communication Hub in St Petersburg, and that '
                  'multiple VGDSh antennas radiate the signal.',
  'evidence': [{'type': 'monitor_site_visit',
                'strength': 'strong',
                'text': 'A Priyom member visited on 18 May 2014, photographed the front gate, side view, '
                        'antennas and hub building, and received 4625 kHz at the gate on a Degen 1103 with the '
                        'antenna collapsed.',
                'source_ids': ['priyom2014']},
               {'type': 'monitor_direction_finding',
                'strength': 'moderate',
                'text': 'The September 2010 move was tracked by monitor direction-finding; English Wikipedia '
                        'places the new transmitter at the Kerro coordinates.',
                'source_ids': ['enwiki', 'priyomfaq']},
               {'type': 'press_report',
                'strength': 'moderate',
                'text': 'BBC Russian (2017) opens at rusted gates, radio towers and abandoned buildings on the '
                        'isthmus between Lake Ladoga and the Gulf of Finland, where many believe one of the '
                        'transmitters was.',
                'source_ids': ['bbc2017']},
               {'type': 'site_catalogue',
                'strength': 'moderate',
                'text': 'UDXF lists an Agalatovo radio site at 60N18.7 30E16.7 (No. 171), 63 m from the '
                        'visited Kerro point.',
                'source_ids': ['udxf']},
               {'type': 'monitor_report',
                'strength': 'moderate',
                'text': "Priyom identifies the site as the 60th Communication Hub 'Irtysh' and publishes an "
                        'antenna diagram and reception video from the gate.',
                'source_ids': ['priyom', 'priyom2014']}],
  'limits': 'A visit proves a military HF site exists and that 4625 kHz could be heard at its gate; it does '
            "not prove which transmitter inside was live. Priyom's August 2015 post says the Buzzer was no "
            'longer transmitted from Kerro, yet a September 2023 log still calls Kerro a (disabled) '
            'transmitter site.',
  'coordinates': {'lat': 60.31114,
                  'lon': 30.27792,
                  'dms': '60°18′40.1″N 30°16′40.5″E',
                  'source_id': 'priyom2014',
                  'precision': '1 arcsecond as printed (~31 m); the three variants sit within ~75 m, so +/-50 '
                               'm for the compound, not for a specific antenna.',
                  'uncertainty_km': 0.05,
                  'status': 'published',
                  'variants': [{'lat': 60.31114,
                                'lon': 30.27792,
                                'dms': '60°18′40.1″N 30°16′40.5″E',
                                'source_id': 'priyom2014',
                                'delta_km': 0.0},
                               {'lat': 60.31131,
                                'lon': 30.27918,
                                'dms': '60°18′40.73″N 30°16′45.06″E',
                                'source_id': 'enwiki',
                                'delta_km': 0.07},
                               {'lat': 60.31167,
                                'lon': 30.27833,
                                'dms': '60°18′42″N 30°16′42″E',
                                'source_id': 'udxf',
                                'delta_km': 0.06}],
                  'note': "The archive's 60.311 / 30.279 is the English Wikipedia variant, 72 m east of the "
                          'visited point.'},
  'active_period': {'from': '2010-09',
                    'to': '2015-08-09',
                    'note': 'Main reported site for that period; a 2023 Priyom log still refers to the '
                            "'disabled Kerro tx site'."},
  'first_reported': {'date': '2010-09',
                     'precision': 'month',
                     'source_id': 'enwiki',
                     'note': 'Reported as the destination of the September 2010 move.'},
  'last_reported': {'date': '2026-12-07',
                    'precision': 'day',
                    'source_id': 'priyom',
                    'note': "Priyom's live station page still lists the 60th Communication Hub ('Irtysh') "
                            'among identified transmitter sites.'},
  'confidence': {'level': 'medium-high',
                 'site_exists': 'high',
                 'uvb76_role': 'medium-high',
                 'coordinates': 'high',
                 'rationale': 'The best-evidenced post-2010 site: a dated visit, photographs, an antenna '
                              'diagram and an independent site catalogue at the same point. It is still a '
                              'monitor claim, not an official record.'},
  'map': {'plottable': True, 'cluster': 'spb', 'marker': 'kerro'},
  'source_ids': ['enwiki', 'priyom', 'priyom2014', 'priyom2015', 'priyomfaq', 'udxf', 'bbc2017', 'sigidwiki'],
  'source_urls': ['https://en.wikipedia.org/wiki/UVB-76',
                  'https://priyom.org/military-stations/russia/the-buzzer',
                  'https://priyom.org/blog/real-buzzer-site-found!',
                  'https://priyom.org/blog/buzzer-is-not-transmitted-from-kerro-anymore,-new-military-marker-on-4525-usb',
                  'https://priyom.org/military-stations/russia/the-buzzer/other-information/faq',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf',
                  'https://www.bbc.com/russian/vert-fut-40827447',
                  'https://www.sigidwiki.com/wiki/The_Buzzer_(ZhUOZ_MDZhB_UZB76)'],
  'notes': 'Coordinates and photographs make this the most concrete post-2010 claim, yet the archive ranks '
           "Naro-Fominsk as the 'current best-supported' site. Both are monitor claims; Kerro has the stronger "
           'physical trace.'},
 {'id': 'naro-fominsk',
  'name': 'Naro-Fominsk',
  'name_local': 'Наро-Фоминск',
  'aliases': ['69th Communication Hub "Iskra"', 'Iskra'],
  'unit': '69th Communication Hub ("Iskra") per Priyom.',
  'settlement': 'near Naro-Fominsk',
  'region': 'Moscow Oblast',
  'country': 'Russia',
  'role': 'Reported main transmitter site from 9 August 2015 to the present.',
  'group': 'core',
  'card_order': 3,
  'status': 'reported',
  'status_sentence': 'A monitor fix announced in 2014 and repeated by secondary sites; no visit, photographs '
                     'or official record.',
  'claim': 'That since 9 August 2015 the Buzzer has been broadcast from the 69th Communication Hub at '
           'Naro-Fominsk, southwest of Moscow.',
  'claim_detail': "In May 2014 Priyom reported that a second transmitter location had been 'found': 55°25′35″N "
                  '36°42′33″E, the 69th Communication Hub. On 9 August 2015 it reported that the Buzzer was '
                  '\'not transmitted from the Kerro transmitter site ("Irtysh") anymore\' and \'appears to be '
                  "broadcast only from the 69th Communication Hub in Naro Fominsk'. English Wikipedia repeats "
                  "the 2015 conclusion and names the 69th Hub. The archive's own logs distinguish the two "
                  "transmitters: a 2014-08-03 entry notes 'huge signal deviations on Naro-Fominsk site while "
                  "ok on Kerro'.",
  'evidence': [{'type': 'monitor_direction_finding',
                'strength': 'moderate',
                'text': 'Priyom announced the second location in May 2014 with the coordinate 55°25′35″N '
                        '36°42′33″E and the 69th Communication Hub.',
                'source_ids': ['priyom2014']},
               {'type': 'broadcast_origin_change',
                'strength': 'moderate',
                'text': "Priyom, August 2015: the Buzzer is 'not transmitted from the Kerro transmitter site "
                        '("Irtysh") anymore\' and \'appears to be broadcast only from the 69th Communication '
                        "Hub in Naro Fominsk'.",
                'source_ids': ['priyom2015']},
               {'type': 'encyclopedic',
                'strength': 'weak',
                'text': "Sigidwiki says the site is 'claimed to be located at Naro-Fominsk... where the 69th "
                        "communications center is located'; English Wikipedia says the Buzzer 'appears to be "
                        "broadcast only from the 69th Communication Hub in Naro-Fominsk'.",
                'source_ids': ['sigidwiki', 'enwiki']},
               {'type': 'site_catalogue',
                'strength': 'conflicting',
                'text': 'UDXF lists two Naro-Fominsk radio sites of the 70th Separate Radio Technical Radar '
                        'Brigade at 55N19.6 36E48.5 and 55N22.2 36E43.6, which are 6.4 km and 12.7 km from the '
                        'Priyom point and belong to a different unit.',
                'source_ids': ['udxf']}],
  'limits': 'No site visit, no photographs, no official record. The coordinate is a monitor fix repeated '
            "between sites (Sigidwiki uses 'claimed'). UDXF's Naro-Fominsk entries belong to a radar brigade "
            'and sit 6-13 km away, so they neither confirm nor refute the 69th Hub point.',
  'coordinates': {'lat': 55.42639,
                  'lon': 36.70917,
                  'dms': '55°25′35″N 36°42′33″E',
                  'source_id': 'priyom2014',
                  'precision': '1 arcsecond as printed (~31 m); no independent verification, and alternative '
                               'Naro-Fominsk military sites are 6-13 km away.',
                  'uncertainty_km': 0.5,
                  'status': 'published',
                  'variants': [{'lat': 55.42639,
                                'lon': 36.70917,
                                'dms': '55°25′35″N 36°42′33″E',
                                'source_id': 'priyom2014',
                                'delta_km': 0.0},
                               {'lat': 55.43,
                                'lon': 36.71,
                                'dms': '55°25′48″N 36°42′36″E',
                                'source_id': 'dewiki',
                                'delta_km': 0.41}],
                  'note': "German Wikipedia's 55.43 / 36.71 is the same point rounded. Sigidwiki and "
                          "derivative sites repeat Priyom's figures."},
  'active_period': {'from': '2015-08-09',
                    'to': None,
                    'note': 'Reported sole/main site from 2015; the 69th Hub was already named as a second '
                            'location in 2014.'},
  'first_reported': {'date': '2014-05-18',
                     'precision': 'day',
                     'source_id': 'priyom2014',
                     'note': 'First dated public source with this coordinate.'},
  'last_reported': {'date': '2026-12-07',
                    'precision': 'day',
                    'source_id': 'priyom',
                    'note': 'Still listed among identified transmitter sites.'},
  'confidence': {'level': 'medium',
                 'site_exists': 'high',
                 'uvb76_role': 'medium',
                 'coordinates': 'low',
                 'rationale': 'A real military hub certainly exists at Naro-Fominsk; that 4625 kHz originates '
                              "there rests on one monitor network's fix, repeated by secondary sources, with "
                              'no visit.'},
  'map': {'plottable': True, 'cluster': 'moscow', 'marker': 'naro'},
  'source_ids': ['enwiki', 'dewiki', 'priyom', 'priyom2014', 'priyom2015', 'sigidwiki', 'udxf'],
  'source_urls': ['https://en.wikipedia.org/wiki/UVB-76',
                  'https://de.wikipedia.org/wiki/The_Buzzer',
                  'https://priyom.org/military-stations/russia/the-buzzer',
                  'https://priyom.org/blog/real-buzzer-site-found!',
                  'https://priyom.org/blog/buzzer-is-not-transmitted-from-kerro-anymore,-new-military-marker-on-4525-usb',
                  'https://www.sigidwiki.com/wiki/The_Buzzer_(ZhUOZ_MDZhB_UZB76)',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf'],
  'notes': "Sources quote 'about 80 km' from Moscow; straight-line from the Kremlin is about 68 km. Distances "
           'should say which point they measure from.'},
 {'id': 'ozhigovo',
  'name': 'Ozhigovo',
  'name_local': 'Ожигово',
  'aliases': [],
  'unit': None,
  'settlement': 'village and rail platform, Troitsky Administrative Okrug',
  'region': 'Moscow (federal city); Naro-Fominsk district before 2012',
  'country': 'Russia',
  'role': 'Name in circulation only; no documented 4625 kHz installation.',
  'group': 'core',
  'card_order': 4,
  'status': 'unverified',
  'status_sentence': 'A proximity inference: the village sits near the Naro-Fominsk hub, and no reviewed '
                     'source places a transmitter in it.',
  'claim': 'That a UVB-76 transmitter may be at or near Ozhigovo because the village lies close to the '
           'Naro-Fominsk/69th Hub area.',
  'claim_detail': 'Ozhigovo is a village and rail platform 11.7 km east-northeast of the Priyom/Sigidwiki '
                  'Naro-Fominsk coordinate, in Troitsky Administrative Okrug; before 2012 it belonged to '
                  "Naro-Fominsk district. That proximity is the entire claim. Russian Wikipedia's article "
                  'covers the village, its railway platform and bus service, and contains no military or radio '
                  'content.',
  'evidence': [{'type': 'proximity_inference',
                'strength': 'weak',
                'text': 'The village is 11.7 km east-northeast of the published Naro-Fominsk coordinate, '
                        'computed from the two published points.',
                'source_ids': ['ruwiki', 'priyom2014']},
               {'type': 'site_catalogue_absence',
                'strength': 'moderate',
                'text': "UDXF's 2011 survey of Russian military radio sites lists two Naro-Fominsk sites and "
                        'no Ozhigovo site.',
                'source_ids': ['udxf']},
               {'type': 'encyclopedic',
                'strength': 'moderate',
                'text': 'Russian Wikipedia describes only a village and rail platform, part of Naro-Fominsk '
                        'district before 2012.',
                'source_ids': ['ruwiki']}],
  'limits': 'No source reviewed documents a 4625 kHz installation in the village. The archive itself labels it '
            "an 'unverified proximity claim', and it should not sit in the same visual tier as Povarovo.",
  'coordinates': {'lat': 55.46083,
                  'lon': 36.88472,
                  'dms': '55°27′39″N 36°53′05″E',
                  'source_id': 'ruwiki',
                  'precision': '1 arcsecond for the village centroid. There is no transmitter coordinate to be '
                               'precise about.',
                  'uncertainty_km': None,
                  'status': 'village_centroid',
                  'variants': [],
                  'note': 'Village centre, not a transmitter position. Do not draw it as a facility.'},
  'active_period': {'from': None, 'to': None, 'note': 'No active period; no dated transmitter claim exists.'},
  'first_reported': {'date': None,
                     'precision': None,
                     'source_id': None,
                     'note': 'Undated. Appears in aggregated site discussions with no first source '
                             'identified.'},
  'last_reported': {'date': None, 'precision': None, 'source_id': None, 'note': 'No dated source.'},
  'confidence': {'level': 'low',
                 'site_exists': 'high',
                 'uvb76_role': 'none',
                 'coordinates': 'none',
                 'rationale': 'The village exists and its coordinate is solid. The UVB-76 claim has no '
                              'supporting source in the archive or in the cited primary material.'},
  'map': {'plottable': True, 'cluster': 'moscow', 'marker': 'ozhigovo'},
  'source_ids': ['ruwiki', 'udxf', 'priyom', 'priyom2014'],
  'source_urls': ['https://ru.wikipedia.org/wiki/%D0%9E%D0%B6%D0%B8%D0%B3%D0%BE%D0%B2%D0%BE_(%D0%B4%D0%B5%D1%80%D0%B5%D0%B2%D0%BD%D1%8F,_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0)',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf',
                  'https://priyom.org/military-stations/russia/the-buzzer',
                  'https://priyom.org/blog/real-buzzer-site-found!'],
  'notes': 'Include it, but as a cautionary card: this is what an unverified proximity claim looks like next '
           'to a real site.'},
 {'id': 'agalatovo',
  'name': 'Agalatovo / Sudak Hub',
  'name_local': 'Агалатово',
  'aliases': ['Sudak Communication Hub', '60th Communication Hub "Vulkan"', 'Vulkan'],
  'unit': "Priyom's body text calls it the Sudak Communication Hub ('Agalatovo'); its infobox calls it the "
          "60th Communication Hub 'Vulkan'. UDXF assigns the Agalatovo radio site to the 132nd Territorial "
          'Communications Brigade.',
  'settlement': 'Agalatovo, near the Kerro transmitter site',
  'region': 'Leningrad Oblast',
  'country': 'Russia',
  'role': 'Reported control hub; its coordinates coincide with the Kerro transmitter site.',
  'group': 'control',
  'card_order': 5,
  'status': 'reported',
  'status_sentence': 'Named repeatedly by Priyom as the control point, but the naming and the exact location '
                     'are unresolved.',
  'claim': 'That the Buzzer network is controlled from the Sudak Communication Hub at Agalatovo, and/or from '
           "the 60th Communication Hub 'Vulkan' in St Petersburg.",
  'claim_detail': "Priyom's station page says the Buzzer is 'controlled from the Sudak Communication Hub "
                  '("Agalatovo")\'; its infobox says \'Controlled from Saint Petersburg (60th Communication '
                  'Hub "Vulkan")\'. The 2014 site report adds that the audio is fed to the shortwave site '
                  "'using R-414S radio relay/phone lines directly from St Petersburg's 60th Communication Hub "
                  "(codename Vulkan...) on Palace Square'. UDXF lists an Agalatovo radio site at 60N18.7 "
                  '30E16.7.',
  'evidence': [{'type': 'control_claim',
                'strength': 'moderate',
                'text': "Priyom names the Sudak Communication Hub ('Agalatovo') as the control point and, in "
                        "its infobox, the 60th Communication Hub 'Vulkan' in St Petersburg.",
                'source_ids': ['priyom']},
               {'type': 'monitor_site_visit',
                'strength': 'moderate',
                'text': 'The 2014 site report says the Buzzer source is fed to the shortwave site by R-414S '
                        'radio relay from the 60th Communication Hub on Palace Square.',
                'source_ids': ['priyom2014']},
               {'type': 'site_catalogue',
                'strength': 'moderate',
                'text': 'UDXF lists an Agalatovo radio site (No. 171) of the 132nd Territorial Communications '
                        'Brigade at 60N18.7 30E16.7.',
                'source_ids': ['udxf']}],
  'limits': 'Three names (Sudak, Vulkan, 60th Hub) and two locations (Palace Square in central St Petersburg, '
            'and the Agalatovo site about 42 km north of it) are in play. The archive already calls this a '
            "'reported control point' with unresolved naming.",
  'coordinates': {'lat': 60.31167,
                  'lon': 30.27833,
                  'dms': '60°18′42″N 30°16′42″E',
                  'source_id': 'udxf',
                  'precision': '0.1 arcminute as printed (~185 m); the point coincides with the Kerro '
                               'transmitter marker within 63 m.',
                  'uncertainty_km': 0.19,
                  'status': 'published',
                  'variants': [{'lat': 60.31167,
                                'lon': 30.27833,
                                'dms': '60°18′42″N 30°16′42″E',
                                'source_id': 'udxf',
                                'delta_km': 0.0}],
                  'note': 'This is the radio-site coordinate, not a control-room coordinate. Palace Square, '
                          'where Priyom says the feed originates, is about 42 km south.'},
  'active_period': {'from': None, 'to': None, 'note': "Current in Priyom's description; no dated start."},
  'first_reported': {'date': None,
                     'precision': None,
                     'source_id': 'priyom',
                     'note': "Undated on Priyom's page; the 2014 blog is the first dated source describing the "
                             'Palace Square feed.'},
  'last_reported': {'date': '2026-12-07',
                    'precision': 'day',
                    'source_id': 'priyom',
                    'note': 'Still described as the control point.'},
  'confidence': {'level': 'medium',
                 'site_exists': 'high',
                 'uvb76_role': 'medium',
                 'coordinates': 'medium',
                 'rationale': "The hub exists and is named consistently as a control node. Whether 'Agalatovo' "
                              'is the control room, the transmitter site or both is unresolved.'},
  'map': {'plottable': True, 'cluster': 'spb', 'marker': 'agalatovo'},
  'source_ids': ['priyom', 'priyom2014', 'priyomfaq', 'udxf'],
  'source_urls': ['https://priyom.org/military-stations/russia/the-buzzer',
                  'https://priyom.org/blog/real-buzzer-site-found!',
                  'https://priyom.org/military-stations/russia/the-buzzer/other-information/faq',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf'],
  'notes': 'Same coordinates as Kerro within 63 m. Draw one marker with two labels, not two markers, otherwise '
           'the diagram implies two facilities where the evidence shows one.'},
 {'id': 'pskov',
  'name': 'Pskov',
  'name_local': 'Псков',
  'aliases': [],
  'unit': None,
  'settlement': 'Pskov city / Pskov Oblast (region only)',
  'region': 'Pskov Oblast',
  'country': 'Russia',
  'role': 'Early direction-finding estimate after the 2010 move; superseded.',
  'group': 'peripheral',
  'card_order': 6,
  'status': 'unverified',
  'status_sentence': 'A 2011 direction-finding estimate at regional resolution, later displaced by the Kerro '
                     'site; no coordinates ever published.',
  'claim': 'That after the September 2010 move the signal came from near Pskov, close to the Estonian border.',
  'claim_detail': "Wired's 2011 feature quotes monitor 'JM', who 'helped trace its rough location to near the "
                  "town of Pskov, close to Russia's border with Estonia. But no one has been able to "
                  "triangulate exactly where the broadcast is.' Meduza still listed the Moscow, Leningrad or "
                  'Pskov region as possibilities in December 2024.',
  'evidence': [{'type': 'monitor_direction_finding',
                'strength': 'weak',
                'text': "Wired 2011: a rough fix 'near the town of Pskov', with the explicit caveat that "
                        'nobody could triangulate the exact location.',
                'source_ids': ['wired2011']},
               {'type': 'press_report',
                'strength': 'weak',
                'text': "Meduza (2024): the station is 'thought to be operated by the Russian military from "
                        'either the Moscow, Leningrad, or Pskov region, though this has never been officially '
                        "confirmed'.",
                'source_ids': ['meduza']}],
  'limits': 'No coordinates were ever published. The 2014 Priyom visit puts the northern transmitter at '
            'Kerro/Agalatovo, about 299 km north of Pskov. Pskov survives in press summaries as a region, not '
            'a site.',
  'coordinates': {'lat': None,
                  'lon': None,
                  'dms': None,
                  'source_id': None,
                  'precision': 'None published: no site coordinate exists.',
                  'uncertainty_km': None,
                  'status': 'none',
                  'variants': [],
                  'note': 'Only a region was ever named.'},
  'active_period': {'from': '2010-09',
                    'to': '2014-05',
                    'note': 'Superseded in practice by the Kerro site visit.'},
  'first_reported': {'date': '2011',
                     'precision': 'year',
                     'source_id': 'wired2011',
                     'note': "Wired's 2011 feature."},
  'last_reported': {'date': '2024-12-17',
                    'precision': 'day',
                    'source_id': 'meduza',
                    'note': 'Still named as one of three possible regions.'},
  'confidence': {'level': 'low',
                 'site_exists': None,
                 'uvb76_role': 'low',
                 'coordinates': 'none',
                 'rationale': 'A single early DF estimate at regional resolution, contradicted in location by '
                              'later site work.'},
  'map': {'plottable': False, 'cluster': None, 'marker': None},
  'source_ids': ['wired2011', 'meduza'],
  'source_urls': ['https://www.wired.com/2011/09/ff-uvb76/',
                  'https://meduza.io/en/feature/2024/12/17/stay-tuned'],
  'notes': "Do not plot. If a regional reference is wanted, label it 'Pskov Oblast (region only, no site)'."},
 {'id': 'voronezh',
  'name': 'Voronezh',
  'name_local': 'Воронеж',
  'aliases': [],
  'unit': None,
  'settlement': 'Voronezh (city named only)',
  'region': 'Voronezh Oblast',
  'country': 'Russia',
  'role': 'Single-mention broadcast centre; no supporting detail.',
  'group': 'peripheral',
  'card_order': 7,
  'status': 'unverified',
  'status_sentence': 'One editorial footnote, no coordinates, no unit, no date.',
  'claim': 'That a broadcast centre for the network is in Voronezh.',
  'claim_detail': "BBC Russian's editorial footnote lists the 69th and 60th communication hubs as transmitting "
                  "centres, then adds that there is 'also data that the broadcast centres are in Voronezh, "
                  "Pskov and the settlement of Bugry, Leningrad Oblast'. No further attribution is given.",
  'evidence': [{'type': 'single_source_press',
                'strength': 'weak',
                'text': 'BBC Russian footnote naming Voronezh, Pskov and Bugry as possible broadcast centres.',
                'source_ids': ['bbc2017']}],
  'limits': "No coordinates, unit or date. UDXF's only 'Voronezh' entry is a Voronezh-type early-warning radar "
            'at Garbolovo, Leningrad Oblast, a different thing entirely.',
  'coordinates': {'lat': None,
                  'lon': None,
                  'dms': None,
                  'source_id': None,
                  'precision': 'None published.',
                  'uncertainty_km': None,
                  'status': 'none',
                  'variants': [],
                  'note': 'City named without any site reference.'},
  'active_period': {'from': None, 'to': None, 'note': 'No dated claim.'},
  'first_reported': {'date': None,
                     'precision': None,
                     'source_id': 'bbc2017',
                     'note': 'Undated beyond the 2017 BBC feature.'},
  'last_reported': {'date': '2017-08-04',
                    'precision': 'day',
                    'source_id': 'bbc2017',
                    'note': 'Single mention.'},
  'confidence': {'level': 'low',
                 'site_exists': None,
                 'uvb76_role': 'low',
                 'coordinates': 'none',
                 'rationale': 'One unattributed press mention.'},
  'map': {'plottable': False, 'cluster': None, 'marker': None},
  'source_ids': ['bbc2017', 'udxf'],
  'source_urls': ['https://www.bbc.com/russian/vert-fut-40827447',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf'],
  'notes': 'List in the other-names table only.'},
 {'id': 'bugry',
  'name': 'Bugry',
  'name_local': 'Бугры',
  'aliases': [],
  'unit': 'UDXF: radio site No. 181 of the 146th Special Design Radio Technical Brigade.',
  'settlement': 'Bugry settlement',
  'region': 'Leningrad Oblast',
  'country': 'Russia',
  'role': 'Military radio site; a UVB-76 role is a single press mention.',
  'group': 'peripheral',
  'card_order': 8,
  'status': 'unverified',
  'status_sentence': 'A documented military radio site with a single press mention linking it to the network, '
                     'and no transmitter evidence.',
  'claim': 'That a broadcast centre for the network is at Bugry, Leningrad Oblast.',
  'claim_detail': "Named only in BBC Russian's editorial footnote alongside Voronezh and Pskov. UDXF "
                  'independently lists a radio site at Bugry (No. 181) of the 146th Special Design Radio '
                  'Technical Brigade at 60N4.3 30E23.4, 27 km from the Kerro/Agalatovo site.',
  'evidence': [{'type': 'single_source_press',
                'strength': 'weak',
                'text': 'BBC Russian footnote naming Bugry as a possible broadcast centre.',
                'source_ids': ['bbc2017']},
               {'type': 'site_catalogue',
                'strength': 'moderate',
                'text': 'UDXF lists a radio site at Bugry (No. 181), 60N4.3 30E23.4. The catalogue entry says '
                        'nothing about 4625 kHz.',
                'source_ids': ['udxf']}],
  'limits': 'The catalogue entry documents a military radio site, not a Buzzer transmitter. The only link to '
            'UVB-76 is the footnote.',
  'coordinates': {'lat': 60.07167,
                  'lon': 30.39,
                  'dms': '60°04′18″N 30°23′24″E',
                  'source_id': 'udxf',
                  'precision': '0.1 arcminute as printed (~185 m); this is a military radio site, not a '
                               'confirmed Buzzer transmitter.',
                  'uncertainty_km': 0.19,
                  'status': 'published',
                  'variants': [],
                  'note': "Coordinates describe the radio site in UDXF's catalogue; the UVB-76 link is "
                          'unverified.'},
  'active_period': {'from': None, 'to': None, 'note': 'No dated claim.'},
  'first_reported': {'date': None,
                     'precision': None,
                     'source_id': 'bbc2017',
                     'note': 'Undated beyond the 2017 BBC feature.'},
  'last_reported': {'date': '2017-08-04',
                    'precision': 'day',
                    'source_id': 'bbc2017',
                    'note': 'Single mention.'},
  'confidence': {'level': 'low',
                 'site_exists': 'high',
                 'uvb76_role': 'low',
                 'coordinates': 'medium',
                 'rationale': 'A real radio site; the UVB-76 role is unsupported beyond one footnote.'},
  'map': {'plottable': True, 'cluster': 'spb', 'marker': 'bugry'},
  'source_ids': ['bbc2017', 'udxf'],
  'source_urls': ['https://www.bbc.com/russian/vert-fut-40827447',
                  'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf'],
  'notes': 'Plot it as a hollow ring in the northern panel, clearly separated from the Kerro/Agalatovo '
           'marker.'}]

SITE_CONFLICTS = [{'id': 'c1',
  'topic': 'Povarovo longitude',
  'severity': 'material',
  'a': 'English Wikipedia: 56°05′00″N 37°06′37″E (37.11028).',
  'b': 'German Wikipedia infobox and HFUnderground wiki: 56°04′57″N 37°05′24″E (37.0900), while German '
       "Wikipedia's body prints both 37.09 and 37.11.",
  'delta_km': 1.26,
  'print': "'56.083°N, 37.110°E (English Wikipedia); German Wikipedia and HFUnderground put the same compound "
           "~1.3 km west at 37.090°E.' Show both variants; do not silently pick one."},
 {'id': 'c2',
  'topic': 'Povarovo unit designation',
  'severity': 'minor',
  'a': 'Priyom and the archive: 143rd Communication Hub.',
  'b': "UDXF's 2011 catalogue: '1st Comm. Hub' at the same site.",
  'print': "'143rd Communication Hub (Priyom); UDXF lists the same facility as 1st Comm. Hub.' The unit number "
           'is a claim, not part of the coordinate.'},
 {'id': 'c3',
  'topic': 'Povarovo distance from Moscow',
  'severity': 'material',
  'a': "English Wikipedia: '10 kilometres northwest of Moscow'.",
  'b': 'Wired: a 40-minute drive northwest; HFUnderground and German Wikipedia: ~40 km; computed straight-line '
       'from the Kremlin: 48.5 km.',
  'print': "'about 40-50 km northwest of Moscow: 48 km straight-line from the Kremlin, while press "
           "descriptions run from a 40-minute drive to some 50 miles.' The 10 km figure is not reproducible "
           'and should be dropped.'},
 {'id': 'c4',
  'topic': 'Kerro and Agalatovo are the same point',
  'severity': 'material',
  'a': 'The archive lists Kerro Massiv (transmitter) and Agalatovo/Sudak (control point) as separate rows.',
  'b': "Their coordinates are 63 m apart; Priyom's 2014 report describes one site; UDXF lists one radio site "
       'there.',
  'print': '\'Kerro Massiv (60th Communication Hub "Irtysh"); Priyom\'s control point at Agalatovo is the same '
           "location within 63 m. Draw one marker.'"},
 {'id': 'c5',
  'topic': 'Agalatovo naming and control location',
  'severity': 'material',
  'a': "Priyom body: controlled from the Sudak Communication Hub ('Agalatovo').",
  'b': "Priyom infobox: controlled from the 60th Communication Hub 'Vulkan' in St Petersburg; its 2014 report "
       'puts the feed origin on Palace Square, ~42 km from the Agalatovo coordinates.',
  'print': "'Control is attributed to the 60th Communication Hub (callsign Vulkan) in St Petersburg; Priyom "
           'also names a Sudak hub at Agalatovo. Control room and transmitter site are not the same thing and '
           "the naming is unresolved.'"},
 {'id': 'c6',
  'topic': 'Naro-Fominsk coordinate vs UDXF sites',
  'severity': 'material',
  'a': 'Priyom 2014 / Sigidwiki: 55°25′35″N 36°42′33″E, 69th Communication Hub.',
  'b': 'UDXF 2011: two Naro-Fominsk radio sites at 55N19.6 36E48.5 and 55N22.2 36E43.6, belonging to the 70th '
       'Separate Radio Technical Radar Brigade — 6.4 km and 12.7 km away.',
  'delta_km': 12.7,
  'print': "'The 69th Hub coordinate is a monitor fix. UDXF's Naro-Fominsk entries are a different unit's "
           "sites 6–13 km away and neither confirms nor refutes it.' Do not merge the three points."},
 {'id': 'c7',
  'topic': 'Naro-Fominsk evidence wording',
  'severity': 'minor',
  'a': "Sigidwiki: the site is 'claimed to be located' there.",
  'b': "Priyom: one of the 'identified' sites. The archive: 'current best-supported site'.",
  'print': "Use 'reported', quote Sigidwiki's 'claimed', and state that no visit or photograph exists. The "
           "archive's 'best-supported' should be qualified: Kerro has the stronger physical trace."},
 {'id': 'c8',
  'topic': 'Kerro end date and later use',
  'severity': 'material',
  'a': "Priyom, August 2015: the Buzzer is 'not transmitted from the Kerro transmitter site anymore'.",
  'b': "German Wikipedia's citation dates that post 4 August 2015; the archive and most citations say 9 "
       "August. A Priyom log for 14 September 2023 still refers to the 'disabled Kerro tx site 4625'.",
  'print': "'Reported main site until August 2015 (day disputed: 4 vs 9 August); still referenced as a "
           "transmitter site, disabled, in 2023.' Do not write 'closed in 2015'."},
 {'id': 'c9',
  'topic': 'Pskov vs Kerro',
  'severity': 'material',
  'a': "Wired 2011, quoting monitor JM: the signal was traced to near Pskov, and 'no one has been able to "
       "triangulate exactly where the broadcast is'.",
  'b': "Priyom's 2014 site visit places the northern transmitter at Kerro/Agalatovo, ~299 km north of Pskov.",
  'print': "'An early 2011 DF estimate put the signal near Pskov; later site work places it at Kerro, ~300 km "
           "north. Pskov survives as a region-level guess in press summaries.'"},
 {'id': 'c10',
  'topic': "Ozhigovo's visual tier",
  'severity': 'material',
  'a': "The archive's site table lists Ozhigovo in the same table as Povarovo, Kerro and Naro-Fominsk.",
  'b': 'No reviewed source documents a 4625 kHz installation there; UDXF lists two Naro-Fominsk sites and no '
       'Ozhigovo site.',
  'print': "Keep it, but as a muted 'unverified proximity claim' card below the three real candidates — or "
           'move it to the other-names table. Never plot it with a facility marker.'},
 {'id': 'c11',
  'topic': 'Who first published the Naro-Fominsk coordinate',
  'severity': 'minor',
  'a': "The archive's docs credit Sigidwiki for 55°25′35″N 36°42′33″E.",
  'b': "The coordinate appears in Priyom's 18 May 2014 post, which predates the Sigidwiki text; Sigidwiki "
       'repeats it.',
  'print': "Cite Priyom (2014) as the origin and Sigidwiki as a repeat. This matters because two 'sources' are "
           'really one.'},
 {'id': 'c12',
  'topic': 'BBC footnote provenance',
  'severity': 'minor',
  'a': "The archive presents Voronezh, Pskov and Bugry as 'mentioned in a BBC Russian footnote'.",
  'b': "The sentence sits inside an editorial parenthetical ('Прим. переводчика', translator's note) in a "
       'translated BBC Future feature, not in BBC reporting.',
  'print': "'A translator's footnote in BBC Russian's 2017 translation names Voronezh, Pskov and Bugry.' Grade "
           'it as a single, unattributed mention.'}]

SITE_GAPS = ['No official Russian site list, and no official coordinate for any site.',
 'No coordinates at all for Pskov or Voronezh, at any precision.',
 'No independent confirmation of Naro-Fominsk: no visit, photograph or official record.',
 'No bearing or DF data published — only conclusions, so the fixes cannot be recomputed.',
 'Ozhigovo has no transmitter evidence of any kind; only proximity.',
 'The 2011 Povarovo logbook has never been published in full or authenticated.',
 'The control chain (Vulkan / Sudak / Agalatovo / Palace Square) is described inconsistently by the same '
 'source.']

SITE_SOURCES = [{'id': 'wired2011',
  'title': "Enigma: The mystery of Russia's UVB-76 radio transmissions explored",
  'publisher': 'Wired',
  'author': 'Peter Savodnik',
  'date': '2011-11',
  'url': 'https://www.wired.com/2011/09/ff-uvb76/',
  'kind': 'press',
  'note': 'Feature from the November 2011 issue; contains the Povarovo site description and the Pskov '
          'direction-finding estimate.'},
 {'id': 'wired2025',
  'title': 'The Mysterious Shortwave Radio Station Stoking US-Russia Nuclear Fears',
  'publisher': 'Wired',
  'author': 'Justin Ling',
  'date': '2025-08-25',
  'url': 'https://www.wired.com/story/uvb-76-russia-us-nuclear-fears/',
  'kind': 'press',
  'note': 'Restates the 2011 urban-explorer visit and the recovered logbooks.'},
 {'id': 'enwiki',
  'title': 'UVB-76',
  'publisher': 'Wikipedia (English)',
  'date': '2026-12-07',
  'url': 'https://en.wikipedia.org/wiki/UVB-76',
  'kind': 'encyclopedic',
  'note': 'Retrieved 2026-12-07. Gives Povarovo and Kerro coordinates; tags the explorer-log claim with a '
          "'better source needed' flag."},
 {'id': 'dewiki',
  'title': 'The Buzzer',
  'publisher': 'Wikipedia (German)',
  'date': '2026-12-07',
  'url': 'https://de.wikipedia.org/wiki/The_Buzzer',
  'kind': 'encyclopedic',
  'note': 'Retrieved 2026-12-07. Gives both Povarovo longitude variants, the Molniya/Viaz equipment list and '
          'the 55.43/36.71 Naro-Fominsk point.'},
 {'id': 'hfuwiki',
  'title': 'UVB-76 (The Buzzer)',
  'publisher': 'HFUnderground wiki',
  'date': '2026-12-07',
  'url': 'https://hfunderground.com/wiki/index.php/UVB-76_(The_Buzzer)',
  'kind': 'encyclopedic',
  'note': 'Retrieved 2026-12-07. Gives a third Povarovo coordinate variant.'},
 {'id': 'priyom',
  'title': 'The Buzzer',
  'publisher': 'Priyom.org',
  'date': '2026-12-07',
  'url': 'https://priyom.org/military-stations/russia/the-buzzer',
  'kind': 'monitor_primary',
  'note': "Retrieved 2026-12-07. No coordinates on the page; names the 69th ('Iskra') and 60th ('Irtysh') hubs "
          'and the Sudak/Agalatovo control point.'},
 {'id': 'priyom2014',
  'title': 'Real buzzer site found!',
  'publisher': 'Priyom.org',
  'date': '2014-05-18',
  'url': 'https://priyom.org/blog/real-buzzer-site-found!',
  'kind': 'monitor_primary',
  'note': 'First-hand site visit. Source of the 60 deg 18\'40.1"N 30 deg 16\'40.5"E and 55 deg 25\'35"N 36 deg '
          '42\'33"E coordinates.'},
 {'id': 'priyom2015',
  'title': 'Buzzer is not transmitted from Kerro anymore, new military marker on 4525 USB',
  'publisher': 'Priyom.org',
  'date': '2015-08',
  'url': 'https://priyom.org/blog/buzzer-is-not-transmitted-from-kerro-anymore,-new-military-marker-on-4525-usb',
  'kind': 'monitor_primary',
  'note': "Day disputed: the archive and most citations say 9 August 2015; German Wikipedia's reference list "
          'says 4 August 2015.'},
 {'id': 'priyomfaq',
  'title': 'The Buzzer FAQ',
  'publisher': 'Priyom.org',
  'date': '2026-12-07',
  'url': 'https://priyom.org/military-stations/russia/the-buzzer/other-information/faq',
  'kind': 'monitor_primary',
  'note': 'States at least two transmission sites, Kerro near St Petersburg and Naro-Fominsk near Moscow.'},
 {'id': 'sigidwiki',
  'title': 'The Buzzer (ZhUOZ MDZhB UZB76)',
  'publisher': 'Sigidwiki',
  'date': '2026-12-07',
  'url': 'https://www.sigidwiki.com/wiki/The_Buzzer_(ZhUOZ_MDZhB_UZB76)',
  'kind': 'monitor_secondary',
  'note': "Repeats the Priyom 2014 coordinates; describes the Naro-Fominsk site as 'claimed'."},
 {'id': 'udxf',
  'title': 'Russian Military Communications Hubs, Radio Sites, HF-RDF and Radar Stations',
  'publisher': 'UDXF (Fritz Nusser)',
  'date': '2011-07-17',
  'url': 'https://www.udxf.nl/Russian%20Mil%20Comm%20Hubs%20Radio%20Sites%20HF-RDF.pdf',
  'kind': 'site_catalogue',
  'note': 'Independent catalogue of military radio sites with 0.1-arcminute coordinates. Lists Povarovo, two '
          'Naro-Fominsk sites, Agalatovo and Bugry; no Kerro, Ozhigovo or Pskov entry.'},
 {'id': 'meduza',
  'title': 'Stay tuned: Russian UVB-76 radio station, rumored to be run by the military, broadcasts burst of '
           'mysterious messages',
  'publisher': 'Meduza',
  'date': '2024-12-17',
  'url': 'https://meduza.io/en/feature/2024/12/17/stay-tuned',
  'kind': 'press',
  'note': 'Names the Moscow, Leningrad or Pskov region as the possible area.'},
 {'id': 'bbc2017',
  'title': "'Zhuzhzhalka': radiostantsiya dlya shpionov ili 'ruka mertvetsa'?",
  'publisher': 'BBC News Russian',
  'author': 'Zara Gorvett',
  'date': '2017-08-04',
  'url': 'https://www.bbc.com/russian/vert-fut-40827447',
  'kind': 'press',
  'note': 'Opens at an abandoned transmitter compound on the isthmus between Lake Ladoga and the Gulf of '
          'Finland; carries an editorial footnote naming the 69th and 60th hubs plus Voronezh, Pskov and '
          'Bugry.'},
 {'id': 'ruwiki',
  'title': 'Ozhigovo (derevnya, Moskva)',
  'publisher': 'Wikipedia (Russian)',
  'date': '2026-12-07',
  'url': 'https://ru.wikipedia.org/wiki/%D0%9E%D0%B6%D0%B8%D0%B3%D0%BE%D0%B2%D0%BE_(%D0%B4%D0%B5%D1%80%D0%B5%D0%B2%D0%BD%D1%8F,_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0)',
  'kind': 'encyclopedic',
  'note': 'Village and rail platform; 55 deg 27\'39"N 36 deg 53\'05"E. No military or radio content.'}]

SITE_STATUS_DEFINITIONS = {'documented': 'Physical remains, a site visit with photographs, or equivalent material evidence, reported by '
               'more than one source. Not an official confirmation.',
 'reported': 'Monitor direction-finding, a monitor site visit, or consistent site reporting. No official '
             'confirmation.',
 'unverified': 'A single press mention, an early DF estimate at regional resolution, or a proximity inference.'}

SITE_COORDINATE_RULES = ['WGS84 decimal degrees, north and east positive; DMS exactly as the cited source prints it.',
 '1 arcsecond of latitude is ~31 m; 1 arcsecond of longitude is ~25 m at 60°N and ~18 m at 55.5°N.',
 '0.001° of latitude is ~111 m; of longitude ~55 m at 60°N and ~63 m at 55.5°N.',
 'A printed precision is not an accuracy. Where variants disagree, coordinates.uncertainty_km records the '
 'observed spread.',
 'No coordinate is inferred, rounded from a city, or copied from a different facility.']

SITE_DISTANCE_NOTE = 'Distances in notes are computed with the haversine formula on the coordinates in this file (R = 6371.0088 km).'

SITE_STATUS_LABELS = {
    "documented": "Documented",
    "reported": "Reported",
    "unverified": "Unverified",
}

SITE_EVIDENCE_LABELS = {
    "physical_site_visit": "Site visit",
    "equipment_remains": "Equipment",
    "document_claim": "Logbook",
    "press_report": "Press",
    "site_catalogue": "Catalogue",
    "monitor_site_visit": "Monitor visit",
    "monitor_direction_finding": "DF fix",
    "broadcast_origin_change": "Origin change",
    "encyclopedic": "Reference",
    "site_catalogue_absence": "Catalogue absence",
    "proximity_inference": "Proximity",
    "control_claim": "Control claim",
    "monitor_report": "Monitor report",
    "single_source_press": "Single press",
}

SITE_SOURCE_SHORT = {
    "wired2011": "Wired, 2011",
    "wired2025": "Wired, 2025",
    "enwiki": "Wikipedia EN",
    "dewiki": "Wikipedia DE",
    "hfuwiki": "HFUnderground wiki",
    "priyom": "Priyom",
    "priyom2014": "Priyom, 2014",
    "priyom2015": "Priyom, 2015",
    "priyomfaq": "Priyom FAQ",
    "sigidwiki": "Sigidwiki",
    "udxf": "UDXF, 2011",
    "meduza": "Meduza, 2024",
    "bbc2017": "BBC Russian, 2017",
    "ruwiki": "Wikipedia RU",
}

SITE_WHAT_WOULD_CHANGE = {
    "povarovo": "A complete, authenticated copy of the 2011 logbook — or a dated photograph of the antenna farm in service — would turn the 4625 kHz link from testimony into evidence. An official Russian statement is unlikely, and its absence does not weaken the physical record.",
    "kerro-massiv": "A dated photograph of the transmitter hall in service, or an independent visit that identifies which transmitter was live, would move the claim from reported to documented. A Russian statement naming the 60th Hub would settle the control question too.",
    "naro-fominsk": "A site visit with photographs, or a second monitoring network publishing its bearings and method, would take this beyond a single fix. An official record naming the 69th Hub would settle it.",
    "ozhigovo": "Any document, photograph or visit that places a 4625 kHz installation in the village. Until one appears, the name belongs in the other-names list, not on the map as a facility.",
    "agalatovo": "A published signal path — the R-414S link, a dated photograph of the control room, or a Russian order of battle naming Vulkan at Palace Square — would resolve which of the three names is the control point.",
    "pskov": "A published bearing from the 2011 DF work, or a later fix that still lands near Pskov. The 2014 Kerro visit has already displaced it by about 300 km.",
    "voronezh": "A second, attributable mention, or any coordinate. One translator's footnote is not enough to place a transmitter.",
    "bugry": "A source tying the UDXF radio site to 4625 kHz, or a second press mention with a date. The site itself is documented; the Buzzer role is not.",
}

SITE_CONFIDENCE_DOTS = {"high": 4, "medium-high": 3, "medium": 2, "low": 1, "none": 0}

_MONTHS = {
    "01": "January", "02": "February", "03": "March", "04": "April",
    "05": "May", "06": "June", "07": "July", "08": "August",
    "09": "September", "10": "October", "11": "November", "12": "December",
}


def _fmt_day(value: str) -> str:
    """Format an ISO-ish date claim the way the source prints it."""
    parts = value.split("-")
    if len(parts) == 3:
        return f"{int(parts[2])} {_MONTHS[parts[1]]} {parts[0]}"
    if len(parts) == 2:
        return f"{_MONTHS[parts[1]]} {parts[0]}"
    return value


def _active_label(period: dict) -> str:
    start, end = period.get("from"), period.get("to")
    if start and end:
        return f"{_fmt_day(start)} – {_fmt_day(end)}"
    if end:
        return f"to {_fmt_day(end)}"
    if start:
        return f"{_fmt_day(start)} – present"
    return "No dated claim"


def _precision_label(km) -> str:
    if km is None:
        return "No transmitter coordinate"
    if km < 0.1:
        return f"±{round(km * 1000):d} m"
    return f"±{km:g} km"


def _decimal(lat, lon) -> str | None:
    if lat is None or lon is None:
        return None
    return f"{lat:.5f}° N · {lon:.5f}° E"


_SOURCE_BY_ID = {item["id"]: item for item in SITE_SOURCES}


def _source_ref(source_id: str) -> dict:
    row = _SOURCE_BY_ID[source_id]
    return {
        **row,
        "short": SITE_SOURCE_SHORT.get(source_id, row["publisher"]),
    }


for _site in SITE_CLAIMS:
    _site["status_label"] = SITE_STATUS_LABELS[_site["status"]]
    _site["confidence_label"] = _site["confidence"]["level"].capitalize()
    _site["confidence_dots"] = [
        index < SITE_CONFIDENCE_DOTS.get(_site["confidence"]["level"], 0)
        for index in range(4)
    ]
    _site["coords_decimal"] = _decimal(
        _site["coordinates"]["lat"], _site["coordinates"]["lon"]
    )
    _site["precision_label"] = _precision_label(_site["coordinates"]["uncertainty_km"])
    _site["variant_count"] = len(_site["coordinates"]["variants"])
    _site["active_label"] = (
        "Current in Priyom; no dated start"
        if _site["id"] == "agalatovo"
        else _active_label(_site["active_period"])
    )
    _site["what_would_change"] = SITE_WHAT_WOULD_CHANGE[_site["id"]]
    _site["source_refs"] = [_source_ref(source_id) for source_id in _site["source_ids"]]
    for _variant in _site["coordinates"]["variants"]:
        _variant["source_short"] = SITE_SOURCE_SHORT.get(
            _variant["source_id"], _variant["source_id"]
        )

    _site["evidence"] = [
        {
            **item,
            "label": SITE_EVIDENCE_LABELS.get(item["type"], item["type"].replace("_", " ").title()),
            "sources": [_source_ref(source_id) for source_id in item["source_ids"]],
        }
        for item in _site["evidence"]
    ]

_SITE_BY_ID = {item["id"]: item for item in SITE_CLAIMS}


# ---------------------------------------------------------------------------
# Locator geometry.  Every marker position and every label anchor is derived
# from the published coordinate and the panel bounds below; nothing is placed
# by hand.  Panels are local equirectangular, true aspect, one scale each.
# ---------------------------------------------------------------------------

LOCATOR_WIDTH = 1040
LOCATOR_HEIGHT = 480
_PANEL_WIDTH = 434
_PLOT_TOP = 62
_PLOT_HEIGHT = 360
_GUTTER = 130
_PANEL_PAD = 16
_KM_PER_DEG = 111.195


def _locator_panel(config: dict) -> dict:
    lat_min, lat_max = config["lat"]
    lon_min, lon_max = config["lon"]
    mid = math.radians((lat_min + lat_max) / 2)
    plot_w = _PLOT_HEIGHT * ((lon_max - lon_min) * math.cos(mid)) / (lat_max - lat_min)
    zone = _PANEL_WIDTH - 2 * _PANEL_PAD - _GUTTER
    plot_x = _PANEL_PAD + (zone - plot_w) / 2
    label_x = _PANEL_WIDTH - _GUTTER + 4
    leader_x = _PANEL_WIDTH - _GUTTER - 2

    markers = []
    for item in config["markers"]:
        x = plot_x + (item["lon"] - lon_min) / (lon_max - lon_min) * plot_w
        y = _PLOT_TOP + (lat_max - item["lat"]) / (lat_max - lat_min) * _PLOT_HEIGHT
        marker = {**item, "x": round(x, 1), "y": round(y, 1)}
        marker["lines"] = item["label"]
        marker["label_y"] = round(y + item.get("label_offset", 5), 1)
        marker["block_bottom"] = round(marker["label_y"] + (len(item["label"]) - 1) * 15 + 4, 1)
        marker["leader_y"] = round(marker["label_y"] - 5, 1)
        markers.append(marker)

    # Push label blocks apart from the bottom of the plot up, then keep the
    # top block inside the frame.  Collisions are resolved at build time.
    cursor = _PLOT_TOP + _PLOT_HEIGHT - 4
    for marker in sorted(markers, key=lambda m: m["label_y"], reverse=True):
        line_drop = (len(marker["lines"]) - 1) * 15 + 4
        bottom = min(marker["block_bottom"], cursor)
        marker["label_y"] = round(bottom - line_drop, 1)
        marker["leader_y"] = round(marker["label_y"] - 5, 1)
        cursor = marker["label_y"] - 15 - 8

    top = min(marker["label_y"] - 15 for marker in markers)
    if top < _PLOT_TOP + 6:
        shift = _PLOT_TOP + 6 - top
        for marker in markers:
            marker["label_y"] = round(marker["label_y"] + shift, 1)
            marker["leader_y"] = round(marker["label_y"] - 5, 1)

    for marker in markers:
        if marker.get("curved"):
            control_y = _PLOT_TOP + _PLOT_HEIGHT - 2
            control_x = (marker["x"] + leader_x) / 2
            marker["leader_d"] = (
                f'M {marker["x"]:.1f} {marker["y"]:.1f} '
                f'Q {control_x:.1f} {control_y} {leader_x} {marker["leader_y"]:.1f}'
            )

    return {
        "id": config["id"],
        "title": config["title"],
        "sub": config["sub"],
        "width": _PANEL_WIDTH,
        "height": LOCATOR_HEIGHT,
        "plot": {
            "x": round(plot_x, 1),
            "y": _PLOT_TOP,
            "w": round(plot_w, 1),
            "h": _PLOT_HEIGHT,
        },
        "label_x": label_x,
        "leader_x": leader_x,
        "scale_px": round(25 / ((lat_max - lat_min) * _KM_PER_DEG) * _PLOT_HEIGHT, 1),
        "scale_y": 444,
        "markers": markers,
    }


_SITE_LOCATOR_CONFIG = [
    {
        "id": "north",
        "title": "Northern group",
        "sub": "Leningrad Oblast · St Petersburg, Kerro, Bugry",
        "lat": (59.80, 60.45),
        "lon": (29.95, 30.65),
        "markers": [
            {
                "site_id": "kerro-massiv",
                "label": ["Kerro Massiv", "Agalatovo · 63 m"],
                "status": "reported",
                "kind": "facility",
            },
            {
                "site_id": "bugry",
                "label": ["Bugry", "radio site · press"],
                "status": "unverified",
                "kind": "facility",
            },
            {
                "site_id": "st-petersburg",
                "label": ["St Petersburg", "Palace Sq feed"],
                "lat": 59.9386,
                "lon": 30.3158,
                "status": "city",
                "kind": "city",
                "dms": "59°56′19″N 30°18′57″E",
                "decimal": "59.93860° N · 30.31580° E",
            },
        ],
    },
    {
        "id": "moscow",
        "title": "Moscow group",
        "sub": "Moscow Oblast · Povarovo, Naro-Fominsk, Ozhigovo",
        "lat": (55.33, 56.16),
        "lon": (36.62, 37.72),
        "markers": [
            {
                "site_id": "povarovo",
                "label": ["Povarovo", "abandoned 2010"],
                "status": "documented",
                "kind": "facility",
            },
            {
                "site_id": "moscow",
                "label": ["Moscow"],
                "lat": 55.7520,
                "lon": 37.6175,
                "status": "city",
                "kind": "city",
                "dms": "55°45′07″N 37°37′03″E",
                "decimal": "55.75200° N · 37.61750° E",
            },
            {
                "site_id": "ozhigovo",
                "label": ["Ozhigovo", "no transmitter", "evidence"],
                "status": "unverified",
                "kind": "facility",
            },
            {
                "site_id": "naro-fominsk",
                "label": ["Naro-Fominsk", "DF fix · no visit"],
                "status": "reported",
                "kind": "facility",
                "label_offset": 22,
                "curved": True,
            },
        ],
    },
]

for _panel in _SITE_LOCATOR_CONFIG:
    for _marker in _panel["markers"]:
        _site = _SITE_BY_ID.get(_marker["site_id"])
        if _site and _site["coordinates"].get("lat") is not None:
            # Facility markers take their position from the claim itself; the
            # config carries no coordinates of its own.  City squares are
            # reference points and are the only explicit coordinates here.
            _marker["lat"] = _site["coordinates"]["lat"]
            _marker["lon"] = _site["coordinates"]["lon"]
        if _site and _site["coordinates"].get("dms"):
            _marker["dms"] = _site["coordinates"]["dms"]
            _marker["decimal"] = _site["coords_decimal"]
        _marker["status_label"] = (
            "City reference" if _marker["status"] == "city" else SITE_STATUS_LABELS[_marker["status"]]
        )

SITE_LOCATOR = {
    "width": LOCATOR_WIDTH,
    "height": LOCATOR_HEIGHT,
    "panels": [_locator_panel(panel) for panel in _SITE_LOCATOR_CONFIG],
}


class SiteClaims(list):
    """The eight claims, plus the derived evidence furniture the page needs.

    build.py passes ``content.SITES`` straight into the template context, so
    keeping the conflicts, sources and computed locator on the list lets the
    page use them without changing the builder.
    """

    conflicts = SITE_CONFLICTS
    gaps = SITE_GAPS
    sources = SITE_SOURCES
    status_definitions = SITE_STATUS_DEFINITIONS
    coordinate_rules = SITE_COORDINATE_RULES
    distance_note = SITE_DISTANCE_NOTE
    locator = SITE_LOCATOR

    @property
    def cards(self):
        return [item for item in self if item["group"] == "core"]

    @property
    def control(self):
        return next(item for item in self if item["group"] == "control")

    @property
    def others(self):
        return [item for item in self if item["group"] == "peripheral"]


SITES = SiteClaims(SITE_CLAIMS)

SITE_STATUS_KEY = [
    {
        "status": status,
        "label": SITE_STATUS_LABELS[status],
        "definition": definition,
        "count": sum(1 for item in SITE_CLAIMS if item["status"] == status),
    }
    for status, definition in SITE_STATUS_DEFINITIONS.items()
]


SIGNAL_FAMILIES = [
    {
        "key": "marker",
        "name": "The marker",
        "blurb": "The buzz itself, and the variants heard across five decades.",
        "members": [
            "marker_legacy_pip_pre1990", "marker_buzz_1982_2010", "marker_2003_variant",
            "marker_buzz_2010_2026", "marker_2022_variant", "marker_2026_current",
            "top_of_hour_time_signal", "marker_faults",
        ],
        "specimens": {
            "marker_legacy_pip_pre1990": {"kind": "ticks", "count": 8, "mode": "line", "caption": "pip about every 2 s · before the continuous buzz"},
            "marker_buzz_1982_2010": {"kind": "timing", "tone": 0.8, "pause": 1.1, "cycles": 3, "caption": "0.8 s tone · 1–1.3 s pause · nominally 21–34/min"},
            "marker_2003_variant": {"kind": "ticks", "count": 6, "mode": "line", "caption": "≈20 tones/min · 16 Jan 2003"},
            "marker_buzz_2010_2026": {"kind": "timing", "tone": 1.2, "pause": 1.1, "cycles": 3, "caption": "1.2 s tone · 1–1.3 s pause after Nov 2010"},
            "marker_2022_variant": {"kind": "span", "from": "4 Jan", "to": "27 Jan 2022", "caption": "24 days · Pip-like alternate marker"},
            "marker_2026_current": {"kind": "timing", "tone": 1.2, "pause": 2.18, "cycles": 2, "caption": "period ≈ 3.38 s · 1.2 s tone + 2.2 s pause"},
            "top_of_hour_time_signal": {"kind": "timing", "tone": 1, "pause": 1, "cycles": 6, "alternate": True, "caption": "two-tone, 60 s before the hour · stopped 2010"},
            "marker_faults": {"kind": "rails", "rows": [["stuck on", "solid"], ["missing", "dashed"], ["distorted", "dotted"]], "caption": "three logged fault modes · since 2010"},
        },
    },
    {
        "key": "voice",
        "name": "Voice traffic",
        "blurb": "Callsigns, coded groups, and the formats they arrive in.",
        "members": [
            "voice_monolith", "voice_uzor", "voice_komanda", "voice_male",
            "voice_female", "open_mic_background",
        ],
        "specimens": {
            "voice_monolith": {"kind": "format", "blocks": ["CALL ×2", "5-DIGIT ID", "CODE + 8", "REPEAT"], "caption": "Monolith · callsign twice, ID group, code word + eight digits"},
            "voice_uzor": {"kind": "format", "blocks": ["CALL ×2", "CODE + 4"], "caption": "Uzor · callsign twice, code word + four digits"},
            "voice_komanda": {"kind": "format", "blocks": ["CALL ×2", "KOMANDA", "NUMBER"], "caption": "Komanda · the command phrase and a number"},
            "voice_male": {"kind": "chain", "blocks": ["OPERATOR", "MIC", "LINE"], "caption": "live operator, male · logged 1997–2026"},
            "voice_female": {"kind": "chain", "blocks": ["OPERATOR", "MIC", "LINE"], "caption": "live operator, female · logged 2012–2026"},
            "open_mic_background": {"kind": "chain", "blocks": ["ROOM", "OPEN MIC", "LINE"], "caption": "room audio behind or between buzzes"},
        },
    },
    {
        "key": "telephone",
        "name": "Telephone and test audio",
        "blurb": "The sounds of a working radio room rather than a message.",
        "members": ["phone_patch", "pbx_tones", "music_test", "tones_pips_clicks"],
        "specimens": {
            "phone_patch": {"kind": "chain", "blocks": ["PSTN", "PBX", "TRANSMITTER"], "caption": "a call carried over the station · 11 Nov 2010"},
            "pbx_tones": {"kind": "chain", "blocks": ["PBX TONES", "LINE", "TX"], "caption": "switch tones before a message · 19 Apr 2011"},
            "music_test": {"kind": "chain", "blocks": ["MUSIC", "LINE", "TX"], "caption": "music as a test item · 2010–2023"},
            "tones_pips_clicks": {"kind": "ticks", "count": 9, "mode": "line", "caption": "logged clicks, pips and knocks · 2010–2011"},
        },
    },
    {
        "key": "interference",
        "name": "Interference",
        "blurb": "What arrives on top of the channel, deliberately or not.",
        "members": ["music_pirate", "spectrogram_images", "jamming_interference", "pirate_two_way"],
        "specimens": {
            "music_pirate": {"kind": "overlay", "blocks": 3, "caption": "music or meme audio over the marker"},
            "spectrogram_images": {"kind": "overlay", "blocks": 4, "caption": "spectrogram image frames · Jan 2022"},
            "jamming_interference": {"kind": "overlay", "blocks": 5, "caption": "interference on the channel · 2022–2025"},
            "pirate_two_way": {"kind": "chain", "blocks": ["PIRATE", "⇄", "OPERATOR"], "caption": "two-way contact · 4 May 2024"},
        },
    },
    {
        "key": "adjacent",
        "name": "Adjacent and spurious",
        "blurb": "Signals near 4625 kHz that are not the Buzzer's message.",
        "members": ["morse_adjacent", "data_bursts", "harmonic_9250_13875", "parasitics", "parallel_6998"],
        "specimens": {
            "morse_adjacent": {"kind": "offsets", "ticks": [["4625.5", "CW"]], "pos": [50], "caption": "Morse ≈ 4625.5 kHz, beside the carrier"},
            "data_bursts": {"kind": "ticks", "count": 7, "mode": "burst", "caption": "polytone / MS-5 bursts · 2010, 2024"},
            "harmonic_9250_13875": {"kind": "offsets", "ticks": [["4625", "f0"], ["9250", "2×"], ["13875", "3×"]], "pos": [4, 54, 92], "caption": "harmonics at 2× and 3× (not to scale)"},
            "parasitics": {"kind": "offsets", "ticks": [["4585", ""], ["4625", "f0"], ["4666", ""], ["4712", ""], ["4753", ""]], "pos": [6, 48, 58, 72, 90], "caption": "spurious emissions logged near the carrier (not to scale)"},
            "parallel_6998": {"kind": "rails", "rows": [["4625 kHz", "solid"], ["6998 kHz", "solid"]], "caption": "parallel signal · first logged 15 Oct 2015"},
        },
    },
    {
        "key": "silence",
        "name": "Silence",
        "blurb": "Absence as a recorded event.",
        "members": ["silence_outage"],
        "specimens": {
            "silence_outage": {"kind": "gap", "caption": "carrier off · 5 Jun 2010, about 24 h"},
        },
    },
    {
        "key": "related",
        "name": "Related stations",
        "blurb": "Neighbours in the same network, kept separate from UVB-76.",
        "members": [
            "related_pip", "related_squeaky_wheel", "related_goose",
            "related_alarm", "related_air_horn", "related_katok_65",
        ],
        "specimens": {
            "related_pip": {"kind": "rails", "rows": [["5448 kHz · day", "solid"], ["3756 kHz · night", "dashed"]], "caption": "The Pip · Rostov-on-Don"},
            "related_squeaky_wheel": {"kind": "rails", "rows": [["5367 kHz · day", "solid"], ["3363.5 kHz · night", "dashed"]], "caption": "The Squeaky Wheel · Rostov-on-Don area"},
            "related_goose": {"kind": "rails", "rows": [["4310 kHz · day", "solid"], ["3243 kHz · night", "dashed"]], "caption": "The Goose · near Smolensk"},
            "related_alarm": {"kind": "rails", "rows": [["4770 kHz", "solid"]], "caption": "The Alarm · near Smolensk"},
            "related_air_horn": {"kind": "rails", "rows": [["4930 kHz", "solid"]], "caption": "The Air Horn · near Smolensk"},
            "related_katok_65": {"kind": "rails", "rows": [["4224 kHz · day", "solid"], ["3218.5 kHz · night", "dashed"]], "caption": "Katok-65 · 6th Combined Arms Army"},
        },
    },
]


SIGNAL_TITLES = {
    "marker_legacy_pip_pre1990": "Legacy pip, pre-1990",
    "marker_buzz_1982_2010": "Buzz, 1982–2010",
    "marker_2003_variant": "2003 marker variant",
    "marker_buzz_2010_2026": "Buzz, 2010–2026",
    "marker_2022_variant": "2022 marker variant",
    "marker_2026_current": "Current marker, 2026",
    "top_of_hour_time_signal": "Top-of-hour time signal",
    "marker_faults": "Marker faults",
    "voice_monolith": "Monolith",
    "voice_uzor": "Uzor",
    "voice_komanda": "Komanda",
    "voice_male": "Male operator",
    "voice_female": "Female operator",
    "open_mic_background": "Open microphone",
    "phone_patch": "Phone patch",
    "pbx_tones": "PBX tones",
    "music_test": "Music test",
    "music_pirate": "Pirate music",
    "morse_adjacent": "Adjacent Morse",
    "tones_pips_clicks": "Tones, pips and clicks",
    "data_bursts": "Data bursts",
    "spectrogram_images": "Spectrogram images",
    "silence_outage": "Carrier-off outage",
    "jamming_interference": "Jamming",
    "pirate_two_way": "Pirate two-way contact",
    "harmonic_9250_13875": "Harmonics, 9250 / 13875 kHz",
    "parasitics": "Parasitics",
    "parallel_6998": "Parallel, 6998 kHz",
    "related_pip": "The Pip",
    "related_squeaky_wheel": "The Squeaky Wheel",
    "related_goose": "The Goose",
    "related_alarm": "The Alarm",
    "related_air_horn": "The Air Horn",
    "related_katok_65": "Katok-65",
}

MESSAGE_FIELDS = [
    ("message_id", "string", "Permanent record ID, UVB-0001 … UVB-3026."),
    ("date", "ISO date", "Date of the transmission in UTC."),
    ("time_utc", "HH:MM", "Time in UTC; empty when the source gave none."),
    ("callsign", "string", "Callsign exactly as printed by the source."),
    ("callsign_group", "string", "Collective callsign era, or other / unknown."),
    ("station_role", "string", "Role recorded by the source (buzzer, test, command…)."),
    ("frequency_khz", "integer", "Frequency in kHz; usually 4625."),
    ("transcript", "string", "Transcript reproduced as logged, errors included."),
    ("transcript_lang", "string", "latin, cyrillic, mixed or none."),
    ("translation_en", "string", "Editorial English translation, where one exists."),
    ("message_type", "string", "voice message, test, command, call check, phone call."),
    ("confidence", "string", "confirmed, reported or unverified."),
    ("source_url", "URL", "The exact page the row was taken from."),
    ("source_layer", "string", "priyom, supplemental or recent."),
    ("notes", "string", "Source notes, conflicts and MERGED SOURCE provenance."),
]

FAQ = [
    {
        "slug": "what-is-uvb-76",
        "q": "What is UVB-76?",
        "a": "A Russian military HF station on 4625 kHz that has broadcast a buzz since at least the 1970s and, at intervals, a voice reading coded groups. It has never identified itself as “UVB-76”.",
        "link": ("station/", "The station"),
    },
    {
        "slug": "is-uvb-76-the-real-name",
        "q": "Is “UVB-76” the real name?",
        "a": "No. The station called itself UZB-76 (УЗБ-76); “UVB-76” is a Western misreading of the Cyrillic that stuck in press and hobby use.",
        "link": ("station/#the-name", "The name"),
    },
    {
        "slug": "what-do-the-callsigns-mean",
        "q": "What do MDZhB, ZhUOZ, ANVF and NZhTI mean?",
        "a": "They are collective callsigns read letter by letter, not words. Each marks an era of the station's traffic; the archive dates every boundary in the record.",
        "link": ("station/#eras", "Five callsigns"),
    },
    {
        "slug": "is-it-dead-hand",
        "q": "Is it the Dead Hand?",
        "a": "Nothing in the record supports that. The 2001 open microphone captured an ordinary room conversation, and the station has gone off air for long periods without any launch.",
        "link": ("about/faq/", "Questions"),
    },
    {
        "slug": "can-the-messages-be-decoded",
        "q": "Can the messages be decoded?",
        "a": "Not publicly. The archive publishes the transcripts and the code-word index; it does not claim any decoding.",
        "link": ("archive/code-words/", "Code words"),
    },
    {
        "slug": "why-4625-khz",
        "q": "Why 4625 kHz?",
        "a": "No published source gives the reason. The frequency sits in the military HF band and propagates well across western Russia and Europe, especially at night.",
        "link": ("station/", "The station"),
    },
    {
        "slug": "where-is-the-transmitter",
        "q": "Where is the transmitter?",
        "a": "Four places have been proposed. Povarovo is the only one with physical evidence; the current site is a monitor attribution, not an official statement.",
        "link": ("sites/", "Transmitter sites"),
    },
    {
        "slug": "how-often-does-it-send",
        "q": "How often does it send messages?",
        "a": "Irregularly. The archive holds 344 messages for 2015 and 24 for 2025; the activity chart shows the shape year by year.",
        "link": ("#activity", "Activity"),
    },
    {
        "slug": "what-does-confirmed-mean-here",
        "q": "What does “confirmed” mean here?",
        "a": "Two or more independent monitors logged the same transmission. It never means a government confirmed it.",
        "link": ("about/verification/", "Verification"),
    },
    {
        "slug": "why-cyrillic-and-latin",
        "q": "Why are some transcripts Cyrillic and some Latin?",
        "a": "Rows reproduce the source exactly. Where the source transliterated, the archive keeps the transliteration; where it printed Cyrillic, it keeps Cyrillic.",
        "link": ("about/methodology/", "Methodology"),
    },
    {
        "slug": "how-complete-is-the-archive",
        "q": "How complete is the archive?",
        "a": "Not complete. It holds 24 of the roughly 357 messages Russian press reported for 2025, and 124 of the 398 dated posts logged for 2026 to 20 December. The gaps are labelled wherever the counts appear.",
        "link": ("data/#limits", "Coverage and limits"),
    },
    {
        "slug": "can-i-reuse-the-data",
        "q": "Can I reuse the data?",
        "a": "Yes, under CC BY-NC-SA 4.0. The build code is MIT. Attribute the archive and share derivatives under the same licence.",
        "link": ("data/#licence", "Licence"),
    },
    {
        "slug": "how-do-i-cite-it",
        "q": "How do I cite the archive?",
        "a": "Use the citation block on the Data page; it names the archive, the dataset, the URL and the access date.",
        "link": ("data/#cite", "Cite"),
    },
    {
        "slug": "why-no-external-scripts",
        "q": "Why are there no external fonts or scripts?",
        "a": "The site makes no third-party requests. Fonts are self-hosted, data ships as local scripts, and the archive works from a local folder.",
        "link": ("about/methodology/", "Methodology"),
    },
    {
        "slug": "why-do-times-differ",
        "q": "Why do times differ from my source?",
        "a": "Everything here is UTC. Russian logs often print Moscow time, and where sources disagree both readings are kept in the record's notes.",
        "link": ("about/methodology/", "Methodology"),
    },
    {
        "slug": "how-do-i-report-a-correction",
        "q": "How do I report a correction?",
        "a": "Open an issue on the GitHub repository with the record ID and the source. Corrections are logged on the verification page.",
        "link": ("https://github.com/Asphaleia/UVB76/issues", "GitHub issues"),
    },
]

GLOSSARY = [
    {
        "group": "Stations and names",
        "terms": [
            ("UVB-76", "The common English name for the station; a misreading of UZB-76 that became the label."),
            ("UZB-76", "The callsign the station itself used before September 2010, УЗБ-76 in Cyrillic."),
            ("MDZhB", "Collective callsign, 7 September 2010 – 28 December 2015."),
            ("ZhUOZ", "Collective callsign, 28 December 2015 – 1 March 2019."),
            ("ANVF", "Collective callsign, 1 March 2019 – 30 December 2020."),
            ("NZhTI", "Collective callsign since 30 December 2020."),
            ("S28", "The ENIGMA 2000 registry number for the Buzzer."),
        ],
    },
    {
        "group": "Signals",
        "terms": [
            ("Marker", "The repeated buzz that occupies the channel when no message is being read."),
            ("Monolith", "The long-standing message format: callsign, five-digit group, code word, check groups."),
            ("Uzor", "A shorter format that reads the callsign twice, then a coded phrase."),
            ("Komanda", "A command message; one widely documented example, on 25 January 2013."),
            ("Pip", "A short tone marker, used before the buzz and by a related station on 5448 kHz."),
        ],
    },
    {
        "group": "Technical",
        "terms": [
            ("USB", "Upper sideband; the mode in which the station is usually received."),
            ("kHz", "Kilohertz. The station sits at 4625 kHz, in the 64-metre band."),
            ("UTC", "Coordinated Universal Time; every date and time in the archive uses it."),
            ("Carrier", "The unmodulated signal that carries the audio; its absence is logged as an outage."),
        ],
    },
    {
        "group": "Places",
        "terms": [
            ("Povarovo", "Abandoned military compound northwest of Moscow; the only site with physical evidence."),
            ("Kerro Massiv", "Military HF site in Leningrad Oblast, reported as the main site 2010–2015."),
            ("Naro-Fominsk", "Reported main site since August 2015; a direction-finding attribution, not a visit."),
            ("Agalatovo", "Reported control hub in Leningrad Oblast; its coordinates coincide with Kerro within 63 m."),
        ],
    },
    {
        "group": "Sources and method",
        "terms": [
            ("Confirmed", "Two or more independent monitors logged the same transmission. Never government confirmation."),
            ("Reported", "A single monitoring source, or a source that did not give enough detail to cross-check."),
            ("Unverified", "A claim that could not be cross-checked at all."),
            ("Source layer", "The family a row came from: priyom, supplemental or recent."),
            ("Merged record", "One archive row built from two or more source rows; flagged in the notes."),
        ],
    },
]

METHOD_STEPS = [
    ("Harvest", "Rows are taken from published monitoring logs and press, with the exact source URL kept."),
    ("Merge", "Duplicate rows are merged; the primary reading stays in the transcript and the other in notes."),
    ("Verify", "Counts, IDs, dates and links are checked at build time; the checks are listed on the verification page."),
    ("Publish", "The site is rendered from the committed CSVs. No number on a page is typed by hand."),
]

SOURCE_FAMILIES = [
    ("Priyom.org", "Primary layer", "Station identity, callsign eras and the bulk of the message log.", "priyom", 2832),
    ("ENIGMA 2000", "Contemporaneous bulletins", "Early logs, the 1997 first message, and independent cross-checks.", None, None),
    ("Numbers & Oddities", "Newsletter", "Early observations and station events.", None, None),
    ("Telegram monitoring", "Recent layer, 2023–2026", "Recent messages, including the 2025 and 2026 rows.", "recent", 159),
    ("Supplemental logs", "Supplemental layer", "Rows that fill gaps in the primary log.", "supplemental", 35),
    ("Press", "Wired, BBC, Meduza, RT", "Site reporting, context and the public record of the station.", None, None),
]
