# Papa Chinatown: recorded Foley
All selected recordings are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), verified on their Freesound pages and/or page licence links at download. The distribution assets use licensed public HQ preview bytes, not original WAV masters. No oscillator, music or synthetic speech is contained in these files. All files were trimmed, EQ'd, tapered, level-balanced and encoded for web delivery.

| Asset | Original recording and author | Editing |
|---|---|---|
| kettle.mp3 | [FOODKware_Cinematis_KitchenAccessories_CeramicPot_CeramicTop_Put_Remove_Big_02_Freebie — guidofm / Cinematis](https://freesound.org/people/guidofm/sounds/823615/) | Isolated weighty ceramic-pot contact at 9.87s; warm low-mid EQ. |
| mug.mp3 | [Ceramic Lid — FishPlinko](https://freesound.org/people/FishPlinko/sounds/756421/) | Short ceramic lid-on-mug contact. |
| foot-a.mp3, foot-b.mp3 | [footsteps low shoes — Yuval](https://freesound.org/people/Yuval/sounds/209811/) | Separate first and second footsteps, softened top end. |
| chair.mp3 | [Chair Scrape — bangcorrupt](https://freesound.org/people/bangcorrupt/sounds/832998/) | Shortened textured furniture scrape. |
| punch.mp3, hit.mp3, hurt.mp3, heavy-hit.mp3 | [Hits & Fight - Punching — Vrymaa](https://freesound.org/people/Vrymaa/sounds/753427/) | Four different original hits, trimmed and levelled independently. |
| pickup.mp3 | [teacup set down — nikerk](https://freesound.org/people/nikerk/sounds/764772/) | Dry short cup tap. |
| notice.mp3 | [slideCard00 — SilverDubloons](https://freesound.org/people/SilverDubloons/sounds/817575/) | Quiet paper contact for the notice. |
| two-cups.mp3 | [teacup set down — nikerk](https://freesound.org/people/nikerk/sounds/764772/) and [Ceramic Lid — FishPlinko](https://freesound.org/people/FishPlinko/sounds/756421/) | Two distinct quiet ceramic contacts separated by ~0.78s; no finish fanfare. |
| market.mp3 | [urbanmarket2 — kayaker25](https://freesound.org/people/kayaker25/sounds/849935/) | Actual outdoor fair, not claimed to be Chinatown field tape. Source describes a diffuse crowd with no clearly intelligible speech. Crossfaded 16-second loop, further low-passed at 2.05kHz. |


# Son boss: recorded movement and kick Foley
All selected originals are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Used public HQ source copies, trimmed and levelled; no generated sound, speech, or music.

| Game cue | Asset | Source and edit |
|---|---|---|
| Tense stance | boss-stance.mp3, .370 s | [footsteps low shoes — Yuval](https://freesound.org/people/Yuval/sounds/209811/), shift of weight; [slideCard00 — SilverDubloons](https://freesound.org/people/SilverDubloons/sounds/817575/), low-level rustle. |
| Launch | boss-launch.mp3, .370 s | [Plucking an Elastic Band — dsebeste](https://freesound.org/people/dsebeste/sounds/355041/), sharper whip/swish; layered with actual [footsteps low shoes — Yuval](https://freesound.org/people/Yuval/sounds/209811/) for the push-off. |
| First, second and third kick | boss-kick-1/2/3.mp3, .210/.210/.225 s | [Hits & Fight - Punching — Vrymaa](https://freesound.org/people/Vrymaa/sounds/753427/), three different impacts with increasing weight. |
| Landing | boss-landing.mp3, .360 s | [footsteps low shoes — Yuval](https://freesound.org/people/Yuval/sounds/209811/) foot plant, reinforced with a low cut from [Hits & Fight - Punching — Vrymaa](https://freesound.org/people/Vrymaa/sounds/753427/). |

Trigger each stem on its matching animation event. Default test only: stance .00, launch .52, kicks .70/.92/1.14, landing 1.38. Main game should not use this sample timing independently of animation. Decode checked a full pass with FFmpeg on all six final assets.

## Son super moves (Favourite Mug)

Candidate originals (CC0 1.0, confirmed on each Freesound page):
1. [Hi-ya! — spenseriv](https://freesound.org/people/spenseriv/sounds/149267/), 2.100 s before trim.
2. [Heyah.WAV — swarms](https://freesound.org/people/swarms/sounds/456051/), 4.673 s before trim, single stylised martial-arts shout.
Put authorised source files in raw/ as hiya.wav and heyah.wav (or corresponding .mp3 for the public listen preview) and run python finish.py. The source takes remain untouched. Web outputs are mono, softened and front-trimmed, peak -15.4dBFS. No synthetic vocal is used.

Both authentic public preview files were obtained from the player on their official Freesound pages. Although original WAV downloads require login, these public previews reproduce the original performances. Processed assets: boss-kiai-1-short.mp3 (same first performance, pitch-preserving 1.65x tempo for the shorter motion), boss-kiai-2.mp3 (second performance, trimmed only), boss-flip-swish.mp3 ([Plucking an Elastic Band — dsebeste](https://freesound.org/people/dsebeste/sounds/355041/), CC0 1.0, a short lighter EQ and decay cut from the recorded elastic source).
