# Luzon directory review closeout

December 12, 2026. A full snapshot-to-runtime parity audit compared the website directory with RescueNet Mobile commit `f82b73acdf07b99e661eb8f17ecd6b5f06c49769`: all **3,532 remaining records** and **5,081 phone values** match a service/contact/location in the app, and every displayed value has a source citation. The website snapshot has **779 routes** (771 cities or municipalities plus eight province routes) and **3,711 source references**. No hotline was called or texted.

The initial 3,653-record snapshot had 103 rows without an exact app card and 15 number placements not present on the corresponding app card. The review also moved six Manila City DRRM rows out of the public snapshot because their Tourism venue citation did not support the hotline and the app's number set conflicts with the current Manila MCDRRMD page; the only matching poster evidence is from 2024. The resulting **152 held number and location entries** are recorded in [`website-hotline-hold.json`](../scripts/website-hotline-hold.json). They are excluded until the app entry and a current source agree.

Parity is complete for the current local snapshot. The live Vercel site still serves its previous deployment until this website change is deployed. The APK download remains approval-gated. The source-link audit is separate: a blocked or undated link is not proof that a contact is wrong, but the specific claim stays on hold until a suitable source is reachable and supports it.

Website additions and corrections retained for the current snapshot are in [the website source records](../scripts/website-reviewed-contacts.json). This local snapshot is not an APK approval and must be regenerated against the exact mobile commit selected for release.

## Coverage at closeout

The service columns count cities and municipalities with no source-backed listing for that service; a shared provincial or provider contact counts only where the snapshot records that locality. `Listings` counts directory rows, including province-level rows. A medical listing may be a facility contact. Roadside listings depend on documented operator coverage and eligibility. Unconfirmed contacts are held and are not counted.

| Region | Listings | Fire | Rescue | Police | Medical | Utilities | Roadside |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| NCR | 201 | 0 | 3 | 0 | 2 | 16 | 0 |
| Ilocos Region | 584 | 81 | 52 | 0 | 28 | 0 | 57 |
| Cagayan Valley | 608 | 30 | 3 | 0 | 3 | 0 | 93 |
| Central Luzon | 584 | 18 | 49 | 2 | 62 | 66 | 76 |
| CALABARZON | 550 | 81 | 28 | 1 | 84 | 119 | 131 |
| MIMAROPA | 387 | 58 | 15 | 0 | 8 | 0 | 73 |
| Bicol Region | 408 | 82 | 51 | 0 | 74 | 0 | 114 |
| Cordillera | 210 | 74 | 62 | 0 | 43 | 0 | 77 |
| **Total** | **3,532** | **424** | **263** | **3** | **304** | **201** | **621** |

The three localities without a published police listing in this snapshot are Olongapo City, Masinloc, and Binangonan. No contact is invented to fill these gaps.

### Flagged source-link follow-up

The November link audit listed 46 URLs that could not be read by its web reader. A December 12 recheck found the two URLs still cited by this snapshot indexed with the corresponding current hotline content: the [Marinduque provincial emergency directory](https://marinduque.gov.ph/emergency-contacts/) and [Better Cabanatuan hotline directory](https://bettercabanatuan.org/hotlines). The Cabanatuan police landline and 0935 mobile also appear in a [May 2025 PNP directory mirror](https://www.scribd.com/document/883302874/For-Website-Pnp-Telephone-Directory-as-of-May-2025). Direct page extraction remains limited for both local directories, so retain the cited links and make the source limitation visible. The other 44 flagged URLs are no longer cited by this reconciled website snapshot. This closes the old link-audit follow-up for current website citations; it does not claim a fresh direct-page fetch of all 3,711 references.

The six Manila City DRRM district rows remain excluded: the previous Tourism venue URL did not support the contact, and the current city DRRM page conflicts with the legacy app set supported by 2024 posters. Those hotline values remain in the hold log until a current, matching source is found.

## Direct fire and rescue findings

| Location | Status | Evidence |
| --- | --- | --- |
| Daet, Camarines Norte | Added local fire station | The station's published updates and the Camps PH directory agree on one direct line. The directory credits MDRRMO Daet. [Public emergency directory](https://camps.ph/emergency) |
| Pilar, Sorsogon | Added municipal rescue | The municipal listing uses the number identified for MDRRMO Pilar by BetterGov Sorsogon. [Pilar emergency directory](https://bettersorsogon.org/directory/pilar) |
| Santa Magdalena, Sorsogon | Added municipal rescue, ambulance dispatch and fire | The municipal advisory lists separate lines for the three services. [January 2025 municipal advisory](https://www.santamagdalena.gov.ph/post/updated-hotline-numbers) |
| Siniloan, Laguna | Accepted coverage gap | The municipality's September 2026 fire listings were visible in the search index. The direct page and station mirror returned access errors during the link recheck. |
| Pateros, Metro Manila | Accepted coverage gap | Earlier reports listed dispatch numbers. The review found no reachable current citation for those numbers. |
| San Juan, Metro Manila | Accepted coverage gap | The city emergency operations directory provides a short code. The review found no current public source for a full-length voice dispatch number. [San Juan City directory](https://www.sanjuancity.gov.ph/Makabagong_SJ_Directory) |

## Research history and source limitations

The notes below preserve historical regional research. Some contacts described there were not part of the current app snapshot; those unmatched items are held as recorded above.

The regional notes are a record of the review and its source limitations.

- **NCR.** Updated six Quezon City fire substations and San Juan Medical Center's facility line. Added the Manila Water landline and extension in its documented NCR service areas. Pateros and San Juan have accepted dispatch gaps. Six localities have no full-number utility listing. [Quezon City Fire District](https://quezoncity.gov.ph/departments/quezon-city-fire-station/) · [San Juan Medical Center](https://www.sanjuancity.gov.ph/Makabagong_SJ_SJMC) · [Manila Water customer service report](https://reports.manilawater.com/2024/downloads/Manila-Water-2024-Integrated-Report.pdf#page=125)
- **Ilocos Region.** Added Solsona fire and rescue and Nagbukel rescue coordination. Refreshed the source for Vigan fire and rescue. The Naguilian advisory did not provide a reachable citation for the affected town contacts. [Capurictan hotline directory](https://sites.google.com/view/barangaygovernmentofcapurictan/hotlines) · [Nagbukel emergency information](https://nagbukel.gov.ph/emergency-information/) · [Department of Tourism Vigan emergency directory](https://www.tourism.gov.ph/sports/venues/ilocos-sur-provincial-capitol)
- **Cagayan Valley.** Added the Calayan plant, the Dinapigue utility contact and the Aparri fire station. The Cagayan municipal directory uses Gonzaga as a heading twice. The second entry has a Lasam office email, with insufficient evidence to assign the phone numbers to Lasam. Tuguegarao fire mirror links returned access errors. The review found no current station source for the Batanes fire lines. Ivana, Mahatao and Uyugan have no source-backed rescue listing in the preview. [Cagayan municipal directory](https://pdrrmo.cagayan.gov.ph/cagayan-mdrrmos/) · [National Power Corporation Calayan plant directory](https://www.napocor.gov.ph/wp-content/uploads/Operations/NPC_Missionary_Electrification_Plan_2025-2029.pdf#page=115) · [AURELCO directory](https://www.aurelcomain.com/) · [Aparri emergency directory](https://betteraparri.org/)
- **Central Luzon.** Added Masinloc's station and Olongapo's tactical operations desk, matched other cities and municipalities to police sources, and added Aurora utility, Gapan and Cabanatuan rescue, and Balanga and Cabanatuan medical contacts. Municipal rescue coverage is limited in Aurora, Nueva Ecija and Zambales. The review found no reachable citations for the ZAMECO I alternate lines or Malolos Water District. [May 2025 PNP directory mirror](https://www.scribd.com/document/883302874/For-Website-Pnp-Telephone-Directory-as-of-May-2025) · [AURELCO service center directory](https://www.aurelcomain.com/) · [Gapan emergency directory](https://www.gapancity.com/) · [Cabanatuan emergency directory](https://bettercabanatuan.org/hotlines)
- **CALABARZON.** Added local rescue lines for Taytay, Balayan, Lobo, Mabini, Malvar and San Juan, Batangas. Added an alternate Batangas City rescue number. All Rizal localities have a Manila Water listing for customers in its East Zone service area. The review found no qualifying sources for Naic water or the missing roadside contacts in Quezon and Rizal. [Taytay emergency hotlines](https://www.taytayrizal.gov.ph/emergency-hotlines) · [Batangas State University emergency directory](https://dione.batstate-u.edu.ph/downloads/portal/emergency-contact-numbers.pdf) · [San Juan, Batangas municipal directory](https://www.sanjuanbatangas.gov.ph/contacts) · [Manila Water concession report](https://mediafiles.manilawater.com/public/pages/67163ef88221b2fb530d6f14/documents/zqhxy0s0akhuooh1ifv8w3v7eesymxjm.pdf#page=5)
- **MIMAROPA.** Added the public plant contact in Kalayaan. Direct fire and rescue listings are sparse in Romblon. Local fire coverage is limited in other provinces. The published roadside rules exclude some island provinces. [National Power Corporation Kalayaan plant directory](https://www.napocor.gov.ph/wp-content/uploads/Operations/NPC_Missionary_Electrification_Plan_2025-2029.pdf#page=153) · [AAP towing rules](https://www.aap.org.ph/towing-rules-and-provisions)
- **Bicol.** Added fire listings for Virac, Camaligan and Legazpi, municipal rescue for Virac, Bato and Camaligan, and a second Bato fire number. All 14 Sorsogon municipalities now have both provincial rescue coverage and a publicly sourced local rescue listing. The review found no local roadside provider with documented coverage in Catanduanes or Masbate. [Virac emergency directory](https://virac-catanduanes.gov.ph/transparency/directory/) · [Bato emergency directory](https://batocatanduanes.gov.ph/contact-us/emergency-hotlines/) · [Camaligan emergency hotlines](https://camaligan.gov.ph/contact-us/) · [BetterLegazpi fire directory](https://www.betterlegazpi.org/contact/)
- **Cordillera.** Added Itogon rescue and Luna, Apayao fire and rescue. Local fire and rescue coverage is sparse. The review found no qualifying public source for Tabuk's direct ER number. [September 2026 Itogon emergency directory](https://itogon.gov.ph/2024/02/itogon-emergency-hotlines/) · [Luna, Apayao hotlines](https://lunaapayao.gov.ph/contact/hotline-numbers/)
