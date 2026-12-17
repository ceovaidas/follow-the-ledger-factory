# Follow The Ledger — video gamykla

Tema → Claude parašo ir patikrina scenarijų → ElevenLabs įgarsina → 3D animacija renderinama GitHub serveriuose (dalimis, vienu metu) → gatavas MP4 atsiranda **Releases**.

## 1. Vienkartinis paruošimas (telefonu, ~5 min)

### Raktai (Secrets)
Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Pridėk:

| Name (tiksliai taip) | Kur gauti |
|---|---|
| `KIE_API_KEY` | kie.ai → API Keys (pigiau). **Arba** vietoj jo `ANTHROPIC_API_KEY` iš console.anthropic.com |
| `ELEVENLABS_API_KEY` | elevenlabs.io → Developers → API Keys → Create (leisk Text to Speech) |

### Balsas
ElevenLabs → Voices → Voice Library → surask **„Alex Carter - Storytelling Voice“** → **Add to my voices**.
Kitas balsas: pakeisk `voice_id` faile `config.json`.

## 2. Video kūrimas

Repo → **Actions** → **Make video** → **Run workflow**:
- **Tema** (angliškai), pvz. `Uncle Nearest whiskey fraud`
- **Trukmė** minutėmis
- **mode**: `full` = viskas iš karto; `script` = tik scenarijus (peržiūrai)

Gatavas video: repo → **Releases** → atsisiųsk `.mp4`.

### Su peržiūra
1. Paleisk su `mode = script`. Scenarijus atsiras `stories/<tema>.json`, o faktų patikra — `stories/<tema>_review.md`.
2. Jei reikia, pataisyk tekstą (`line`) tiesiai GitHub'e (pieštuko ikona).
3. Paleisk dar kartą: lauke **story** įrašyk `stories/<tema>.json`, `mode = full`.

## Kainos (orientacinės)
- Scenarijus: ~$0,10–0,40 per video su kie.ai (oficialus API ~3,5× brangiau).
- Balsas: ~1 ElevenLabs kreditas už simbolį (15 min ≈ 13 500 kreditų).
- Renderis: nemokamas (vieša repozitorija). 15 min video ≈ 1–3 val. (20 dalių vienu metu).

## Struktūra
- `src/engine/` — stilius: personažai (`draw.ts`), judesys (`motion.ts`), kambarys (`set.ts`), aktoriai (`cast.ts`), filmas (`Story.tsx`)
- `factory/` — scenarijus (`write_script.py`), balsas + laiko juosta (`build_job.py`), garsas (`sound.py`), renderis (`render_chunk.mjs`), sujungimas (`assemble.sh`)
- `config.json` — balsas ir modeliai
