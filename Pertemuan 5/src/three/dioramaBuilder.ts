import * as THREE from 'three';
import type { AnomalyId } from '../data/auditCases';
import { addInkOutline, type MaterialLibrary } from './materials';

export interface AnomalyVisualRig {
  id: AnomalyId;
  group: THREE.Group;
  artifact: THREE.Object3D;
  beaconRing: THREE.Mesh;
  beaconMaterial: THREE.MeshBasicMaterial;
  verifiedSeal: THREE.Group;
  collider: THREE.Mesh;
  baseArtifactY: number;
  targetHighlight: number;
  currentHighlight: number;
}

export interface ExplodableItem {
  obj: THREE.Object3D;
  baseY: number;
  explodeOffset: number;
}

export interface DioramaSceneRig {
  root: THREE.Group;
  anomalies: Record<AnomalyId, AnomalyVisualRig>;
  colliders: THREE.Mesh[];
  explodables: ExplodableItem[];
  flowMarkers: THREE.InstancedMesh;
  burstParticles: THREE.InstancedMesh;
  triggerBurst: (origin: THREE.Vector3, colorHex: number) => void;
  update: (dt: number, elapsed: number, explodeAmount: number, solvedIds: Set<AnomalyId>, hoveredId: AnomalyId | null, activeId: AnomalyId | null) => void;
  dispose: () => void;
}

function createContactShadow(
  mats: MaterialLibrary,
  width: number,
  depth: number,
  x: number,
  z: number
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: mats.contactShadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.025, z);
  mesh.raycast = () => {};
  return mesh;
}

function createVerifiedSeal(mats: MaterialLibrary): THREE.Group {
  const seal = new THREE.Group();
  const discGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.14, 24);
  const disc = new THREE.Mesh(discGeo, mats.verifiedEmerald);
  disc.rotation.x = Math.PI / 2;
  addInkOutline(disc, mats.inkLine, 25);
  seal.add(disc);

  // Checkmark geometry built from 2 beveled bars
  const barMat = new THREE.MeshToonMaterial({
    color: 0xffffff,
    gradientMap: mats.toonGradient,
  });
  const shortBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.18), barMat);
  shortBar.position.set(-0.14, -0.06, 0.02);
  shortBar.rotation.z = Math.PI / 4;
  seal.add(shortBar);

  const longBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.18), barMat);
  longBar.position.set(0.12, 0.04, 0.02);
  longBar.rotation.z = -Math.PI / 4;
  seal.add(longBar);

  seal.visible = false;
  return seal;
}

function createStylizedTree(mats: MaterialLibrary, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const trunkMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 0.85, 8),
    mats.trunk
  );
  trunkMesh.position.y = 0.425;
  trunkMesh.castShadow = true;
  addInkOutline(trunkMesh, mats.inkLine, 25);
  tree.add(trunkMesh);

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), mats.foliage);
  crown1.position.y = 1.1;
  crown1.castShadow = true;
  addInkOutline(crown1, mats.inkLine, 20);
  tree.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mats.foliage);
  crown2.position.set(0.24, 1.48, -0.1);
  crown2.castShadow = true;
  addInkOutline(crown2, mats.inkLine, 20);
  tree.add(crown2);

  tree.scale.setScalar(scale);
  return tree;
}

export function buildSalesCycleDiorama(mats: MaterialLibrary): DioramaSceneRig {
  const root = new THREE.Group();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const explodables: ExplodableItem[] = [];
  const colliders: THREE.Mesh[] = [];

  const registerExplodable = (obj: THREE.Object3D, explodeOffset: number) => {
    explodables.push({ obj, baseY: obj.position.y, explodeOffset });
  };

  // --- 1. ARCHITECTURAL BASE SLAB (Multi-part beveled plinth) ---
  const baseGroup = new THREE.Group();
  const topSlabGeo = new THREE.BoxGeometry(21, 0.22, 14);
  geometriesToDispose.push(topSlabGeo);
  const topSlab = new THREE.Mesh(topSlabGeo, [
    mats.slabSide,
    mats.slabSide,
    mats.slabTop,
    mats.slabSide,
    mats.slabSide,
    mats.slabSide,
  ]);
  topSlab.position.y = -0.11;
  topSlab.receiveShadow = true;
  addInkOutline(topSlab, mats.inkLine, 25);
  baseGroup.add(topSlab);

  const lowerPlinthGeo = new THREE.BoxGeometry(20.2, 0.56, 13.2);
  geometriesToDispose.push(lowerPlinthGeo);
  const lowerPlinth = new THREE.Mesh(lowerPlinthGeo, mats.steelTrim);
  lowerPlinth.position.y = -0.5;
  lowerPlinth.receiveShadow = true;
  addInkOutline(lowerPlinth, mats.inkLine, 25);
  baseGroup.add(lowerPlinth);

  root.add(baseGroup);

  // Subtle Perimeter Foliage & Architectural Bollards (Grounds diorama naturally)
  const treeCoords: Array<[number, number, number]> = [
    [-9.4, -5.8, 0.95],
    [-9.2, 5.9, 0.85],
    [9.4, -5.9, 1.0],
    [9.3, 5.8, 0.88],
    [0, -6.2, 0.82],
  ];
  treeCoords.forEach(([tx, tz, ts]) => {
    const tree = createStylizedTree(mats, ts);
    tree.position.set(tx, 0, tz);
    root.add(tree);
    root.add(createContactShadow(mats, 1.4 * ts, 1.4 * ts, tx, tz));
  });

  // Helper for beacon ring + collider
  const createZoneInteractables = (
    id: AnomalyId,
    group: THREE.Group,
    colorHex: number,
    colliderSize: [number, number, number],
    colliderCenterY: number,
    ringRadius: number
  ) => {
    const ringGeo = new THREE.RingGeometry(ringRadius, ringRadius + 0.22, 36);
    geometriesToDispose.push(ringGeo);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    materialsToDispose.push(ringMat);
    const beaconRing = new THREE.Mesh(ringGeo, ringMat);
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.04;
    beaconRing.raycast = () => {};
    group.add(beaconRing);

    const colliderGeo = new THREE.BoxGeometry(...colliderSize);
    geometriesToDispose.push(colliderGeo);
    const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
    materialsToDispose.push(colliderMat);
    const collider = new THREE.Mesh(colliderGeo, colliderMat);
    collider.position.y = colliderCenterY;
    collider.layers.set(1);
    collider.userData.anomalyId = id;
    group.add(collider);
    colliders.push(collider);

    return { beaconRing, ringMat, collider };
  };

  // --- 2. ZONA 1: DEPT. PENJUALAN & KREDIT (INV-18105 - Kiri Depan) ---
  const salesGroup = new THREE.Group();
  salesGroup.position.set(-5.8, 0, 3.0);
  root.add(createContactShadow(mats, 4.4, 3.4, -5.8, 3.0));

  // Desk top + 4 steel legs (6 parts)
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.6), mats.woodDesk);
  deskTop.position.set(0, 0.92, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  addInkOutline(deskTop, mats.inkLine, 22);
  salesGroup.add(deskTop);

  const legOffsets: Array<[number, number]> = [
    [-1.4, -0.62],
    [1.4, -0.62],
    [-1.4, 0.62],
    [1.4, 0.62],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), mats.steelTrim);
    leg.position.set(lx, 0.45, lz);
    leg.castShadow = true;
    addInkOutline(leg, mats.inkLine, 25);
    salesGroup.add(leg);
  });

  // Credit Risk Monitor on Desk
  const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.18), mats.steelTrim);
  monitorStand.position.set(-0.75, 1.15, -0.35);
  salesGroup.add(monitorStand);

  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.1), mats.steelTrim);
  monitorFrame.position.set(-0.75, 1.52, -0.35);
  monitorFrame.rotation.y = 0.22;
  monitorFrame.castShadow = true;
  addInkOutline(monitorFrame, mats.inkLine, 22);
  salesGroup.add(monitorFrame);

  const monitorScreenMat = new THREE.MeshBasicMaterial({ map: mats.creditScreenTexture });
  materialsToDispose.push(monitorScreenMat);
  const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.58), monitorScreenMat);
  monitorScreen.position.set(0, 0, 0.055);
  monitorFrame.add(monitorScreen);

  // Filing Cabinet beside desk
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 1.05), mats.buildingRoof);
  cabinet.position.set(2.05, 0.725, -0.2);
  cabinet.castShadow = true;
  addInkOutline(cabinet, mats.inkLine, 22);
  salesGroup.add(cabinet);

  // Rotating Purple Over-Limit Dossier Stack (Artifact)
  const overlimitArtifact = new THREE.Group();
  overlimitArtifact.position.set(0.55, 1.45, 0.15);
  const folderSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.24, 0.7),
    mats.anomalyMaterials.inv18105
  );
  folderSlab.castShadow = true;
  addInkOutline(folderSlab, mats.inkLine, 20);
  overlimitArtifact.add(folderSlab);

  const stampBadge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16),
    mats.steelTrim
  );
  stampBadge.position.set(0, 0.18, 0);
  addInkOutline(stampBadge, mats.inkLine, 20);
  overlimitArtifact.add(stampBadge);
  salesGroup.add(overlimitArtifact);
  registerExplodable(overlimitArtifact, 1.5);

  const salesVerifiedSeal = createVerifiedSeal(mats);
  salesVerifiedSeal.position.set(0.55, 2.35, 0.15);
  salesGroup.add(salesVerifiedSeal);

  const salesInteract = createZoneInteractables(
    'inv18105',
    salesGroup,
    0xa855f7,
    [4.4, 2.8, 3.0],
    1.4,
    2.1
  );
  root.add(salesGroup);

  // --- 3. ZONA 2: GUDANG & PENGIRIMAN (BL-14883 - Kanan Depan) ---
  const shippingGroup = new THREE.Group();
  shippingGroup.position.set(4.8, 0, 3.0);
  root.add(createContactShadow(mats, 6.2, 3.8, 4.8, 3.0));

  // Loading Dock Platform
  const dockPlatform = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.52, 3.2), mats.buildingRoof);
  dockPlatform.position.set(1.9, 0.26, 0);
  dockPlatform.castShadow = true;
  dockPlatform.receiveShadow = true;
  addInkOutline(dockPlatform, mats.inkLine, 22);
  shippingGroup.add(dockPlatform);

  // Composite 10-Part Delivery Truck
  const truckGroup = new THREE.Group();
  truckGroup.position.set(-0.35, 0, -0.2);

  // Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.22, 1.45), mats.steelTrim);
  chassis.position.set(0, 0.44, 0);
  chassis.castShadow = true;
  addInkOutline(chassis, mats.inkLine, 22);
  truckGroup.add(chassis);

  // Cargo Container
  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.55, 1.58), mats.truckBody);
  cargoBox.position.set(0.55, 1.32, 0);
  cargoBox.castShadow = true;
  addInkOutline(cargoBox, mats.inkLine, 22);
  truckGroup.add(cargoBox);
  registerExplodable(cargoBox, 1.3);

  // Truck Cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.18, 1.48), mats.truckCab);
  cab.position.set(-1.26, 1.12, 0);
  cab.castShadow = true;
  addInkOutline(cab, mats.inkLine, 22);
  truckGroup.add(cab);

  // Windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 1.26), mats.glassWindow);
  windshield.position.set(-1.79, 1.3, 0);
  addInkOutline(windshield, mats.inkLine, 25);
  truckGroup.add(windshield);

  // 4 Wheels + Chrome Rims
  const wheelPositions: Array<[number, number]> = [
    [-1.22, -0.78],
    [-1.22, 0.78],
    [1.15, -0.78],
    [1.15, 0.78],
  ];
  wheelPositions.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18), mats.tireRubber);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, 0.36, wz);
    tire.castShadow = true;
    truckGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12), mats.chromeRim);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(wx, 0.36, wz);
    truckGroup.add(rim);
  });
  shippingGroup.add(truckGroup);

  // Unbilled Shipment Crate (BL-14883 Artifact)
  const unbilledArtifact = new THREE.Group();
  unbilledArtifact.position.set(1.9, 1.25, 0.1);
  const crateMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 1.18, 1.18),
    mats.anomalyMaterials.bl14883
  );
  crateMesh.castShadow = true;
  addInkOutline(crateMesh, mats.inkLine, 20);
  unbilledArtifact.add(crateMesh);
  shippingGroup.add(unbilledArtifact);
  registerExplodable(unbilledArtifact, 1.8);

  const shippingVerifiedSeal = createVerifiedSeal(mats);
  shippingVerifiedSeal.position.set(1.9, 2.55, 0.1);
  shippingGroup.add(shippingVerifiedSeal);

  const shippingInteract = createZoneInteractables(
    'bl14883',
    shippingGroup,
    0xf97316,
    [5.8, 3.0, 3.6],
    1.5,
    2.5
  );
  root.add(shippingGroup);

  // --- 4. ZONA 3: DEPT. PENAGIHAN & AR (INV-18103 - Kanan Belakang) ---
  const billingGroup = new THREE.Group();
  billingGroup.position.set(5.0, 0, -3.2);
  root.add(createContactShadow(mats, 5.4, 4.4, 5.0, -3.2));

  // Ground Lobby Base
  const lobbyBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, 3.4), mats.buildingWall);
  lobbyBase.position.y = 0.7;
  lobbyBase.castShadow = true;
  lobbyBase.receiveShadow = true;
  addInkOutline(lobbyBase, mats.inkLine, 22);
  billingGroup.add(lobbyBase);

  // Entrance Canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.9), mats.steelTrim);
  canopy.position.set(0, 1.05, 2.05);
  canopy.castShadow = true;
  addInkOutline(canopy, mats.inkLine, 22);
  billingGroup.add(canopy);

  // Upper 2-Story Tower
  const upperTower = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.2, 3.1), mats.buildingWall);
  upperTower.position.y = 2.5;
  upperTower.castShadow = true;
  addInkOutline(upperTower, mats.inkLine, 22);
  billingGroup.add(upperTower);
  registerExplodable(upperTower, 1.1);

  // Glass Curtain Strip
  const windowBand = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.72, 3.18), mats.glassWindow);
  windowBand.position.y = 2.55;
  addInkOutline(windowBand, mats.inkLine, 25);
  billingGroup.add(windowBand);
  registerExplodable(windowBand, 1.1);

  // Roof Parapet + HVAC
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.24, 3.35), mats.buildingRoof);
  roofSlab.position.y = 3.72;
  roofSlab.castShadow = true;
  addInkOutline(roofSlab, mats.inkLine, 22);
  billingGroup.add(roofSlab);
  registerExplodable(roofSlab, 2.0);

  const hvacUnit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.75), mats.steelTrim);
  hvacUnit.position.set(-1.1, 4.06, -0.65);
  hvacUnit.castShadow = true;
  addInkOutline(hvacUnit, mats.inkLine, 22);
  billingGroup.add(hvacUnit);
  registerExplodable(hvacUnit, 2.3);

  // Overprice Floating Prism Invoice (INV-18103 Artifact)
  const overpriceArtifact = new THREE.Group();
  overpriceArtifact.position.set(0.35, 4.55, 0.25);
  const pricePrism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.72, 0),
    mats.anomalyMaterials.inv18103
  );
  pricePrism.scale.set(1.15, 0.75, 1.15);
  pricePrism.castShadow = true;
  addInkOutline(pricePrism, mats.inkLine, 18);
  overpriceArtifact.add(pricePrism);
  billingGroup.add(overpriceArtifact);
  registerExplodable(overpriceArtifact, 2.8);

  const billingVerifiedSeal = createVerifiedSeal(mats);
  billingVerifiedSeal.position.set(0.35, 5.55, 0.25);
  billingGroup.add(billingVerifiedSeal);

  const billingInteract = createZoneInteractables(
    'inv18103',
    billingGroup,
    0xeab308,
    [4.8, 5.2, 3.8],
    2.6,
    2.6
  );
  root.add(billingGroup);

  // --- 5. ZONA 4: ZONA ARSIP & KONFIRMASI FIKTIF (INV-18102 - Kiri Belakang) ---
  const fiktifGroup = new THREE.Group();
  fiktifGroup.position.set(-6.0, 0, -3.2);
  root.add(createContactShadow(mats, 4.2, 3.6, -6.0, -3.2));

  // Stepped Concrete Pedestal
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.36, 2.4), mats.buildingRoof);
  pedestal.position.y = 0.18;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  addInkOutline(pedestal, mats.inkLine, 22);
  fiktifGroup.add(pedestal);

  // Ghosted Empty Warehouse Frame (Represents missing physical goods / no BL)
  const pillarCoords: Array<[number, number]> = [
    [-1.1, -0.9],
    [1.1, -0.9],
    [-1.1, 0.9],
    [1.1, 0.9],
  ];
  pillarCoords.forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.1, 0.16), mats.ghostWire);
    pillar.position.set(px, 1.4, pz);
    addInkOutline(pillar, mats.inkLine, 25);
    fiktifGroup.add(pillar);
    registerExplodable(pillar, 0.9);
  });

  const ghostRoof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 2.1), mats.ghostWire);
  ghostRoof.position.y = 2.52;
  addInkOutline(ghostRoof, mats.inkLine, 25);
  fiktifGroup.add(ghostRoof);
  registerExplodable(ghostRoof, 1.7);

  // Archive Shredder / Ledger Terminal
  const ledgerBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.65), mats.steelTrim);
  ledgerBox.position.set(-0.75, 0.78, 0.25);
  ledgerBox.castShadow = true;
  addInkOutline(ledgerBox, mats.inkLine, 22);
  fiktifGroup.add(ledgerBox);

  // Crimson Fiktif Invoice Monolith (INV-18102 Artifact)
  const fiktifArtifact = new THREE.Group();
  fiktifArtifact.position.set(0.25, 1.38, 0);
  const fiktifSlab = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.45, 0.24),
    mats.anomalyMaterials.inv18102
  );
  fiktifSlab.castShadow = true;
  addInkOutline(fiktifSlab, mats.inkLine, 20);
  fiktifArtifact.add(fiktifSlab);

  // Paper header stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.28), mats.buildingWall);
  stripe.position.set(0, 0.42, 0);
  fiktifArtifact.add(stripe);
  fiktifGroup.add(fiktifArtifact);
  registerExplodable(fiktifArtifact, 1.8);

  const fiktifVerifiedSeal = createVerifiedSeal(mats);
  fiktifVerifiedSeal.position.set(0.25, 2.75, 0);
  fiktifGroup.add(fiktifVerifiedSeal);

  const fiktifInteract = createZoneInteractables(
    'inv18102',
    fiktifGroup,
    0xef4444,
    [3.6, 3.2, 3.2],
    1.6,
    2.2
  );
  root.add(fiktifGroup);

  // --- 6. INSTANCED SALES-CYCLE FLOW PACKETS (24 beads along loop) ---
  const flowCount = 24;
  const flowGeo = new THREE.BoxGeometry(0.24, 0.14, 0.24);
  geometriesToDispose.push(flowGeo);
  const flowMat = new THREE.MeshToonMaterial({
    color: 0x0ea5e9,
    gradientMap: mats.toonGradient,
  });
  materialsToDispose.push(flowMat);
  const flowMarkers = new THREE.InstancedMesh(flowGeo, flowMat, flowCount);
  flowMarkers.frustumCulled = false;
  flowMarkers.raycast = () => {};
  root.add(flowMarkers);

  // --- 7. POOLED CELEBRATION BURST PARTICLES (48 cubes) ---
  const burstCount = 48;
  const burstGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  geometriesToDispose.push(burstGeo);
  const burstMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  materialsToDispose.push(burstMat);
  const burstParticles = new THREE.InstancedMesh(burstGeo, burstMat, burstCount);
  burstParticles.frustumCulled = false;
  burstParticles.raycast = () => {};
  root.add(burstParticles);

  interface ParticleState {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }
  const particles: ParticleState[] = Array.from({ length: burstCount }, () => ({
    pos: new THREE.Vector3(0, -10, 0),
    vel: new THREE.Vector3(),
    life: 0,
    maxLife: 1,
  }));

  const _dummy = new THREE.Object3D();
  const _color = new THREE.Color();

  // Initialize burst particles offscreen
  for (let i = 0; i < burstCount; i++) {
    _dummy.position.set(0, -20, 0);
    _dummy.scale.setScalar(0.001);
    _dummy.updateMatrix();
    burstParticles.setMatrixAt(i, _dummy.matrix);
  }
  burstParticles.instanceMatrix.needsUpdate = true;

  const triggerBurst = (origin: THREE.Vector3, colorHex: number) => {
    _color.setHex(colorHex);
    burstMat.color.copy(_color);
    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 3.8;
      particles[i].pos.copy(origin);
      particles[i].vel.set(
        Math.cos(angle) * speed,
        3.2 + Math.random() * 4.2,
        Math.sin(angle) * speed
      );
      particles[i].life = 1.0;
      particles[i].maxLife = 0.8 + Math.random() * 0.5;
    }
  };

  const anomalies: Record<AnomalyId, AnomalyVisualRig> = {
    inv18102: {
      id: 'inv18102',
      group: fiktifGroup,
      artifact: fiktifArtifact,
      beaconRing: fiktifInteract.beaconRing,
      beaconMaterial: fiktifInteract.ringMat,
      verifiedSeal: fiktifVerifiedSeal,
      collider: fiktifInteract.collider,
      baseArtifactY: fiktifArtifact.position.y,
      targetHighlight: 0,
      currentHighlight: 0,
    },
    bl14883: {
      id: 'bl14883',
      group: shippingGroup,
      artifact: unbilledArtifact,
      beaconRing: shippingInteract.beaconRing,
      beaconMaterial: shippingInteract.ringMat,
      verifiedSeal: shippingVerifiedSeal,
      collider: shippingInteract.collider,
      baseArtifactY: unbilledArtifact.position.y,
      targetHighlight: 0,
      currentHighlight: 0,
    },
    inv18103: {
      id: 'inv18103',
      group: billingGroup,
      artifact: overpriceArtifact,
      beaconRing: billingInteract.beaconRing,
      beaconMaterial: billingInteract.ringMat,
      verifiedSeal: billingVerifiedSeal,
      collider: billingInteract.collider,
      baseArtifactY: overpriceArtifact.position.y,
      targetHighlight: 0,
      currentHighlight: 0,
    },
    inv18105: {
      id: 'inv18105',
      group: salesGroup,
      artifact: overlimitArtifact,
      beaconRing: salesInteract.beaconRing,
      beaconMaterial: salesInteract.ringMat,
      verifiedSeal: salesVerifiedSeal,
      collider: salesInteract.collider,
      baseArtifactY: overlimitArtifact.position.y,
      targetHighlight: 0,
      currentHighlight: 0,
    },
  };

  let currentExplode = 0;

  // Road loop coordinates for animated packets
  const loopHalfW = 6.8;
  const loopHalfD = 4.1;
  const perimeter = (loopHalfW * 2 + loopHalfD * 2) * 2;

  const update = (
    dt: number,
    elapsed: number,
    explodeAmount: number,
    solvedIds: Set<AnomalyId>,
    hoveredId: AnomalyId | null,
    activeId: AnomalyId | null
  ) => {
    // 1. Smoothly damp exploded view
    currentExplode = THREE.MathUtils.damp(currentExplode, explodeAmount, 8, dt);
    for (let i = 0; i < explodables.length; i++) {
      const item = explodables[i];
      item.obj.position.y = item.baseY + item.explodeOffset * currentExplode;
    }

    // 2. Animate anomaly artifacts & seals
    (Object.keys(anomalies) as AnomalyId[]).forEach((id, idx) => {
      const rig = anomalies[id];
      const isSolved = solvedIds.has(id);
      const isFocused = hoveredId === id || activeId === id;

      rig.targetHighlight = isFocused ? 1 : 0;
      rig.currentHighlight = THREE.MathUtils.damp(rig.currentHighlight, rig.targetHighlight, 10, dt);

      // Gentle rotation & hover bob
      rig.artifact.rotation.y += dt * (isSolved ? 0.45 : 1.15);
      const bob = Math.sin(elapsed * 2.4 + idx * 1.4) * 0.08;
      const explodeBonus =
        explodables.find((e) => e.obj === rig.artifact)?.explodeOffset ?? 0;
      rig.artifact.position.y =
        rig.baseArtifactY + explodeBonus * currentExplode + bob + rig.currentHighlight * 0.22;

      const scaleTarget = 1 + rig.currentHighlight * 0.14;
      rig.artifact.scale.setScalar(scaleTarget);

      // Beacon ring & seal
      rig.verifiedSeal.visible = isSolved;
      if (isSolved) {
        rig.verifiedSeal.rotation.y = elapsed * 1.2;
        rig.beaconMaterial.color.setHex(0x10b981);
        rig.beaconMaterial.opacity = 0.45;
        rig.beaconRing.scale.setScalar(1.0);
      } else {
        rig.beaconMaterial.opacity = 0.45 + rig.currentHighlight * 0.45;
        rig.beaconRing.scale.setScalar(1 + rig.currentHighlight * 0.08 + Math.sin(elapsed * 3 + idx) * 0.03);
      }
    });

    // 3. Animate sales-cycle flow packets along the perimeter road
    for (let i = 0; i < flowCount; i++) {
      const t = ((i / flowCount + elapsed * 0.045) % 1) * perimeter;
      let x = 0;
      let z = 0;
      let rotY = 0;
      const topLen = loopHalfW * 2;
      const sideLen = loopHalfD * 2;

      if (t < topLen) {
        x = -loopHalfW + t;
        z = -loopHalfD;
        rotY = 0;
      } else if (t < topLen + sideLen) {
        x = loopHalfW;
        z = -loopHalfD + (t - topLen);
        rotY = Math.PI / 2;
      } else if (t < topLen * 2 + sideLen) {
        x = loopHalfW - (t - topLen - sideLen);
        z = loopHalfD;
        rotY = Math.PI;
      } else {
        x = -loopHalfW;
        z = loopHalfD - (t - topLen * 2 - sideLen);
        rotY = -Math.PI / 2;
      }

      _dummy.position.set(x, 0.09, z);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      flowMarkers.setMatrixAt(i, _dummy.matrix);
    }
    flowMarkers.instanceMatrix.needsUpdate = true;

    // 4. Update celebration burst particles
    let anyActive = false;
    for (let i = 0; i < burstCount; i++) {
      const p = particles[i];
      if (p.life > 0) {
        anyActive = true;
        p.life -= dt / p.maxLife;
        p.vel.y -= 11.5 * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.pos.y < 0.08) {
          p.pos.y = 0.08;
          p.vel.y *= -0.35;
        }
        const s = Math.max(0.001, p.life);
        _dummy.position.copy(p.pos);
        _dummy.rotation.set(p.life * 4, p.life * 6, 0);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        burstParticles.setMatrixAt(i, _dummy.matrix);
      }
    }
    if (anyActive) {
      burstParticles.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
      }
    });
  };

  return {
    root,
    anomalies,
    colliders,
    explodables,
    flowMarkers,
    burstParticles,
    triggerBurst,
    update,
    dispose,
  };
}
