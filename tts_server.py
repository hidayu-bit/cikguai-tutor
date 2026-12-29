import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
import edge_tts

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

AUDIO_CACHE: dict[tuple, bytes] = {}

class TTSRequest(BaseModel):
    text: str
    tutor: str = "Ruby"
    language: str = "Bahasa Melayu"
    speed: float = 1.0

@app.post("/api/tts")
async def generate_tts(req: TTSRequest):
    tutor_clean = req.tutor.strip().lower()
    lang_clean = req.language.strip().lower()

    is_ruby = "ruby" in tutor_clean
    is_bm = any(k in lang_clean for k in ["melayu", "bm", "ms", "malay"])
    is_zh = any(k in lang_clean for k in ["中文", "zh", "chinese", "mandarin", "cina"])

    clean_text = re.sub(r"_{2,}", ", ", req.text).strip()

    cache_key = (clean_text, is_ruby, is_bm, is_zh, round(req.speed, 2))
    if cache_key in AUDIO_CACHE:
        return Response(content=AUDIO_CACHE[cache_key], media_type="audio/mpeg")

    if is_bm:
        voice = "ms-MY-YasminNeural" if is_ruby else "ms-MY-OsmanNeural"
    elif is_zh:
        voice = "zh-CN-XiaoxiaoNeural" if is_ruby else "zh-CN-YunxiNeural"
    else:
        voice = "en-US-AriaNeural" if is_ruby else "en-US-GuyNeural"

    rate_pct = int(round((req.speed - 1.0) * 100))
    rate_str = f"{rate_pct:+d}%"

    # Log ke Render supaya kita boleh nampak tepat-tepat voice apa yang dipilih
    print(f"[TTS] tutor={req.tutor!r} lang={req.language!r} -> voice={voice} rate={rate_str}")

    communicate = edge_tts.Communicate(
        text=clean_text,
        voice=voice,
        rate=rate_str,
        pitch="+0Hz"
    )

    audio_bytes = b""
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_bytes += chunk["data"]

    AUDIO_CACHE[cache_key] = audio_bytes
    return Response(content=audio_bytes, media_type="audio/mpeg")