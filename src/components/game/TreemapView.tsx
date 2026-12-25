/**
 * 交互式 Treemap 展示组件：
 * - 按需 fetch 静态 SVG 并内联进容器（带内存缓存，失败自动降级回 <img>）；
 * - 桌面鼠标悬浮 / 移动端触屏点按任意色块（含无文字极小块），弹出浮层显示完整商品名、分类、占比与金额；
 * - 浮层自动按指针象限定位，防止溢出容器边界。
 */
import { useEffect, useRef, useState } from "preact/hooks";

interface Props {
  src: string;
  alt: string;
}

interface HoverInfo {
  product: string;
  section: string;
  pct: string;
  val: string;
  color: string;
  x: number; // 容器内像素 X
  y: number; // 容器内像素 Y
  flipX: boolean;
  flipY: boolean;
}

const svgCache = new Map<string, string>();

export function TreemapView({ src, alt }: Props) {
  const [svgMarkup, setSvgMarkup] = useState<string | null>(
    () => svgCache.get(src) ?? null
  );
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHover(null);
    const cached = svgCache.get(src);
    if (cached) {
      setSvgMarkup(cached);
      return;
    }

    let cancelled = false;
    fetch(src)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error("fetch failed"))))
      .then((text) => {
        if (cancelled || !text.includes("<svg")) return;
        svgCache.set(src, text);
        setSvgMarkup(text);
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup(null);
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  function inspectEvent(e: PointerEvent) {
    const target = e.target as Element | null;
    const cell = target?.closest?.(".tm-cell");
    const box = wrapRef.current?.getBoundingClientRect();
    if (!cell || !box) {
      setHover(null);
      return;
    }

    const product = cell.getAttribute("data-p");
    if (!product) {
      setHover(null);
      return;
    }

    const x = Math.max(0, Math.min(box.width, e.clientX - box.left));
    const y = Math.max(0, Math.min(box.height, e.clientY - box.top));
    setHover({
      product,
      section: cell.getAttribute("data-s") ?? "",
      pct: cell.getAttribute("data-pct") ?? "",
      val: cell.getAttribute("data-val") ?? "",
      color: cell.getAttribute("data-c") ?? "#6A7A8C",
      x,
      y,
      flipX: x > box.width * 0.56,
      flipY: y > box.height * 0.68,
    });
  }

  return (
    <div
      class="tu-treemap"
      ref={wrapRef}
      onPointerMove={inspectEvent}
      onPointerDown={inspectEvent}
      onPointerLeave={() => setHover(null)}
    >
      {svgMarkup ? (
        <div
          class="tu-treemap-svg"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          width="780"
          height="546"
          decoding="async"
        />
      )}

      {hover && (
        <div
          class="tu-tm-tip"
          role="tooltip"
          style={{
            left: `${hover.x}px`,
            top: `${hover.y}px`,
            transform: `translate(${hover.flipX ? "calc(-100% - 12px)" : "12px"}, ${hover.flipY ? "calc(-100% - 12px)" : "12px"})`,
          }}
        >
          <div class="tu-tm-tip-head">
            <span
              class="tu-tm-tip-dot"
              style={{ background: hover.color }}
              aria-hidden="true"
            />
            <strong>{hover.product}</strong>
          </div>
          <div class="tu-tm-tip-meta">
            <span>{hover.section}</span>
            <span class="tu-tm-tip-num">
              {hover.pct} · {hover.val}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
