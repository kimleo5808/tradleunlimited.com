/**
 * 国家输入框 + 自动补全
 * - 聚焦即弹全量国家列表（带 iso2 代码，滚动浏览），输入时过滤
 * - ↑↓ 选择，Enter 提交，Esc 关闭
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { countries, suggestCountries, type Country } from "../../lib/countries";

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
  const listRef = useRef<HTMLUListElement>(null);

  const allSorted = useMemo(
    () => [...countries].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // 键盘导航时保持选中项在可视区
  useEffect(() => {
    if (active < 0) return;
    listRef.current
      ?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const showList = (v: string) => {
    if (v.trim()) {
      const s = suggestCountries(v, 8);
      setItems(s);
      setActive(s.length ? 0 : -1);
      setOpen(s.length > 0);
    } else {
      // 空输入：浏览模式，全量列表，不预选（防误提交）
      setItems(allSorted);
      setActive(-1);
      setOpen(true);
    }
  };

  const update = (v: string) => {
    setValue(v);
    showList(v);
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
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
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
          onFocus={() => showList(value)}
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
        <ul class="tu-suggest" role="listbox" ref={listRef}>
          {items.map((c, i) => (
            <li
              key={c.code}
              role="option"
              aria-selected={i === active}
              class={`tu-suggest-item${i === active ? " tu-suggest-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => submit(c.name)}
            >
              <span class="tu-suggest-code" aria-hidden="true">{c.code}</span>
              {c.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
