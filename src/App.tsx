import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { ArrowDown, CalendarHeart, Check, ChevronDown, Copy, Heart, MoonStar, Plus, Share2, Snowflake, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LINKS, WHATSAPP_PHONE } from "./config";
import {
  formatDate, hasRathausIce, loadDates, makeMessage, MAX_DATES,
  minimumDate, STORAGE_KEY, validDates,
} from "./dates";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const embeddedAssets: Record<string, string> = JSON.parse(
  document.getElementById("embedded-assets")?.textContent ?? "{}",
);
const isStandalone = Object.keys(embeddedAssets).length > 0;
const media = (name: string) => embeddedAssets[name] ?? `${import.meta.env.BASE_URL}images/${name}.webp`;

function Photo({ name, alt, className = "", eager = false }: {
  name: string; alt: string; className?: string; eager?: boolean;
}) {
  return (
    <img className={className} src={media(name)} alt={alt}
      loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
  );
}

function Stars({ className = "" }: { className?: string }) {
  return (
    <div className={`twinkles ${className}`} aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => {
        const style = {
          "--x": `${(i * 43.9 + 12) % 100}%`,
          "--y": `${(i * 27.1 + 4) % 94}%`,
          "--s": `${i % 7 === 0 ? 3 : 1.5}px`,
          "--delay": `${-(i % 9) * 0.53}s`,
          "--duration": `${4 + (i % 5)}s`,
        } as CSSProperties;
        return <span key={i} style={style} />;
      })}
    </div>
  );
}

function ScrollHint({ target }: { target: string }) {
  return (
    <a className="scroll-hint" href={`#${target}`} aria-label="Weiter zum nächsten Abschnitt">
      <span>Scroll weiter</span><ChevronDown size={20} strokeWidth={1.5} />
    </a>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label"><span aria-hidden="true" />{children}</p>;
}

function Cover({ onOpen }: { onOpen: () => void }) {
  return (
    <main className="cover">
      <div className="cover-image"><Photo name="stars" alt="" eager /></div>
      <div className="cover-shade" />
      <Stars />
      <div className="cover-top"><Snowflake size={20} strokeWidth={1.3} /><span>Weihnachten 2026</span></div>
      <div className="cover-content">
        <p className="overline">Hallo, Annchen</p>
        <h1>Lust was zu <em>unternehmen</em>?</h1>
        <br/>
        <button className="primary-button cover-button" onClick={onOpen}>
          Yesssssss!
        </button>
      </div>
      <div className="cover-bottom"><span /> Bitti? <span /></div>
    </main>
  );
}

function DatePicker() {
  const [values, setValues] = useState(loadDates);
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const min = minimumDate();
  const dates = validDates(values, min);
  const message = makeMessage(dates);
  const hasOutsideSeason = dates.some((date) => !hasRathausIce(date));
  const hasInvalidInput = values.some((value) => value && !validDates([value], min).length);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dates)); } catch { /* Optional storage. */ }
  }, [values]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateDate(index: number, value: string) {
    setValues((current) => current.map((date, i) => i === index ? value : date));
    setStatus("");
    setManualCopy(false);
  }

  function addDate() {
    setValues((current) => current.length < MAX_DATES ? [...current, ""] : current);
    setStatus("");
  }

  function removeDate(index: number) {
    setValues((current) => current.length > 1 ? current.filter((_, i) => index !== i) : [""]);
    setStatus("");
  }

  async function copyMessage() {
    if (!message) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(message);
      setStatus("Perfekt! Nachricht in deiner Zwischenablage ♡");
      setManualCopy(false);
    } catch {
      setManualCopy(true);
      setStatus("Du kannst die Nachricht unten markieren und kopieren.");
    }
  }

  async function shareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dates.length || hasInvalidInput) return;
    if (WHATSAPP_PHONE && /^\d{7,15}$/.test(WHATSAPP_PHONE)) {
      window.location.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
      return;
    }
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text: message });
        setStatus("Ich freu mich auf unseren Tag. ♡");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyMessage();
  }

  return (
    <section className="finale" id="termin" aria-labelledby="date-title">
      <div className="finale-image" aria-hidden="true"><Photo name="stars" alt="" /></div>
      <Stars />
      <div className="finale-inner">
        <div className="finale-heading reveal">
          <div className="heart-orbit"><Heart size={27} strokeWidth={1.4} /></div>
          <SectionLabel>Jetzt föhst nur nu du</SectionLabel>
          <h2 id="date-title">Wann gehört<br /> der Tag <em>uns?</em></h2>
          <p>Trog unten einen oder mehr Termine ei. Um den Rest kümmer ich mich.</p>
        </div>
        <form className="date-card reveal" onSubmit={shareMessage}>
          <div className="date-card-heading">
            <CalendarHeart size={24} strokeWidth={1.6} />
            <span>I hob Zeit am...</span>
          </div>
          {values.map((value, i) => (
            <div className="date-row" key={i}>
              <label className="date-field">
                <span>{`Terminchen ${i+1}`}</span>
                <input type="date" min={min} value={value}
                  onChange={(event) => updateDate(i, event.target.value)}
                  aria-label={i === 0 ? "Wunschtermin" : `Alternative ${i}`} />
              </label>
              {i > 0 && <button className="remove-date" type="button" onClick={() => removeDate(i)} aria-label={`Alternative ${i} entfernen`}><X size={20} /></button>}
            </div>
          ))}
          {values.length < MAX_DATES && (
            <button type="button" className="add-date" onClick={addDate}>
              <Plus size={18} /> Und am...
            </button>
          )}
          {hasInvalidInput && <p className="date-note" role="alert">Bitte wähle ein gültiges Datum ab heute.</p>}
          {hasOutsideSeason && (
            <p className="date-note">Da Eistraum hod on mind. einem vo deine Termine nd offen. Is ow auf keinen Fall a Problem! Mia mochn wos ondas wos Spaß mocht.</p>
          )}
          {dates.length > 0 && (
            <div className="date-summary">
              <Check size={17} />
              <span>{dates.map(formatDate).join(" · ")}</span>
            </div>
          )}
          <button type="submit" className="primary-button share-button" disabled={!dates.length || hasInvalidInput}>
            <Share2 size={19} /> Eif mir schicken
          </button>
          <button type="button" className="copy-button" onClick={copyMessage} disabled={!dates.length || hasInvalidInput}>
            <Copy size={16} /> Oder Nachricht kopieren
          </button>
          <p className="form-note">Du entscheidest, an wen du die Termine schickst. Sie werden nicht automatisch gesendet.</p>
          {status && <p className="status-message" role="status">{status}</p>}
          {manualCopy && <textarea aria-label="Nachricht zum Kopieren" readOnly value={message} rows={5} onFocus={(event) => event.target.select()} />}
        </form>
        <div className="closing reveal"><p>Hob di sehr sehr sehr lieb.</p><Heart size={22} strokeWidth={1.4} /></div>
      </div>
    </section>
  );
}

function Story() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const match = gsap.matchMedia();
    match.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.fromTo(".reveal-intro", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.13, ease: "power2.out" });
        gsap.utils.toArray<HTMLElement>(".reveal").forEach((item) => {
          gsap.fromTo(item, { y: 24, opacity: 0.18 }, {
            y: 0, opacity: 1, ease: "power1.out",
            scrollTrigger: { trigger: item, start: "top 94%", end: "top 69%", scrub: 0.5 },
          });
        });
        gsap.utils.toArray<HTMLElement>(".parallax-image").forEach((item) => {
          const frame = item.parentElement;
          if (!frame || item.closest(".ocean-stage")) return;
          gsap.fromTo(item, { yPercent: -3, scale: 1.04 }, {
            yPercent: 3, scale: 1.12, ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.6 },
          });
        });
        gsap.fromTo(".ocean-image-secondary", { opacity: 0, scale: 1.03 }, {
          opacity: 1, scale: 1.1, ease: "none", scrollTrigger: {
            trigger: ".ocean-follow", start: "top 88%", end: "top 20%", scrub: 0.6,
          },
        });
        if (progress.current) {
          gsap.to(progress.current, { scaleX: 1, ease: "none", scrollTrigger: {
            trigger: element, start: "top top", end: "bottom bottom", scrub: true,
          } });
        }
      }, element);
      return () => context.revert();
    });
    let disposed = false;
    void document.fonts?.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => { disposed = true; window.removeEventListener("load", onLoad); match.revert(); };
  }, []);

  return (
    <main className="story" ref={root}>
      <div className="reading-progress" aria-hidden="true"><div ref={progress} /></div>
      <section id="start" className="intro" aria-labelledby="intro-title">
        <div className="intro-image"><Photo name="stars" alt="" eager className="parallax-image" /></div>
        <div className="intro-overlay" />
        <Stars />
        <div className="intro-content">
          <div className="reveal-intro intro-kicker"><Heart size={18} strokeWidth={1.4} /><span>Dann hab ich wohl ins Schwarze getroffen.</span></div>
          <h1 id="intro-title" className="reveal-intro">Ich hab für dich:<br />Ein Tag <em>Wien.</em></h1>
          <p className="reveal-intro">Hat bissl gedauert, aber hier ist es, dein Weihnachtsgeschenk.</p>
          <ScrollHint target="anreise" />
        </div>
      </section>
      <section className="travel chapter" id="anreise" aria-labelledby="travel-title">
        <div className="chapter-inner travel-layout">
          <div className="travel-copy reveal">
            <SectionLabel>Inizio</SectionLabel>
            <h2 id="travel-title">Auf geht's<br /> <em>nach Wien.</em></h2>
            <p>Zug, Auto, ich fahr, du fährst, da müss ma noch a Münze werfen.</p>
            <p className="little-aside">Oba wurst, wir haben den ganzen Tag Zeit.</p>
          </div>
          <figure className="travel-photo photo-frame reveal">
            <Photo name="train" alt="Verschneite Berge vor einem Zugfenster" className="parallax-image" />
            <figcaption>Du wirst DJ sein btw.</figcaption>
          </figure>
        </div>
      </section>
      <section className="cafe chapter" id="kaffee" aria-labelledby="cafe-title">
        <div className="chapter-inner cafe-layout">
          <div className="cafe-copy reveal">
            <SectionLabel>Stazione: uno</SectionLabel>
            <h2 id="cafe-title">Käffchen &amp; <em>Kätzchen</em></h2>
            <p>Station 1 wär's Café Neko. Bissl Kaffee, bissl heiße Schokolade. Hab gehört dort gibts Katzen.</p>
            <p className="little-aside">I wett dei Fav wird Ilvy 💯</p>
          </div>
          <div className="cafe-collage reveal">
            <figure className="cat-photo photo-frame"><Photo name="ilvy" alt="Ein orangefarbener Kater döst im warmen Sonnenlicht" className="parallax-image" /></figure>
            <figure className="coffee-photo photo-frame"><Photo name="coffee" alt="Cappuccino und Croissant auf einem Holztisch" className="parallax-image" /></figure>
            <figure className="cat-portrait photo-frame"><Photo name="cat-portrait" alt="Eine neugierige getigerte Katze mit grünen Augen" className="parallax-image" /></figure>
            <div className="cafe-caption"><span>Des is Ilvy btw</span><a href={LINKS.cafe} target="_blank" rel="noreferrer">Café Neko ansehen</a></div>
          </div>
        </div>
      </section>
      <section className="ocean chapter" id="meer" aria-labelledby="ocean-title">
        <div className="ocean-stage" aria-hidden="true">
          <div className="ocean-image"><Photo name="jellyfish" alt="" /></div>
          <div className="ocean-image ocean-image-secondary"><Photo name="jellyfish-detail" alt="" /></div>
          <div className="ocean-gradient" />
        </div>
        <div className="ocean-content chapter-inner">
          <div className="ocean-copy reveal">
            <SectionLabel>Stazione: due</SectionLabel>
            <h2 id="ocean-title"><em>FIHHHHHHHH.</em></h2>
            <p>Oiso Haus des Meeres. I hoff du woast du nd zu oft dort...</p>
            <a className="subtle-link" href={LINKS.aquarium} target="_blank" rel="noreferrer">Haus des Meeres</a>
          </div>
        </div>
        <div className="ocean-follow chapter-inner">
          <div className="ocean-copy reveal">
            <h2>Am <em>Dach</em><br /> woa i nu nie</h2>
            <p>Am Haus des Meeres soids a richtig cooles Dach mit am banger Ausblick geben. Kenn i nu goa nd. Deaf i ma des mit dir angucken?</p>
          </div>
          <span className="ocean-credit">Fihhhhhhhh</span>
        </div>
      </section>
      <section className="food chapter" id="essen" aria-labelledby="food-title">
        <div className="chapter-inner food-content reveal">
          <div className="food-icon" aria-hidden="true"><span>🥢</span></div>
          <SectionLabel>Stazione: weiter zählen kann i nd</SectionLabel>
          <h2 id="food-title"><em>Happa<br />Happa.</em></h2>
          <p>Essen fassen! Wos genau entscheid ma spontan, ow i wett mia finden an netten Chinesen.</p>
          <p className="little-aside">Mia hom kan Stress.</p>
        </div>
      </section>
      <section className="ice chapter" id="eis" aria-labelledby="ice-title">
        <div className="ice-image"><Photo name="ice" alt="Das abends beleuchtete Wiener Rathaus beim Eistraum" className="parallax-image" /></div>
        <div className="ice-shade" />
        <div className="chapter-inner ice-content">
          <div className="ice-copy reveal">
            <SectionLabel>Wiener Eistraum</SectionLabel>
            <h2 id="ice-title">Du, I &amp;<br /> ziemlich vü <em>Eis.</em></h2>
            <p>Du woitast mir s Eislaufen beibringa.<br /> Do kimm i woi nd aus...</p>
            <p className="little-aside">I hoff i kann danoch nu laufen...</p>
            <div className="weather-note"><Snowflake size={20} strokeWidth={1.5} /><span>Da Wiener Eistraum hod nur begrenzt offen, und Wetter muaß a passen. Sehn ma eh, sonst geh ma bummeln, mia san jo dynamnisch</span></div>
            <a className="subtle-link" href={LINKS.ice} target="_blank" rel="noreferrer">Zur Website</a>
          </div>
        </div>
      </section>
      <section className="stars-chapter chapter" id="sterne" aria-labelledby="stars-title">
        <Stars />
        <div className="chapter-inner stars-content reveal">
          <MoonStar size={37} strokeWidth={1.25} />
          <SectionLabel>Wenn Englein reisen wird sich das Wetter weisen</SectionLabel>
          <h2 id="stars-title">Wie vü <em>Sternchen</em><br /> kriegt unser Tag?</h2>
          <p>Waun Uhrzeit und Wetter passn, suach ma uns a Platzerl zum Stargazen. Sunst moch ma uns entspannt aufn Heimweg.</p>
          <p className="little-aside">Wie der Tag endet, entscheid ma spontan.</p>
          <a className="text-button" href="#termin">Wann hast du Zeit? <ArrowDown size={18} /></a>
        </div>
      </section>
      <DatePicker />
      <footer className="site-footer">
        <details><summary>Bildnachweise</summary>
          <p>Café- und Aquariumbilder sowie Zug und Sternenhimmel sind Stimmungsbilder oder Bilder von der jeweiligen Website, keine Aufnahmen der jeweiligen Stationen. Das Rathausbild zeigt den Eistraum 2005.</p>
          {isStandalone ? <p>Fotografien: <a href="https://images.unsplash.com/photo-1678054055852-0f9d40a24dab">Sternenhimmel</a>, <a href="https://unsplash.com/photos/man-looking-at-mountain-during-daytime-4yAMtrV7zgI">Patrick Robert Doyle</a>, <a href="https://unsplash.com/photos/QNeB8912xmE">Sergey Gorban</a>, <a href="https://unsplash.com/photos/a-cat-sitting-on-a-couch-looking-at-the-camera-5YX5vHVPw1g">Mathieu Deslauriers</a>, <a href="https://images.unsplash.com/photo-1565252556328-92ee4a9a0983">Kaffee</a>, <a href="https://unsplash.com/photos/a-group-of-jellyfish-swimming-in-an-aquarium-s0QI3mDHmNg">Polina Grishma</a>, <a href="https://unsplash.com/photos/a-group-of-jellyfish-swimming-in-a-tank-rkWBwIxzYaQ">Robin Teng</a>, unter der <a href="https://unsplash.com/license">Unsplash License</a>. Rathaus: <a href="https://commons.wikimedia.org/wiki/File:Rathaus_Vienna_Eistraum_2005_Nightshot.JPG">Biho, 2005</a>, komprimiert und ins WebP-Format konvertiert, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</p> : <p>Bildquellen: <a href="./image-credits.html" target="_blank" rel="noreferrer">Websites, Fotografien und Lizenzen</a>.</p>}
        </details>
      </footer>
    </main>
  );
}

export function App() {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);

  function openGift() {
    if (opening) return;
    setOpening(true);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => {
      setOpened(true);
      window.scrollTo(0, 0);
    }, reduceMotion ? 0 : 360);
  }

  return opened
    ? <Story />
    : <div className={`cover-transition ${opening ? "is-opening" : ""}`}><Cover onOpen={openGift} /></div>;
}
