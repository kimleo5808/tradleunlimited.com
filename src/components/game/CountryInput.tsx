/**
 * 国家输入框 + 自动补全（前缀优先，↑↓ 选择，Enter 提交，Esc 关闭）
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { suggestCountries, type Country } from "../../lib/countries";

interface Props {
  disabled: boolean;
  onSubmit: (raw: string) => void;
}

export function CountryInput({ disabled, onSubmit }: Props) {
  const [value, setValue] = useState("");
  const [items, setItems] = useState<Country[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const update = (v: string) => {
    setValue(v);
    const s = v.trim() ? suggestCountries(v, 5) : [];
    setItems(s);
    setActive(s.length ? 0 : -1);
    setOpen(s.length > 0);
  };

  const submit = (name?: string) => {
    const raw = (name ?? (active >= 0 && open ? items[active]?.name : undefined) ?? value).trim();
    if (!raw) return;
    onSubmit(raw);
    setValue("");
    setItems([]);
    setOpen(false);
    setActive(-1);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
      setOpen(true);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((a) => (a - 1 + items.length) % items.length);
      setOpen(true);
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div class="tu-input-wrap" ref={wrapRef}>
      <div class="tu-input-row">
        <input
          ref={inputRef}
          class="tu-input"
          type="text"
          value={value}
          placeholder="Country, territory..."
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          disabled={disabled}
          aria-label="Guess a country"
          aria-expanded={open}
          role="combobox"
          aria-autocomplete="list"
          onInput={(e) => update((e.target as HTMLInputElement).value)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          class="tu-btn tu-btn-guess"
          disabled={disabled || !value.trim()}
          onClick={() => submit()}
        >
          🌍 Guess
        </button>
      </div>
      {open && (
        <ul class="tu-suggest" role="listbox">
          {items.map((c, i) => (
            <li
              key={c.code}
              role="option"
              aria-selected={i === active}
              class={`tu-suggest-item${i === active ? " tu-suggest-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => submit(c.name)}
            >
              {c.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
