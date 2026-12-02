import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { contactPanelStrings } from "./i18n/strings/ContactPanel";
import { supplierDealStrings } from "./i18n/strings/SupplierDeal";
import { gap, useLang, useT } from "./i18n";
import { STORES } from "./stores";
import { PalletDock, useDockReview } from "./PalletDock";
import { useOpenStatus } from "./useOpenStatus";
import "./contact.css";

/**
 * Contact sheet modal centered over the dark backdrop, filled in one step at a
 * time: need → details → reply-to → review.
 * On wide screens the store phones sit top-right and the supplier perks
 * sit around it as compact peelable stickers.
 */

export type Topic = "stock" | "shop" | "other";

/** The ids are the structure; every visible word for them lives in `contactPanelStrings`. */
const TOPICS: Array<{ id: Topic }> = [{ id: "stock" }, { id: "shop" }, { id: "other" }];

const STEPS = ["need", "details", "reply", "review"] as const;
const LAST = STEPS.length - 1;

type Fields = {
  name: string;
  email: string;
  phone: string;
  message: string;
  volume: string;
  store: string;
};

/** A flag per field; the wording is looked up in the current language when it renders. */
type Errors = Partial<Record<"name" | "email" | "message", boolean>>;

const EMPTY: Fields = { name: "", email: "", phone: "", message: "", volume: "", store: "" };

const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** What blocks leaving a step; only details (message) and reply-to (name, email) have rules. */
function check(step: number, values: Fields): Errors {
  const errors: Errors = {};
  if (step === 1 && values.message.trim().length < 3) errors.message = true;
  if (step === 2) {
    if (!values.name.trim()) errors.name = true;
    if (!emailOk(values.email.trim())) errors.email = true;
  }
  return errors;
}

/** Clean monochrome stroke icons for the three desks: shipping box, storefront, chat bubble. */
function TopicIcon({ id }: { id: Topic }) {
  if (id === "stock") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </svg>
    );
  }
  if (id === "shop") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 9l1.5-5h15L21 9" />
        <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M5 12v8h14v-8" />
        <path d="M10 20v-5h4v5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z" />
    </svg>
  );
}

const STICKERS = [{ look: "sun" }, { look: "lilac" }, { look: "star" }, { look: "tomato" }] as const;

/** One supplier perk as a foil sticker: the shine follows the pointer, a click peels it back to show a note. */
const Sticker = memo(function Sticker({ item, index }: { item: (typeof STICKERS)[number]; index: number }) {
  const s = useT(contactPanelStrings);
  const text = s.stickers[item.look];
  const [peeled, setPeeled] = useState(false);
  const shineFrame = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  useEffect(() => () => cancelAnimationFrame(shineFrame.current), []);

  const shine = (event: ReactPointerEvent<HTMLLIElement>) => {
    const el = event.currentTarget;
    point.current = { x: event.clientX, y: event.clientY };
    if (shineFrame.current) return;
    shineFrame.current = requestAnimationFrame(() => {
      shineFrame.current = 0;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      el.style.setProperty("--mx", ((point.current.x - box.left) / box.width).toFixed(3));
      el.style.setProperty("--my", ((point.current.y - box.top) / box.height).toFixed(3));
    });
  };
  const rest = (event: ReactPointerEvent<HTMLLIElement>) => {
    cancelAnimationFrame(shineFrame.current);
    shineFrame.current = 0;
    event.currentTarget.style.removeProperty("--mx");
    event.currentTarget.style.removeProperty("--my");
  };

  return (
    <li
      data-look={item.look}
      data-peeled={peeled || undefined}
      style={{ "--i": index } as CSSProperties}
      onPointerMove={shine}
      onPointerLeave={rest}
    >
      <p className="ct-reveal" aria-hidden={!peeled}>
        <small>{s.psst}</small>
        {text.under}
      </p>
      <button className="ct-peel" type="button" aria-pressed={peeled} onClick={() => setPeeled((p) => !p)}>
        <span className="ct-face">
          {item.look === "star" ? (
            <span className="ct-holo">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path id="ct-arc-top" d="M26 54a24 24 0 0 1 48 0" fill="none" />
                <path id="ct-arc-bottom" d="M21.5 54a28.5 28.5 0 0 0 57 0" fill="none" />
                <text className="ct-holo-arc" textAnchor="middle">
                  <textPath href="#ct-arc-top" startOffset="50%">
                    ★ {text.kicker} ★
                  </textPath>
                </text>
                <text className="ct-holo-arc" textAnchor="middle">
                  <textPath href="#ct-arc-bottom" startOffset="50%">
                    {text.line}
                  </textPath>
                </text>
                <text className="ct-holo-big" x="50" y="62" textAnchor="middle">
                  {text.big}
                </text>
              </svg>
              <span className="sr-only">{s.stickerSay(text.kicker, text.big, text.line)}</span>
            </span>
          ) : (
            <>
              <small>{text.kicker}</small>
              <strong>{text.big}</strong>
              <span className="ct-face-line">{text.line}</span>
            </>
          )}
        </span>
        <span className="ct-flap-wrap" aria-hidden="true">
          <span className="ct-flap" />
        </span>
      </button>
    </li>
  );
});

export function ContactPanel({
  open,
  topic,
  onTopic,
  onClose,
}: {
  open: boolean;
  topic: Topic;
  onTopic: (topic: Topic) => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const stepHead = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const sentRef = useRef(false);
  const advance = useRef(0);
  const focusStep = useRef(0);
  const againFrame = useRef(0);
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [dir, setDir] = useState(1);
  const [seenTopic, setSeenTopic] = useState(topic);
  const [docketNo] = useState(() => String(1995 + Math.floor(Math.random() * 7900)).padStart(4, "0"));
  const status = useOpenStatus(open);

  const s = useT(contactPanelStrings);
  const { lang } = useLang();
  // The proof points are the same ones Suppliers shows, so both pages say them the same way.
  const proof = useT(supplierDealStrings).proof;
  const current = s.topics[topic];

  // Opened from another button with a different topic: start again from step 1 so the change is visible.
  if (topic !== seenTopic) {
    setSeenTopic(topic);
    setStep(0);
    setReached(0);
    setErrors({});
    setSent(false);
    setValues((v) => ({ ...v, volume: "", store: "" }));
  }

  useEffect(() => {
    sentRef.current = sent;
  }, [sent]);

  useEffect(() => () => {
    window.clearTimeout(advance.current);
    window.clearTimeout(focusStep.current);
    cancelAnimationFrame(againFrame.current);
  }, []);

  const resetSheet = useCallback(() => {
    setValues((v) => ({ ...EMPTY, name: v.name, email: v.email }));
    setErrors({});
    setSent(false);
    setStep(0);
    setReached(0);
  }, []);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("ct-lock");
    const focus = window.setTimeout(() => {
      (sentRef.current ? thanks.current : panel.current)?.focus({ preventScroll: true });
    }, 80);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const nodes = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), textarea, input, select")].filter(
        (el) => !el.hasAttribute("disabled") && el.tabIndex >= 0 && el.offsetParent !== null,
      );
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current || !panel.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focus);
      window.clearTimeout(advance.current);
      window.clearTimeout(focusStep.current);
      cancelAnimationFrame(againFrame.current);
      document.documentElement.classList.remove("ct-lock");
      window.removeEventListener("keydown", onKey);
      back?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open || !sent) return;
    const t = window.setTimeout(resetSheet, 480);
    return () => window.clearTimeout(t);
  }, [open, sent, resetSheet]);

  const set = (key: keyof Fields) => (event: { target: { value: string } }) => {
    const value = event.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  /** Show a step, with any problems found, and focus the first one (or the step's heading). */
  const land = (to: number, found: Errors = {}) => {
    window.clearTimeout(advance.current);
    window.clearTimeout(focusStep.current);
    setErrors(found);
    setDir(to >= step ? 1 : -1);
    setStep(to);
    setReached((r) => Math.max(r, to));
    focusStep.current = window.setTimeout(() => {
      const invalid = found.message ? messageInput : found.name ? nameInput : found.email ? emailInput : stepHead;
      invalid.current?.focus({ preventScroll: true });
    }, 60);
  };

  /** Move to a step; going forward checks every step from `from` and stops on the first problem. */
  const goTo = (target: number, from = step) => {
    for (let i = from; i < target; i += 1) {
      const found = check(i, values);
      if (Object.keys(found).length) return land(i, found);
    }
    land(target);
  };

  const pickTopic = (next: Topic) => {
    window.clearTimeout(advance.current);
    if (sent) resetSheet();
    // Clear only the topic-specific extras, keep name/email/message.
    if (next !== topic) setValues((v) => ({ ...v, volume: "", store: "" }));
    setSeenTopic(next);
    onTopic(next);
  };

  const addSuggestion = (text: string) => {
    setValues((v) => {
      if (!v.message.trim()) return { ...v, message: `${text} — ` };
      if (v.message.toLocaleLowerCase().includes(text.toLocaleLowerCase())) return v;
      return { ...v, message: `${v.message.trim()} ${text.toLowerCase()} ` };
    });
    if (errors.message) setErrors((e) => ({ ...e, message: undefined }));
    messageInput.current?.focus();
  };

  const onTopicKey = (event: KeyboardEvent) => {
    const i = TOPICS.findIndex((item) => item.id === topic);
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (i + delta + TOPICS.length) % TOPICS.length;
    pickTopic(TOPICS[next].id);
    event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  };

  /** Clicking a ticket picks it and, after the stub has slid over, turns the page. */
  const chooseTopic = (next: Topic) => {
    pickTopic(next);
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(() => goTo(1), 320);
  };

  const sellStock = () => {
    pickTopic("stock");
    land(1);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (sent) return;
    if (step < LAST) {
      goTo(step + 1);
      return;
    }
    // Last guard: something may have been cleared after it was checked.
    for (let i = 0; i < LAST; i += 1) {
      const found = check(i, values);
      if (Object.keys(found).length) return land(i, found);
    }
    setSent(true);
    window.clearTimeout(focusStep.current);
    focusStep.current = window.setTimeout(() => thanks.current?.focus({ preventScroll: true }), 40);
  };

  const again = () => {
    resetSheet();
    againFrame.current = window.requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true }));
  };

  const first = values.name.trim().split(/\s+/)[0];
  const volume = useDockReview(values.volume);
  const store = STORES.find((item) => item.id === values.store);
  const nextLabel = step < LAST ? s.nextStep(s.steps[STEPS[step + 1]]) : s.send;

  return (
    <div className="ct" data-open={open || undefined} inert={!open} aria-hidden={!open}>
      <div className="ct-scrim" onClick={onClose} />
      <div
        className="ct-dialog"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ct-title"
        tabIndex={-1}
        onClick={(event) => event.target === event.currentTarget && onClose()}
      >
        <header className="ct-head">
          <h2 id="ct-title">{s.title}</h2>
          <p className="ct-lede">
            {s.lede}
            {topic !== "stock" && (
              <>
                {" "}
                <button className="ct-switch" type="button" onClick={sellStock}>
                  {s.sellStock} <span aria-hidden="true">→</span>
                </button>
              </>
            )}
          </p>
        </header>

        <button className="ct-close" type="button" onClick={onClose} aria-label={s.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="ct-board">
          <div className="ct-sheet">
            <div className="ct-sheet-body">
              <div className="ct-docket-bar">
                <span className="ct-ref">
                  {s.docketNo}
                  {gap(lang)}
                  {docketNo}
                </span>
                <div className="ct-docket-to">
                  <span>{s.docketTo}</span>
                  <strong className="ct-desk-pill" key={topic}>
                    {current.desk}
                  </strong>
                </div>
              </div>

              {sent ? (
                <div className="ct-done">
                  <span className="ct-check" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <h3 ref={thanks} tabIndex={-1}>
                    {s.thanks(first)}
                  </h3>
                  <p>{s.sentNote(current.desk.toLowerCase(), <b>{values.email.trim()}</b>)}</p>
                  <div className="ct-done-actions">
                    <button className="ct-send" type="button" onClick={again}>
                      {s.sendAnother}
                    </button>
                    <button className="ct-text" type="button" onClick={onClose}>
                      {s.close}
                    </button>
                  </div>
                </div>
              ) : (
                <form className="ct-form" onSubmit={submit} noValidate>
                  <nav className="ct-steps" aria-label={s.formSteps} style={{ "--p": step / LAST } as CSSProperties}>
                    <ol>
                      {STEPS.map((id, index) => (
                        <li key={id} data-state={index < step ? "done" : index === step ? "now" : "todo"}>
                          <button
                            type="button"
                            onClick={() => goTo(index)}
                            disabled={index > reached || index === step}
                            aria-current={index === step ? "step" : undefined}
                          >
                            <span className="ct-step-dot" aria-hidden="true">
                              {index < step ? (
                                <svg viewBox="0 0 16 16">
                                  <path d="M3.5 8.5l3 3 6-6.5" />
                                </svg>
                              ) : (
                                index + 1
                              )}
                            </span>
                            <span className="ct-steps-label">{s.steps[id]}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </nav>

                  <div className="ct-step" key={step} data-dir={dir}>
                    {step === 0 && (
                      <fieldset className="ct-group">
                        <legend>
                          <h3 ref={stepHead} tabIndex={-1}>
                            {s.whatNeed}
                          </h3>
                        </legend>
                        <div
                          className="ct-topics"
                          role="radiogroup"
                          aria-label={s.whatNeed}
                          onKeyDown={onTopicKey}
                          style={{ "--sel": TOPICS.findIndex((item) => item.id === topic) } as CSSProperties}
                        >
                          {TOPICS.map((item) => {
                            const checked = item.id === topic;
                            const text = s.topics[item.id];
                            return (
                              <button
                                key={item.id}
                                className="ct-topic"
                                type="button"
                                role="radio"
                                aria-checked={checked}
                                tabIndex={checked ? 0 : -1}
                                onClick={() => chooseTopic(item.id)}
                              >
                                <span className="ct-topic-icon" aria-hidden="true">
                                  <TopicIcon id={item.id} />
                                </span>
                                <span className="ct-topic-text">
                                  <b>{text.label}</b>
                                  <small>{text.sub}</small>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {topic === "stock" && (
                          <ul className="ct-proof-mini" aria-label={s.suppliersWhy}>
                            {proof.map(([big, small]) => (
                              <li key={small}>
                                <b>{big}</b> {small}
                              </li>
                            ))}
                          </ul>
                        )}
                      </fieldset>
                    )}

                    {step === 1 && (
                      <div className="ct-group">
                        <div className="ct-step-head">
                          <h3 ref={stepHead} tabIndex={-1}>
                            {current.ask}
                          </h3>
                          <p className="ct-hint">{current.hint}</p>
                        </div>

                        {topic === "stock" && <PalletDock value={values.volume} onChange={(volume) => setValues((v) => ({ ...v, volume }))} />}

                        {topic === "shop" && (
                          <label className="ct-field">
                            <span>
                              {s.whichStore} <small>{s.optional}</small>
                            </span>
                            <select name="store" value={values.store} onChange={set("store")}>
                              <option value="">{s.anyStore}</option>
                              {STORES.map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.name} — {item.address.split(",")[0]}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        <div className="ct-sub">
                          <p className="ct-q" id="ct-msg-q">
                            {s.yourMessage}
                          </p>
                          <div className="ct-suggest" aria-label={s.ideas}>
                            {current.suggestions.map((text) => (
                              <button key={text} type="button" className="ct-chip" onClick={() => addSuggestion(text)}>
                                + {text}
                              </button>
                            ))}
                          </div>
                          <label className="ct-field">
                            <span className="sr-only">{s.yourMessage}</span>
                            <textarea
                              ref={messageInput}
                              name="message"
                              value={values.message}
                              onChange={set("message")}
                              placeholder={current.placeholder}
                              rows={4}
                              aria-invalid={!!errors.message}
                              aria-describedby={errors.message ? "ct-err-message" : undefined}
                            />
                            {errors.message && (
                              <em id="ct-err-message" className="ct-err">
                                {s.errors.message}
                              </em>
                            )}
                          </label>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="ct-group">
                        <div className="ct-step-head">
                          <h3 ref={stepHead} tabIndex={-1}>
                            {s.whereReply}
                          </h3>
                          <p className="ct-hint">{s.replyHint}</p>
                        </div>
                        <div className="ct-who">
                          <label className="ct-field">
                            <span>{s.yourName}</span>
                            <input
                              ref={nameInput}
                              type="text"
                              name="name"
                              value={values.name}
                              onChange={set("name")}
                              autoComplete="name"
                              placeholder={s.nameExample}
                              aria-invalid={!!errors.name}
                              aria-describedby={errors.name ? "ct-err-name" : undefined}
                            />
                            {errors.name && (
                              <em id="ct-err-name" className="ct-err">
                                {s.errors.name}
                              </em>
                            )}
                          </label>
                          <label className="ct-field">
                            <span>{s.email}</span>
                            <input
                              ref={emailInput}
                              type="email"
                              name="email"
                              value={values.email}
                              onChange={set("email")}
                              autoComplete="email"
                              inputMode="email"
                              placeholder="you@example.com"
                              aria-invalid={!!errors.email}
                              aria-describedby={errors.email ? "ct-err-email" : undefined}
                            />
                            {errors.email && (
                              <em id="ct-err-email" className="ct-err">
                                {s.errors.email}
                              </em>
                            )}
                          </label>
                          <label className="ct-field ct-field-wide">
                            <span>
                              {s.phone} <small>{s.optional}</small>
                            </span>
                            <input
                              type="tel"
                              name="phone"
                              value={values.phone}
                              onChange={set("phone")}
                              autoComplete="tel"
                              inputMode="tel"
                              placeholder={s.phoneHint}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="ct-group">
                        <div className="ct-step-head">
                          <h3 ref={stepHead} tabIndex={-1}>
                            {s.allGood}
                          </h3>
                          <p className="ct-hint">{s.lastLook(current.desk.toLowerCase())}</p>
                        </div>
                        <dl className="ct-review">
                          <div>
                            <dt>{s.review.need}</dt>
                            <dd>
                              {current.label}
                              {volume && <small>{volume}</small>}
                              {topic === "shop" && <small>{store ? store.name : s.review.anyStore}</small>}
                            </dd>
                            <button type="button" className="ct-edit" onClick={() => goTo(0)} aria-label={s.review.editNeed}>
                              {s.review.edit}
                            </button>
                          </div>
                          <div>
                            <dt>{s.review.message}</dt>
                            <dd className="ct-review-msg">“{values.message.trim()}”</dd>
                            <button type="button" className="ct-edit" onClick={() => goTo(1)} aria-label={s.review.editMessage}>
                              {s.review.edit}
                            </button>
                          </div>
                          <div>
                            <dt>{s.review.replyTo}</dt>
                            <dd>
                              {values.name.trim()}
                              <small>{values.email.trim()}</small>
                              {values.phone.trim() && <small>{values.phone.trim()}</small>}
                            </dd>
                            <button type="button" className="ct-edit" onClick={() => goTo(2)} aria-label={s.review.editContact}>
                              {s.review.edit}
                            </button>
                          </div>
                        </dl>
                      </div>
                    )}
                  </div>

                  <div className="ct-nav">
                    {step > 0 && (
                      <button className="ct-back" type="button" onClick={() => goTo(step - 1)}>
                        <span aria-hidden="true">←</span> {s.back}
                      </button>
                    )}
                    <button className="ct-send" type="submit" data-last={step === LAST || undefined}>
                      {nextLabel} <span aria-hidden="true">{step === LAST ? "✓" : "→"}</span>
                    </button>
                  </div>
                  {step === LAST && <p className="ct-note">{s.note}</p>}
                </form>
              )}
            </div>
          </div>
        </div>

        <section className="ct-stores" aria-labelledby="ct-stores-title">
          <div className="ct-stores-head">
            <p id="ct-stores-title">{s.callStore}</p>
            <span className={`ct-stores-status${status.open ? " open" : ""}`}>
              <i /> {status.short}
            </span>
          </div>
          <ul>
            {STORES.map((item) => (
              <li key={item.id}>
                <a href={`tel:${item.phone.replace(/\s/g, "")}`} style={{ "--sc": item.color } as CSSProperties}>
                  <i aria-hidden="true" />
                  <b>{item.name}</b>
                  <span>{item.phone}</span>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4.5 3.5h3l1.5 4-2 1.2a9 9 0 0 0 4.3 4.3l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A13 13 0 0 1 3 5a1.5 1.5 0 0 1 1.5-1.5z" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="ct-peel-hint" aria-hidden="true">
          {s.peelHint}
        </p>
        <ul className="ct-stickers" aria-label={s.suppliersWhy}>
          {STICKERS.map((item, index) => (
            <Sticker key={item.look} item={item} index={index} />
          ))}
        </ul>

        <p className="sr-only" role="status">
          {sent ? s.sentStatus : s.stepOf(step + 1, STEPS.length, s.steps[STEPS[step]])}
        </p>
      </div>
    </div>
  );
}
