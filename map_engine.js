window.ReliefMapEngine = (function () {
  const BASE_W = 760, BASE_H = 470;
  const nodes = [
    { id: 0, name: "Warehouse Depot", x: 75,  y: 236, type: "warehouse", tag: "HUB" },
    { id: 1, name: "City Hospital",   x: 240, y: 86,  type: "hospital",  tag: "MED" },
    { id: 2, name: "School Shelter",  x: 240, y: 386, type: "school",    tag: "SHL" },
    { id: 3, name: "Fire Station",    x: 345, y: 236, type: "fire",      tag: "FIR" },
    { id: 4, name: "Relief Camp",     x: 480, y: 86,  type: "camp",      tag: "CMP" },
    { id: 5, name: "Power Grid Hub",  x: 480, y: 386, type: "power",     tag: "PWR" },
    { id: 6, name: "Hill Town",       x: 560, y: 236, type: "town",      tag: "TWN" },
    { id: 7, name: "Flooded Village", x: 685, y: 236, type: "village",   tag: "VLG" }
  ];

  const edges = [
    { u: 0, v: 1, dist: 10, blocked: false, pts: [[75, 236], [115, 86], [240, 86]] },
    { u: 0, v: 2, dist: 8,  blocked: false, pts: [[75, 236], [115, 386], [240, 386]] },
    { u: 0, v: 3, dist: 7,  blocked: false, pts: [[75, 236], [345, 236]] },
    { u: 1, v: 3, dist: 6,  blocked: false, pts: [[240, 86], [295, 165], [345, 236]] },
    { u: 2, v: 3, dist: 5,  blocked: false, pts: [[240, 386], [295, 305], [345, 236]] },
    { u: 1, v: 4, dist: 9,  blocked: false, pts: [[240, 86], [480, 86]] },
    { u: 3, v: 4, dist: 11, blocked: false, pts: [[345, 236], [415, 155], [480, 86]] },
    { u: 3, v: 6, dist: 8,  blocked: false, pts: [[345, 236], [560, 236]] },
    { u: 2, v: 5, dist: 9,  blocked: false, pts: [[240, 386], [480, 386]] },
    { u: 5, v: 6, dist: 7,  blocked: false, pts: [[480, 386], [525, 310], [560, 236]] },
    { u: 4, v: 7, dist: 12, blocked: false, pts: [[480, 86], [625, 145], [685, 236]] },
    { u: 6, v: 7, dist: 6,  blocked: false, pts: [[560, 236], [685, 236]] }
  ];

  function findEdge(a, b) {
    return edges.find((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a));
  }

  function dijkstra(start, goal) {
    const dist = Array(nodes.length).fill(Infinity);
    const prev = Array(nodes.length).fill(-1);
    const seen = Array(nodes.length).fill(false);
    dist[start] = 0;
    for (let i = 0; i < nodes.length; i++) {
      let u = -1;
      for (let j = 0; j < nodes.length; j++) {
        if (!seen[j] && (u === -1 || dist[j] < dist[u])) u = j;
      }
      if (u === -1 || dist[u] === Infinity) break;
      seen[u] = true;
      for (const e of edges) {
        if (e.blocked) continue;
        const v = e.u === u ? e.v : (e.v === u ? e.u : -1);
        if (v !== -1 && !seen[v] && dist[u] + e.dist < dist[v]) {
          dist[v] = dist[u] + e.dist;
          prev[v] = u;
        }
      }
    }
    const path = [];
    if (dist[goal] !== Infinity) {
      for (let c = goal; c !== -1; c = prev[c]) path.unshift(c);
    }
    return { dist: dist[goal], path };
  }

  function clearSegmentCount(nodePath) {
    let count = 0;
    for (let i = 0; i < nodePath.length - 1; i++) {
      const e = findEdge(nodePath[i], nodePath[i + 1]);
      if (!e || e.blocked) break;
      count++;
    }
    return count;
  }

  function drawScene(ctx, w, h, state, now) {
    const sx = w / BASE_W, sy = h / BASE_H;
    ctx.fillStyle = "#EFEBF8";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = state.tint;
    ctx.fillRect(0, 0, w, h);

    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const e of edges) {
      const pts = e.pts.map(([x, y]) => [x * sx, y * sy]);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.strokeStyle = e.blocked ? "#DC2626" : "#334155";
      ctx.lineWidth = 9; ctx.stroke();
    }

    if (state.path.length > 1 && clearSegmentCount(state.path) === state.path.length - 1) {
      for (let i = 0; i < state.path.length - 1; i++) {
        const e = findEdge(state.path[i], state.path[i + 1]);
        const fwd = e.u === state.path[i] && e.v === state.path[i + 1];
        const pts = (fwd ? e.pts : [...e.pts].reverse()).map(([x, y]) => [x * sx, y * sy]);
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.strokeStyle = "#10B981"; ctx.lineWidth = 10; ctx.stroke();
      }
    }

    for (const n of nodes) {
      const x = n.x * sx, y = n.y * sy;
      ctx.fillStyle = n.id === state.targetId ? "#DB2777" : "#312E81";
      ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(n.tag, x, y);
    }

    if (state.vehicle === "heli") {
      const u = nodes[0], v = nodes[state.targetId];
      const x = (u.x + (v.x - u.x) * state.progress) * sx;
      const y = (u.y + (v.y - u.y) * state.progress) * sy;
      ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    } else if (state.vehicle === "truck" && state.activePath.length > 1) {
      const safe = clearSegmentCount(state.activePath);
      const segs = state.activePath.length - 1;
      const idx = Math.min(Math.floor(state.progress * safe), Math.max(0, safe - 1));
      const e = findEdge(state.activePath[idx], state.activePath[idx + 1]);
      if (e && !e.blocked) {
        const p = nodes[state.activePath[idx + 1]];
        ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.arc(p.x * sx, p.y * sy + Math.sin(now * 0.01) * 2, 11, 0, Math.PI * 2); ctx.fill();
      }
      if (safe < segs && state.progress >= safe / segs) state.onBlockedStop();
    }
  }

  return { nodes, edges, dijkstra, clearSegmentCount, drawScene };
})();
