# Neural TTS via edge-tts (needs internet) -> mp3 + word timings JSON.
# Usage: py voice_edge.py "<text>" out.mp3 hi-IN-SwaraNeural +0% +0Hz
import asyncio, json, sys, edge_tts
async def main(text, out, voice, rate, pitch="+0Hz"):
    import os, ssl, aiohttp
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")  # only behind a proxy
    ca = os.environ.get("SSL_CERT_FILE")
    kw = {"proxy": px, "connector": aiohttp.TCPConnector(ssl=ssl.create_default_context(cafile=ca) if ca else ssl.create_default_context())} if px else {}
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary", **kw)
    words = []
    with open(out, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": words.append({"w": ch["text"], "t": ch["offset"] / 1e7})
    json.dump(words, open(out.rsplit(".",1)[0] + ".json", "w", encoding="utf-8"), ensure_ascii=False)
import time
for attempt in range(5):  # the free voice service sometimes drops the connection
    try:
        asyncio.run(main(*sys.argv[1:6]))
        break
    except Exception as e:
        if attempt == 4:
            raise
        print(f"voice retry {attempt + 1}: {type(e).__name__}", file=sys.stderr)
        time.sleep(3 * (attempt + 1))
