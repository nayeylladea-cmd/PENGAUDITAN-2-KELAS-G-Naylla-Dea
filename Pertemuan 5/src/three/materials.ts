import * as THREE from 'three';

export interface MaterialLibrary {
  toonGradient: THREE.DataTexture;
  floorTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  creditScreenTexture: THREE.CanvasTexture;
  crateManifestTexture: THREE.CanvasTexture;
  slabTop: THREE.MeshStandardMaterial;
  slabSide: THREE.MeshToonMaterial;
  buildingWall: THREE.MeshToonMaterial;
  buildingRoof: THREE.MeshToonMaterial;
  woodDesk: THREE.MeshToonMaterial;
  steelTrim: THREE.MeshStandardMaterial;
  glassWindow: THREE.MeshStandardMaterial;
  truckBody: THREE.MeshToonMaterial;
  truckCab: THREE.MeshToonMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  chromeRim: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshToonMaterial;
  foliage: THREE.MeshToonMaterial;
  trunk: THREE.MeshToonMaterial;
  ghostWire: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  verifiedEmerald: THREE.MeshToonMaterial;
  anomalyMaterials: Record<'inv18102' | 'bl14883' | 'inv18103' | 'inv18105', THREE.MeshToonMaterial>;
  dispose: () => void;
}

function createFourStepToonGradient(): THREE.DataTexture {
  const steps = new Uint8Array([82, 148, 210, 255]);
  const tex = new THREE.DataTexture(steps, 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(24, 24, 27, 0.52)');
  grad.addColorStop(0.55, 'rgba(24, 24, 27, 0.22)');
  grad.addColorStop(1, 'rgba(24, 24, 27, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFloorDiagramTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1536;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base architectural concrete
  ctx.fillStyle = '#ecece7';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = '#dcdcd5';
  ctx.lineWidth = 2;
  const step = 64;
  for (let x = 0; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Logistics loop road connecting the 4 departments
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 74;
  ctx.lineJoin = 'round';
  ctx.strokeRect(270, 210, 996, 604);

  // Dashed center line
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 5;
  ctx.setLineDash([24, 20]);
  ctx.strokeRect(270, 210, 996, 604);
  ctx.restore();

  // Four Zone Pads
  const drawZonePad = (
    x: number,
    y: number,
    w: number,
    h: number,
    accent: string,
    title: string,
    sub: string
  ) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, w, h);

    // Top accent bar on pad
    ctx.fillStyle = accent;
    ctx.fillRect(x + 6, y + 6, w - 12, 14);

    // Zone text
    ctx.fillStyle = '#18181b';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, x + 22, y + h - 42);
    ctx.fillStyle = '#52525b';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(sub, x + 22, y + h - 18);
  };

  // Top-left in texture = Kiri Belakang (-6, -3): Fiktif / Arsip
  drawZonePad(110, 88, 390, 290, '#ef4444', 'ZONA ARSIP & KONFIRMASI', 'INV-18102 · SA 505');
  // Top-right = Kanan Belakang (+5, -3): Penagihan & AR
  drawZonePad(1036, 88, 390, 290, '#eab308', 'DEPT. PENAGIHAN & AR', 'INV-18103 · OVERPRICE');
  // Bottom-left = Kiri Depan (-6, +3): Penjualan & Kredit
  drawZonePad(110, 646, 390, 290, '#a855f7', 'DEPT. PENJUALAN & KREDIT', 'INV-18105 · OVER LIMIT');
  // Bottom-right = Kanan Depan (+5, +3): Gudang & Pengiriman
  drawZonePad(1036, 646, 390, 290, '#f97316', 'GUDANG & PENGIRIMAN', 'BL-14883 · UNBILLED');

  // Loading bay hazard stripes in Gudang zone
  ctx.save();
  ctx.beginPath();
  ctx.rect(1056, 676, 350, 28);
  ctx.clip();
  ctx.fillStyle = '#f97316';
  ctx.fillRect(1056, 676, 350, 28);
  ctx.fillStyle = '#18181b';
  for (let sx = 1040; sx < 1430; sx += 28) {
    ctx.beginPath();
    ctx.moveTo(sx, 704);
    ctx.lineTo(sx + 14, 704);
    ctx.lineTo(sx + 28, 676);
    ctx.lineTo(sx + 14, 676);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Center Company Stamp on Floor
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(588, 444, 360, 136);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(588, 444, 360, 136);
  ctx.fillStyle = '#334155';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PT NUSANTARA UTAMA', 768, 502);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('SIKLUS PENJUALAN · FY 2023', 768, 536);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCreditScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(14, 16, 228, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px monospace';
  ctx.fillText('CREDIT LIMIT OVERRIDE', 22, 33);

  // Bar graph
  ctx.fillStyle = '#334155';
  ctx.fillRect(16, 60, 224, 24);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(16, 60, 210, 24);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 13px monospace';
  ctx.fillText('LIMIT: Rp 200M', 16, 112);
  ctx.fillStyle = '#f87171';
  ctx.fillText('ORDER: Rp 320M (!)', 16, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCrateManifestTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fb923c';
  ctx.fillRect(0, 0, 256, 256);

  // Crate planks
  ctx.strokeStyle = '#c2410c';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.beginPath();
  ctx.moveTo(10, 10);
  ctx.lineTo(246, 246);
  ctx.moveTo(246, 10);
  ctx.lineTo(10, 246);
  ctx.stroke();

  // Manifest label sticker
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(46, 76, 164, 104);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 76, 164, 104);

  ctx.fillStyle = '#18181b';
  ctx.font = '700 20px monospace';
  ctx.fillText('BL-14883', 68, 114);
  ctx.fillStyle = '#ea580c';
  ctx.font = '700 16px sans-serif';
  ctx.fillText('UNBILLED 29/12', 64, 146);
  ctx.fillStyle = '#52525b';
  ctx.font = '600 13px monospace';
  ctx.fillText('FOB SHIPPING PT', 64, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialLibrary(maxAnisotropy: number): MaterialLibrary {
  const toonGradient = createFourStepToonGradient();
  const floorTexture = createFloorDiagramTexture(maxAnisotropy);
  const contactShadowTexture = createContactShadowTexture();
  const creditScreenTexture = createCreditScreenTexture(maxAnisotropy);
  const crateManifestTexture = createCrateManifestTexture(maxAnisotropy);

  const slabTop = new THREE.MeshStandardMaterial({
    map: floorTexture,
    roughness: 0.85,
    metalness: 0.04,
  });

  const slabSide = new THREE.MeshToonMaterial({
    color: 0xcbd5e1,
    gradientMap: toonGradient,
  });

  const buildingWall = new THREE.MeshToonMaterial({
    color: 0xffffff,
    gradientMap: toonGradient,
  });

  const buildingRoof = new THREE.MeshToonMaterial({
    color: 0xd4d4d8,
    gradientMap: toonGradient,
  });

  const woodDesk = new THREE.MeshToonMaterial({
    color: 0xc27838,
    gradientMap: toonGradient,
  });

  const steelTrim = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.32,
    metalness: 0.72,
  });

  const glassWindow = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.76,
  });

  const truckBody = new THREE.MeshToonMaterial({
    color: 0x0284c7,
    gradientMap: toonGradient,
  });

  const truckCab = new THREE.MeshToonMaterial({
    color: 0xf8fafc,
    gradientMap: toonGradient,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.05,
  });

  const chromeRim = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.88,
  });

  const cardboard = new THREE.MeshToonMaterial({
    color: 0xd6b07c,
    gradientMap: toonGradient,
  });

  const foliage = new THREE.MeshToonMaterial({
    color: 0x4ade80,
    gradientMap: toonGradient,
  });

  const trunk = new THREE.MeshToonMaterial({
    color: 0x78350f,
    gradientMap: toonGradient,
  });

  const ghostWire = new THREE.MeshStandardMaterial({
    color: 0xfecaca,
    roughness: 0.4,
    metalness: 0.1,
    transparent: true,
    opacity: 0.45,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x18181b,
    transparent: true,
    opacity: 0.82,
  });

  const verifiedEmerald = new THREE.MeshToonMaterial({
    color: 0x10b981,
    gradientMap: toonGradient,
  });

  const anomalyMaterials = {
    inv18102: new THREE.MeshToonMaterial({
      color: 0xef4444,
      emissive: new THREE.Color(0x7f1d1d),
      emissiveIntensity: 0.25,
      gradientMap: toonGradient,
    }),
    bl14883: new THREE.MeshToonMaterial({
      color: 0xf97316,
      emissive: new THREE.Color(0x7c2d12),
      emissiveIntensity: 0.2,
      gradientMap: toonGradient,
      map: crateManifestTexture,
    }),
    inv18103: new THREE.MeshToonMaterial({
      color: 0xeab308,
      emissive: new THREE.Color(0x713f12),
      emissiveIntensity: 0.22,
      gradientMap: toonGradient,
    }),
    inv18105: new THREE.MeshToonMaterial({
      color: 0xa855f7,
      emissive: new THREE.Color(0x581c87),
      emissiveIntensity: 0.22,
      gradientMap: toonGradient,
    }),
  };

  const allDisposables: Array<{ dispose: () => void }> = [
    toonGradient,
    floorTexture,
    contactShadowTexture,
    creditScreenTexture,
    crateManifestTexture,
    slabTop,
    slabSide,
    buildingWall,
    buildingRoof,
    woodDesk,
    steelTrim,
    glassWindow,
    truckBody,
    truckCab,
    tireRubber,
    chromeRim,
    cardboard,
    foliage,
    trunk,
    ghostWire,
    inkLine,
    verifiedEmerald,
    ...Object.values(anomalyMaterials),
  ];

  return {
    toonGradient,
    floorTexture,
    contactShadowTexture,
    creditScreenTexture,
    crateManifestTexture,
    slabTop,
    slabSide,
    buildingWall,
    buildingRoof,
    woodDesk,
    steelTrim,
    glassWindow,
    truckBody,
    truckCab,
    tireRubber,
    chromeRim,
    cardboard,
    foliage,
    trunk,
    ghostWire,
    inkLine,
    verifiedEmerald,
    anomalyMaterials,
    dispose: () => {
      allDisposables.forEach((d) => d.dispose());
    },
  };
}

export function addInkOutline(
  mesh: THREE.Mesh,
  lineMaterial: THREE.LineBasicMaterial,
  thresholdAngle = 22
): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, lineMaterial);
  line.raycast = () => {}; // Never block raycasting
  mesh.add(line);
  return line;
}
