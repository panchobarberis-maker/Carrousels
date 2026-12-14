import json, base64, urllib.request, sys
# Evan Lange ElevenLabs voice. API key is injected by the session proxy (never commit a key).
text = ("Texas harassment law covers companies with just one employee. Texas employment lawyer here. "
"Most discrimination laws only cover employers with fifteen or more employees. "
"But since 2021, Texas sexual harassment law covers employers with even one employee, "
"and it can also hold individual supervisors responsible. "
"Employers have to take prompt action once they know, or should have known, about it. "
"If it's happening to you, report it in writing, keep copies, and note dates and witnesses. "
"I'm Evan Lange, and I own one of Texas's top-rated employment law firms. "
"Save this, share it with someone who needs it, and follow for more.")
body = json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
  "voice_settings": {"stability": 0.5, "similarity_boost": 0.85, "style": 0.15, "use_speaker_boost": True}}).encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/UIXLbQ8EMGlgO4vrvz5O/with-timestamps?output_format=mp3_44100_192",
  data=body, headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
d = json.load(urllib.request.urlopen(req))
open("vo.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
json.dump({"text": text, "alignment": d["alignment"]}, open("vo_align.json", "w"))
print("ok", d["alignment"]["character_end_times_seconds"][-1])
