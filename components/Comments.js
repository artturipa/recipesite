import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { COMMENT_QUESTION } from "lib/site";

const API = "/api/comments";
const OFFLINE = "Yhteys ei toimi juuri nyt. Yritä hetken päästä uudelleen.";

const formatDay = (iso) => new Date(iso).toLocaleDateString("fi-FI");

export default function Comments({ slug }) {
  const id = useId();
  const [comments, setComments] = useState([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const leave = new AbortController();
    fetch(`${API}?recipe=${encodeURIComponent(slug)}`, { signal: leave.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => setComments(data.comments))
      .catch(() => !leave.signal.aborted && setLoadFailed(true));
    return () => leave.abort();
  }, [slug]);

  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe: slug, ...Object.fromEntries(new FormData(form)) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setComments((all) => [...all, data.comment]);
        setMessage({ text: "Kiitos! Kommenttisi on nyt sivulla." });
        form.reset();
      } else if (res.status === 429 && !data.error) {
        setMessage({ error: true, text: "Lähetit monta kommenttia peräkkäin. Odota hetki." });
      } else {
        setMessage({ error: true, text: data.error || OFFLINE });
      }
    } catch {
      setMessage({ error: true, text: OFFLINE });
    }
    setSending(false);
  }

  return (
    <section className="comments" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Kommentit{comments.length > 0 && ` (${comments.length})`}</h2>
      {loadFailed && <p>Kommentteja ei saatu haettua.</p>}
      {comments.length > 0 && (
        <ol>
          {comments.map((comment) => (
            <li key={comment.id}>
              <strong>{comment.name}</strong>{" "}
              <time dateTime={comment.at}>{formatDay(comment.at)}</time>
              <p>{comment.text}</p>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={send}>
        <h3>Kokeilitko tätä? Kerro miten onnistui!</h3>
        <label>
          Nimi tai nimimerkki
          <input name="name" required maxLength={40} autoComplete="nickname" />
        </label>
        <label>
          Kommentti
          <textarea name="text" required maxLength={1000} rows={4} />
        </label>
        <label>
          {COMMENT_QUESTION}
          <input name="answer" required maxLength={60} autoComplete="off" />
        </label>
        {/* Only bots see and fill in this field. */}
        <div className="extraField" aria-hidden="true">
          <label>
            Jätä tyhjäksi
            <input name="extra" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button type="submit" disabled={sending}>
          {sending ? "Lähetetään…" : "Lähetä kommentti"}
        </button>
        <p role="status" className={message?.error ? "formError" : undefined}>
          {message?.text}
        </p>
        <p className="formNote">
          Nimi ja kommentti näkyvät heti kaikille. <Link href="/tietosuoja">Tietosuoja</Link>
        </p>
      </form>
    </section>
  );
}
