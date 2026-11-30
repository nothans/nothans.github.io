// Shows the live CheerLights color: CheerLights Live's Server-Sent Events feed first, ThingSpeak channel 1417 when the
// live feed cannot be reached. Sets --live on the page, so the string of lights, the swatch, and the link bars follow.
(() => {
  const LIVE = "https://wss.cheerlights.com";
  const THINGSPEAK = "https://api.thingspeak.com/channels/1417/feeds/last.json";
  const nameEl = document.getElementById("name");
  const sourceEl = document.getElementById("source");
  const root = document.documentElement;
  let gotLive = false;
  let fallbackTimer = null;

  // A string of lights in CheerLights Pixel: the joining glyph U+E002, long enough for a wide screen.
  document.getElementById("string").textContent = "".repeat(60);

  const luminance = (hex) => {
    const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  // White or near-black text on the swatch, whichever contrasts more.
  const textOn = (hex) => {
    const l = luminance(hex);
    return (1.05) / (l + 0.05) >= (l + 0.05) / (luminance("#111111") + 0.05) ? "#ffffff" : "#111111";
  };

  const show = (color, hex, from) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex || "") || !color) return;
    root.style.setProperty("--live", hex);
    root.style.setProperty("--on-live", textOn(hex));
    nameEl.textContent = color;
    sourceEl.textContent = from === "live"
      ? "Live from CheerLights. It changes here the moment someone sets a new color."
      : "From the CheerLights channel on ThingSpeak. Checking again every 30 seconds.";
  };

  const fromThingSpeak = async () => {
    try {
      const r = await fetch(THINGSPEAK, { cache: "no-store" });
      const d = await r.json();
      if (!gotLive) show(d.field1, d.field2, "thingspeak");
    } catch {
      if (!gotLive && nameEl.textContent === "...") sourceEl.textContent = "CheerLights could not be reached. Trying again soon.";
    }
  };
  const startFallback = () => {
    if (fallbackTimer || gotLive) return;
    fromThingSpeak();
    fallbackTimer = setInterval(fromThingSpeak, 30000);
  };
  const stopFallback = () => { clearInterval(fallbackTimer); fallbackTimer = null; };

  if ("EventSource" in window) {
    const es = new EventSource(LIVE);
    es.onmessage = (e) => {
      try {
        const d = JSON.parse(e.data);
        gotLive = true;
        stopFallback();
        show(d.color, d.hex, "live");
      } catch { /* a message that is not a color: ignore it */ }
    };
    // EventSource reconnects by itself; until it does, ThingSpeak keeps the color current.
    es.onerror = () => { gotLive = false; startFallback(); };
    setTimeout(() => { if (!gotLive) startFallback(); }, 5000);
  } else {
    startFallback();
  }
})();
