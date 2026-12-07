import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import { useHistory } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';

type GraphNode = {
  id: string;
  title: string;
  category: string;
  path: string;
  deg: number;
};

type GraphEdge = { source: string; target: string };

type GraphData = {
  nodeCount: number;
  edgeCount: number;
  categories: string[];
  nodes: GraphNode[];
  edges: GraphEdge[];
};

type SimNode = GraphNode & {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type SimEdge = { a: SimNode; b: SimNode };

const CATEGORY_COLORS: Record<string, string> = {
  码农: '#3b82f6',
  学习: '#10b981',
  notebooks: '#8b5cf6',
  读书笔记: '#f59e0b',
  分享: '#ec4899',
  思考: '#14b8a6',
  数学: '#06b6d4',
  周报: '#84cc16',
  毛选: '#ef4444',
  archived: '#94a3b8',
  其它: '#64748b',
};

function colorOf(category: string) {
  return CATEGORY_COLORS[category] || '#64748b';
}

function isDarkTheme() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function docHref(id: string) {
  if (id === '/') return '/';
  return id.endsWith('/') ? id : id + '/';
}

export default function KnowledgeGraphPage() {
  const history = useHistory();
  const dataUrl = useBaseUrl('/graph-data.json');

  const [data, setData] = useState<GraphData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('全部');
  const [showIsolated, setShowIsolated] = useState(false);
  const [stats, setStats] = useState('加载中…');
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const simRef = useRef({
    nodes: [] as SimNode[],
    edges: [] as SimEdge[],
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    alpha: 1,
    hover: null as SimNode | null,
    dragNode: null as SimNode | null,
    pan: false,
    moved: false,
    lastMouse: { x: 0, y: 0 },
    pinchDist: 0,
    raf: 0 as number,
    W: 0,
    H: 0,
  });

  useEffect(() => {
    let cancelled = false;
    fetch(dataUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json: GraphData) => {
        if (!cancelled) setData(json);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message || '加载失败');
      });
    return () => {
      cancelled = true;
    };
  }, [dataUrl]);

  const filtered = useMemo(() => {
    if (!data) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };
    let nodes = data.nodes;
    if (category !== '全部') nodes = nodes.filter((n) => n.category === category);
    if (!showIsolated) nodes = nodes.filter((n) => n.deg > 0);
    const idSet = new Set(nodes.map((n) => n.id));
    const edges = data.edges.filter((e) => idSet.has(e.source) && idSet.has(e.target));
    // 分类过滤后，若隐藏孤立，再按当前边重算连通
    if (!showIsolated && category !== '全部') {
      const deg = new Map<string, number>();
      for (const e of edges) {
        deg.set(e.source, (deg.get(e.source) || 0) + 1);
        deg.set(e.target, (deg.get(e.target) || 0) + 1);
      }
      nodes = nodes.filter((n) => (deg.get(n.id) || 0) > 0);
      const idSet2 = new Set(nodes.map((n) => n.id));
      return {
        nodes,
        edges: edges.filter((e) => idSet2.has(e.source) && idSet2.has(e.target)),
      };
    }
    return { nodes, edges };
  }, [data, category, showIsolated]);

  const stopLoop = useCallback(() => {
    cancelAnimationFrame(simRef.current.raf);
  }, []);

  const startSimulation = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    stopLoop();
    const sim = simRef.current;

    const map = new Map<string, SimNode>();
    filtered.nodes.forEach((n) => {
      map.set(n.id, { ...n, x: 0, y: 0, vx: 0, vy: 0 });
    });
    const edges: SimEdge[] = [];
    const seen = new Set<string>();
    filtered.edges.forEach((e) => {
      const a = map.get(e.source);
      const b = map.get(e.target);
      if (!a || !b) return;
      const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      edges.push({ a, b });
    });
    const nodes = [...map.values()];
    const R = Math.max(120, nodes.length * 8);
    nodes.forEach((nd, i) => {
      const ang = (i / Math.max(1, nodes.length)) * Math.PI * 2;
      nd.x = R * Math.cos(ang) + (Math.random() - 0.5) * 40;
      nd.y = R * Math.sin(ang) + (Math.random() - 0.5) * 40;
    });
    sim.nodes = nodes;
    sim.edges = edges;
    sim.alpha = 1;
    setStats(`${nodes.length} 个节点 · ${edges.length} 条链接`);

    const resize = () => {
      sim.W = wrap.clientWidth;
      sim.H = wrap.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = sim.W * dpr;
      canvas.height = sim.H * dpr;
      canvas.style.width = sim.W + 'px';
      canvas.style.height = sim.H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    sim.offsetX = sim.W / 2;
    sim.offsetY = sim.H / 2;
    sim.scale = Math.min(1, 480 / Math.max(R * 2, 1));

    const sx = (x: number) => x * sim.scale + sim.offsetX;
    const sy = (y: number) => y * sim.scale + sim.offsetY;
    const wx = (px: number) => (px - sim.offsetX) / sim.scale;
    const wy = (py: number) => (py - sim.offsetY) / sim.scale;
    const radiusOf = (nd: SimNode) => 5 + Math.min(16, Math.sqrt(nd.deg) * 3.5);

    const tick = () => {
      const k = 0.02 * sim.alpha;
      const n = sim.nodes;
      // 斥力：节点多时做隔行采样以保帧率
      const step = n.length > 350 ? 2 : 1;
      for (let i = 0; i < n.length; i += step) {
        const a = n[i];
        if (a === sim.dragNode) continue;
        for (let j = i + 1; j < n.length; j += step) {
          const b = n[j];
          if (b === sim.dragNode) continue;
          let dx = a.x - b.x;
          let dy = a.y - b.y;
          const d2 = dx * dx + dy * dy + 0.01;
          const f = 1800 / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          a.vx += fx;
          a.vy += fy;
          b.vx -= fx;
          b.vy -= fy;
        }
      }
      for (const e of sim.edges) {
        const dx = e.b.x - e.a.x;
        const dy = e.b.y - e.a.y;
        const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
        const f = (d - 100) * 0.018 * sim.alpha;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        if (e.a !== sim.dragNode) {
          e.a.vx += fx;
          e.a.vy += fy;
        }
        if (e.b !== sim.dragNode) {
          e.b.vx -= fx;
          e.b.vy -= fy;
        }
      }
      for (const nd of n) {
        if (nd === sim.dragNode) continue;
        nd.vx += -nd.x * 0.0035 * sim.alpha;
        nd.vy += -nd.y * 0.0035 * sim.alpha;
        nd.vx *= 0.86;
        nd.vy *= 0.86;
        nd.x += nd.vx * k * 20;
        nd.y += nd.vy * k * 20;
      }
      if (sim.alpha > 0.015) sim.alpha *= 0.988;
      else sim.alpha = 0;
    };

    const draw = () => {
      const dark = isDarkTheme();
      const labelColor = dark ? '#F4F0EB' : '#2E2B29'; // Arena --text-primary
      const edgeColor = dark ? 'rgba(199, 194, 188, 0.24)' : 'rgba(103, 98, 91, 0.28)'; // Arena 暖石连线色
      ctx.clearRect(0, 0, sim.W, sim.H);
      ctx.lineWidth = 1;
      ctx.strokeStyle = edgeColor;
      for (const e of sim.edges) {
        ctx.beginPath();
        ctx.moveTo(sx(e.a.x), sy(e.a.y));
        ctx.lineTo(sx(e.b.x), sy(e.b.y));
        ctx.stroke();
      }
      for (const nd of sim.nodes) {
        const x = sx(nd.x);
        const y = sy(nd.y);
        const r = radiusOf(nd) * Math.max(0.45, sim.scale);
        const hover = sim.hover === nd;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = colorOf(nd.category);
        ctx.globalAlpha = hover ? 1 : 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        if (hover) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = dark ? '#fff' : '#111';
          ctx.stroke();
        }
        if (sim.scale > 0.55 || hover) {
          ctx.fillStyle = labelColor;
          ctx.font = `${hover ? '600 ' : ''}${Math.max(10, 11 * sim.scale)}px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`;
          ctx.textAlign = 'center';
          const label = nd.title.length > 18 ? nd.title.slice(0, 17) + '…' : nd.title;
          ctx.fillText(label, x, y - r - 4);
        }
      }
    };

    const loop = () => {
      if (sim.alpha > 0) tick();
      draw();
      sim.raf = requestAnimationFrame(loop);
    };
    loop();

    // 暴露给事件处理器
    (sim as any)._sx = sx;
    (sim as any)._sy = sy;
    (sim as any)._wx = wx;
    (sim as any)._wy = wy;
    (sim as any)._radiusOf = radiusOf;
    (sim as any)._resize = resize;
  }, [filtered, stopLoop]);

  useEffect(() => {
    if (!data) return;
    startSimulation();
    return stopLoop;
  }, [data, filtered, startSimulation, stopLoop]);

  useEffect(() => {
    const onResize = () => {
      const resize = (simRef.current as any)._resize;
      if (typeof resize === 'function') resize();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const nodeAt = useCallback((px: number, py: number, pad = 4) => {
    const sim = simRef.current;
    const sx = (sim as any)._sx as (x: number) => number;
    const sy = (sim as any)._sy as (y: number) => number;
    const radiusOf = (sim as any)._radiusOf as (n: SimNode) => number;
    if (!sx) return null;
    for (let i = sim.nodes.length - 1; i >= 0; i--) {
      const nd = sim.nodes[i];
      const r = radiusOf(nd) * Math.max(0.45, sim.scale) + pad;
      const dx = px - sx(nd.x);
      const dy = py - sy(nd.y);
      if (dx * dx + dy * dy <= r * r) return nd;
    }
    return null;
  }, []);

  const kick = useCallback(() => {
    simRef.current.alpha = Math.max(simRef.current.alpha, 0.55);
  }, []);

  const zoomAt = useCallback((px: number, py: number, factor: number) => {
    const sim = simRef.current;
    const wx = (sim as any)._wx as ((x: number) => number) | undefined;
    const wy = (sim as any)._wy as ((y: number) => number) | undefined;
    if (!wx || !wy) {
      sim.scale = Math.min(3.2, Math.max(0.12, sim.scale * factor));
      return;
    }
    const wx0 = wx(px);
    const wy0 = wy(py);
    sim.scale = Math.min(3.2, Math.max(0.12, sim.scale * factor));
    sim.offsetX = px - wx0 * sim.scale;
    sim.offsetY = py - wy0 * sim.scale;
  }, []);

  const zoomByButton = (factor: number) => {
    const sim = simRef.current;
    zoomAt(sim.W / 2, sim.H / 2, factor);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.12 : 1 / 1.12);
    };
    canvas.addEventListener('wheel', onWheelNative, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheelNative);
  }, [data, zoomAt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const point = (t: Touch) => {
      const rect = canvas.getBoundingClientRect();
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    };

    const onTouchStart = (e: TouchEvent) => {
      const sim = simRef.current;
      sim.moved = false;
      if (e.touches.length === 2) {
        const a = point(e.touches[0]);
        const b = point(e.touches[1]);
        sim.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        sim.dragNode = null;
        sim.pan = false;
        setTip(null);
        return;
      }
      if (e.touches.length !== 1) return;
      const p = point(e.touches[0]);
      // Larger hit area on touch
      const nd = nodeAt(p.x, p.y, 14);
      if (nd) {
        sim.dragNode = nd;
      } else {
        sim.pan = true;
        sim.lastMouse = { x: p.x, y: p.y };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const sim = simRef.current;
      const wx = (sim as any)._wx as (x: number) => number;
      const wy = (sim as any)._wy as (y: number) => number;

      if (e.touches.length === 2) {
        const a = point(e.touches[0]);
        const b = point(e.touches[1]);
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (sim.pinchDist > 0) {
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          zoomAt(midX, midY, dist / sim.pinchDist);
          sim.moved = true;
        }
        sim.pinchDist = dist;
        return;
      }

      if (e.touches.length !== 1) return;
      const p = point(e.touches[0]);
      if (sim.dragNode && wx) {
        sim.moved = true;
        sim.dragNode.x = wx(p.x);
        sim.dragNode.y = wy(p.y);
        sim.dragNode.vx = 0;
        sim.dragNode.vy = 0;
        kick();
      } else if (sim.pan) {
        const dx = p.x - sim.lastMouse.x;
        const dy = p.y - sim.lastMouse.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) sim.moved = true;
        sim.offsetX += dx;
        sim.offsetY += dy;
        sim.lastMouse = { x: p.x, y: p.y };
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      const sim = simRef.current;
      if (e.touches.length === 0) {
        if (!sim.moved && sim.dragNode) {
          history.push(docHref(sim.dragNode.id));
        }
        sim.dragNode = null;
        sim.pan = false;
        sim.pinchDist = 0;
      } else if (e.touches.length === 1) {
        const p = point(e.touches[0]);
        sim.pinchDist = 0;
        sim.dragNode = null;
        sim.pan = true;
        sim.lastMouse = { x: p.x, y: p.y };
      }
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('touchcancel', onTouchEnd);
    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [data, history, zoomAt, nodeAt, kick]);

  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nd = nodeAt(px, py);
    const sim = simRef.current;
    sim.moved = false;
    if (nd) {
      sim.dragNode = nd;
    } else {
      sim.pan = true;
      sim.lastMouse = { x: px, y: py };
    }
  };

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const sim = simRef.current;
    const wx = (sim as any)._wx as (x: number) => number;
    const wy = (sim as any)._wy as (y: number) => number;
    const sx = (sim as any)._sx as (x: number) => number;
    const sy = (sim as any)._sy as (y: number) => number;
    if (sim.dragNode && wx) {
      sim.moved = true;
      sim.dragNode.x = wx(px);
      sim.dragNode.y = wy(py);
      sim.dragNode.vx = 0;
      sim.dragNode.vy = 0;
      kick();
    } else if (sim.pan) {
      const dx = px - sim.lastMouse.x;
      const dy = py - sim.lastMouse.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) sim.moved = true;
      sim.offsetX += dx;
      sim.offsetY += dy;
      sim.lastMouse = { x: px, y: py };
    } else {
      const nd = nodeAt(px, py);
      sim.hover = nd;
      canvas.style.cursor = nd ? 'pointer' : 'grab';
      if (nd && sx) {
        setTip({ text: nd.title, x: sx(nd.x), y: sy(nd.y) });
      } else {
        setTip(null);
      }
    }
  };

  const onMouseUp = () => {
    simRef.current.dragNode = null;
    simRef.current.pan = false;
  };

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (simRef.current.moved) return;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const nd = nodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (nd) history.push(docHref(nd.id));
  };

  const categories = ['全部', ...(data?.categories || [])];

  return (
    <Layout title="知识图谱" description="文档间链接关系的力导向知识图谱">
      <div className="kg-page">
        <div className="kg-toolbar">
          <div className="kg-toolbar-left">
            <h1 className="kg-title">知识图谱</h1>
            <span className="kg-sub">{stats}</span>
          </div>
          <div className="kg-toolbar-right">
            <label className="kg-field">
              分类
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="按分类筛选"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="kg-check">
              <input
                type="checkbox"
                checked={showIsolated}
                onChange={(e) => setShowIsolated(e.target.checked)}
              />
              孤立节点
            </label>
            <div className="kg-zoom">
              <button type="button" className="kg-btn kg-btn-icon" onClick={() => zoomByButton(1 / 1.25)} aria-label="缩小">
                −
              </button>
              <button type="button" className="kg-btn kg-btn-icon" onClick={() => zoomByButton(1.25)} aria-label="放大">
                +
              </button>
            </div>
            <button type="button" className="kg-btn" onClick={() => startSimulation()}>
              重新布局
            </button>
          </div>
        </div>

        {error && (
          <div className="kg-error">
            无法加载图谱数据：{error}。请先运行 <code>node scripts/build-graph-data.js</code>。
          </div>
        )}

        <div className="kg-canvas-wrap" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="kg-canvas"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            onClick={onClick}
          />
          {tip && (
            <div className="kg-tip" style={{ left: tip.x, top: tip.y }}>
              {tip.text}
            </div>
          )}
          <div className="kg-legend">
            <span className="kg-hint-desktop">滚轮缩放 · 拖拽节点 · 点击打开 · 拖空白平移</span>
            <span className="kg-hint-mobile">双指缩放 · 拖拽平移 · 点按打开</span>
            <div className="kg-swatches">
              {(data?.categories || [])
                .filter((c) => category === '全部' || c === category)
                .slice(0, 8)
                .map((c) => (
                  <span key={c} className="kg-swatch">
                    <i style={{ background: colorOf(c) }} />
                    {c}
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .kg-page {
          display: flex;
          flex-direction: column;
          height: calc(100vh - var(--ifm-navbar-height));
          height: calc(100dvh - var(--ifm-navbar-height));
          background: var(--ifm-background-color);
        }
        .kg-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 20px;
          border-bottom: 1px solid var(--ifm-color-emphasis-200);
          background: var(--ifm-background-surface-color);
        }
        .kg-toolbar-left { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
        .kg-title { margin: 0; font-size: 1.15rem; font-weight: 700; }
        .kg-sub { font-size: 12px; color: var(--ifm-color-emphasis-600); }
        .kg-toolbar-right { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
        .kg-field {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; color: var(--ifm-color-emphasis-700);
        }
        .kg-field select {
          border: 1px solid var(--ifm-color-emphasis-300);
          border-radius: 6px;
          padding: 4px 8px;
          background: var(--ifm-background-color);
          color: var(--ifm-font-color-base);
          max-width: 42vw;
        }
        .kg-check {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; user-select: none;
        }
        .kg-zoom { display: flex; gap: 4px; }
        .kg-btn {
          border: 1px solid var(--ifm-color-emphasis-300);
          background: var(--ifm-background-color);
          color: var(--ifm-font-color-base);
          border-radius: 6px;
          padding: 5px 12px;
          font-size: 13px;
          cursor: pointer;
          min-height: 32px;
        }
        .kg-btn-icon {
          width: 36px;
          padding: 0;
          font-size: 18px;
          line-height: 1;
          font-weight: 600;
        }
        .kg-btn:hover { border-color: var(--ifm-color-primary); color: var(--ifm-color-primary); }
        .kg-error {
          padding: 10px 20px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 13px;
        }
        .kg-canvas-wrap {
          flex: 1;
          position: relative;
          overflow: hidden;
          min-height: 320px;
          touch-action: none;
        }
        .kg-canvas {
          display: block;
          width: 100%;
          height: 100%;
          cursor: grab;
          touch-action: none;
        }
        .kg-canvas:active { cursor: grabbing; }
        .kg-tip {
          position: absolute;
          pointer-events: none;
          background: #1f2329;
          color: #fff;
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 6px;
          transform: translate(-50%, -130%);
          white-space: nowrap;
          z-index: 10;
          max-width: 280px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .kg-legend {
          position: absolute;
          left: 14px;
          bottom: 14px;
          font-size: 11.5px;
          color: var(--ifm-color-emphasis-600);
          background: var(--ifm-background-surface-color);
          border: 1px solid var(--ifm-color-emphasis-200);
          border-radius: 8px;
          padding: 8px 10px;
          max-width: min(420px, calc(100% - 28px));
        }
        .kg-hint-mobile { display: none; }
        .kg-swatches {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 6px;
        }
        .kg-swatch {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .kg-swatch i {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        @media (max-width: 640px) {
          .kg-toolbar { padding: 8px 10px; gap: 8px; }
          .kg-toolbar-right { gap: 8px; width: 100%; }
          .kg-title { font-size: 1rem; }
          .kg-sub { font-size: 11px; }
          .kg-field, .kg-check { font-size: 12px; }
          .kg-btn { padding: 6px 10px; font-size: 12px; }
          .kg-legend {
            left: 8px;
            right: 8px;
            bottom: 8px;
            max-width: none;
            padding: 6px 8px;
            font-size: 11px;
          }
          .kg-hint-desktop { display: none; }
          .kg-hint-mobile { display: inline; }
          .kg-tip { max-width: 70vw; }
        }
      `}</style>
    </Layout>
  );
}
