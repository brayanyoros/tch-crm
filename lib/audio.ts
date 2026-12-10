/** A gravação do navegador (webm/mp4 fragmentado) é recusada pela Meta. Aqui vira MP3 (WhatsApp) ou WAV (Instagram). */
const RATE = 16000; // voz; mantém o arquivo pequeno
export async function encodeVoice(rec: Blob, channel: "whatsapp" | "instagram"): Promise<{ blob: Blob; name: string }> {
  const ctx = new AudioContext({ sampleRate: RATE });
  const buf = await ctx.decodeAudioData(await rec.arrayBuffer());
  void ctx.close();
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).forEach((v, i) => (mono[i] += v / buf.numberOfChannels));
  const pcm = Int16Array.from(mono, (v) => Math.max(-1, Math.min(1, v)) * 0x7fff);
  if (channel === "instagram") return { blob: wav(pcm), name: "audio.wav" };
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const enc = new Mp3Encoder(1, buf.sampleRate, 64), parts: BlobPart[] = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(new Uint8Array(enc.encodeBuffer(pcm.subarray(i, i + 1152))));
  parts.push(new Uint8Array(enc.flush()));
  return { blob: new Blob(parts, { type: "audio/mpeg" }), name: "audio.mp3" };
}
function wav(pcm: Int16Array) {
  const h = new DataView(new ArrayBuffer(44)), s = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  s(0, "RIFF"); h.setUint32(4, 36 + pcm.byteLength, true); s(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, RATE, true); h.setUint32(28, RATE * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); s(36, "data"); h.setUint32(40, pcm.byteLength, true);
  return new Blob([h, pcm.slice()], { type: "audio/wav" });
}
