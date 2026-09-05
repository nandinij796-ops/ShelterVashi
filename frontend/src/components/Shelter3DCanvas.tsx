"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ShelterProps {
  length: number;
  width: number;
  height: number;
  roofStyle: "gabled" | "flat" | "slanted";
  wallMaterial: string;
  roofMaterial: string;
  solarPanels: number;
  heatMapMode: boolean;
  moduleType?: "single" | "dual_lshape" | "tri_cluster";
}

export default function Shelter3DCanvas({
  length,
  width,
  height,
  roofStyle,
  wallMaterial,
  roofMaterial,
  solarPanels,
  heatMapMode,
  moduleType = "single",
}: ShelterProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // --- 1. THREE.JS SCENE & CAMERA SETUP ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(heatMapMode ? 0x030712 : 0x080e1e);
    scene.fog = new THREE.FogExp2(heatMapMode ? 0x030712 : 0x080e1e, 0.018);

    const camera = new THREE.PerspectiveCamera(
      38,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(length * 2.2, height * 2.4, width * 2.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    // --- 2. LIGHTING ---
    const ambientLight = new THREE.AmbientLight(
      heatMapMode ? 0x38bdf8 : 0xffffff,
      heatMapMode ? 0.4 : 0.75
    );
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(
      heatMapMode ? 0xf43f5e : 0xfffaed,
      heatMapMode ? 0.6 : 1.6
    );
    sunLight.position.set(22, 32, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0002;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.4);
    rimLight.position.set(-20, 15, -20);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // --- 3. ENVIRONMENT (LADAKH SNOWY TERRAIN & PEAKS) ---
    const groundGeo = new THREE.PlaneGeometry(100, 100, 32, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: heatMapMode ? 0x0f172a : 0xf1f5f9,
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Background Mountain Peaks
    const mtnGroup = new THREE.Group();
    const mtnMat = new THREE.MeshStandardMaterial({
      color: heatMapMode ? 0x0284c7 : 0xa855f7,
      roughness: 0.95,
      flatShading: true,
    });
    for (let i = 0; i < 8; i++) {
      const radius = 10 + Math.random() * 8;
      const mtnGeo = new THREE.ConeGeometry(radius, 22 + Math.random() * 12, 5);
      const mtn = new THREE.Mesh(mtnGeo, mtnMat);
      const angle = (i / 8) * Math.PI * 2;
      mtn.position.set(Math.cos(angle) * 45, 10, Math.sin(angle) * 45);
      mtnGroup.add(mtn);
    }
    scene.add(mtnGroup);

    // --- 4. MATERIAL COLORS & FINISHES ---
    let wallColor = 0x8d5b4c; // Mud
    if (wallMaterial === "aac") wallColor = 0x94a3b8; // Sleek Grey AAC
    if (wallMaterial === "stone") wallColor = 0x334155; // Dark Granite

    let roofColor = 0x54260d; // Rich Warm Timber / CGI Slate
    if (roofMaterial === "cgi") roofColor = 0x475569;

    if (heatMapMode) {
      wallColor = wallMaterial === "aac" ? 0x0284c7 : 0xf43f5e;
      roofColor = roofMaterial === "mud_timber" ? 0x0284c7 : 0xf59e0b;
    }

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.65 });
    const roofMat = new THREE.MeshStandardMaterial({
      color: roofColor,
      roughness: 0.35,
      metalness: roofMaterial === "cgi" ? 0.6 : 0.1,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: heatMapMode ? 0xfacc15 : 0x7dd3fc,
      transmission: heatMapMode ? 0.2 : 0.85,
      transparent: true,
      opacity: 1,
      roughness: 0.1,
    });

    // --- 5. PERFECT MATHEMATICAL ROOF GENERATOR ---
    const buildFittedRoof = (pLen: number, pWid: number, baseRoofY: number) => {
      const roofGroup = new THREE.Group();
      const overhang = 0.4;
      const totalLen = pLen + 2 * overhang;
      const totalWid = pWid + 2 * overhang;

      if (roofStyle === "gabled") {
        const ridgeH = 1.3;
        const hw = totalWid / 2;

        // Shape drawn in Y-Z plane
        const roofShape = new THREE.Shape();
        roofShape.moveTo(-hw, baseRoofY);
        roofShape.lineTo(0, baseRoofY + ridgeH);
        roofShape.lineTo(hw, baseRoofY);
        roofShape.lineTo(hw, baseRoofY - 0.12);
        roofShape.lineTo(0, baseRoofY + ridgeH - 0.12);
        roofShape.lineTo(-hw, baseRoofY - 0.12);
        roofShape.closePath();

        const extrudeSettings = { depth: totalLen, bevelEnabled: false };
        const roofGeo = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);

        // Rotate Z axis to X axis and center alignment
        roofMesh.rotation.y = Math.PI / 2;
        roofMesh.position.set(-totalLen / 2, 0, 0);
        roofMesh.castShadow = true;
        roofGroup.add(roofMesh);

        // Solid Gable End Triangle Fill (Front & Back)
        const gableEndShape = new THREE.Shape();
        const innerHw = pWid / 2;
        gableEndShape.moveTo(-innerHw, baseRoofY);
        gableEndShape.lineTo(0, baseRoofY + ridgeH * (pWid / totalWid));
        gableEndShape.lineTo(innerHw, baseRoofY);
        gableEndShape.closePath();

        const gWallGeo = new THREE.ExtrudeGeometry(gableEndShape, { depth: 0.08, bevelEnabled: false });

        const gWallFront = new THREE.Mesh(gWallGeo, wallMat);
        gWallFront.rotation.y = Math.PI / 2;
        gWallFront.position.set(pLen / 2 - 0.04, 0, 0);
        roofGroup.add(gWallFront);

        const gWallBack = new THREE.Mesh(gWallGeo, wallMat);
        gWallBack.rotation.y = Math.PI / 2;
        gWallBack.position.set(-pLen / 2 - 0.04, 0, 0);
        roofGroup.add(gWallBack);
      } else if (roofStyle === "flat") {
        const deckThick = 0.25;
        const deckGeo = new THREE.BoxGeometry(totalLen, deckThick, totalWid);
        const deck = new THREE.Mesh(deckGeo, roofMat);
        deck.position.y = baseRoofY + deckThick / 2;
        deck.castShadow = true;
        roofGroup.add(deck);

        // Parapet border
        const paraGeo = new THREE.BoxGeometry(totalLen, 0.4, 0.15);
        const p1 = new THREE.Mesh(paraGeo, frameMat);
        p1.position.set(0, baseRoofY + deckThick + 0.2, totalWid / 2 - 0.08);
        roofGroup.add(p1);

        const p2 = new THREE.Mesh(paraGeo, frameMat);
        p2.position.set(0, baseRoofY + deckThick + 0.2, -totalWid / 2 + 0.08);
        roofGroup.add(p2);
      } else {
        const slantThick = 0.25;
        const slantGeo = new THREE.BoxGeometry(totalLen, slantThick, totalWid);
        const slantRoof = new THREE.Mesh(slantGeo, roofMat);
        slantRoof.position.set(0, baseRoofY + 0.3, 0);
        slantRoof.rotation.z = -0.1;
        slantRoof.castShadow = true;
        roofGroup.add(slantRoof);
      }

      return roofGroup;
    };

    // Helper: Build a single modular shelter pod
    const buildShelterPod = (pLen: number, pWid: number, pHei: number, xOff: number, zOff: number) => {
      const podGroup = new THREE.Group();
      podGroup.position.set(xOff, 0, zOff);

      const slabThick = 0.3;
      // Foundation Slab
      const slabGeo = new THREE.BoxGeometry(pLen + 0.6, slabThick, pWid + 0.6);
      const slabMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.y = slabThick / 2;
      slab.castShadow = true;
      slab.receiveShadow = true;
      podGroup.add(slab);

      // Main Wall Box
      const wallY = slabThick + pHei / 2;
      const wallGeo = new THREE.BoxGeometry(pLen, pHei, pWid);
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.y = wallY;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      podGroup.add(wallMesh);

      // Modular Panel Seams
      const seamMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const panelCount = Math.floor(pLen / 2);
      for (let i = 1; i < panelCount; i++) {
        const seamGeo = new THREE.BoxGeometry(0.03, pHei, pWid + 0.02);
        const seam = new THREE.Mesh(seamGeo, seamMat);
        seam.position.set(-pLen / 2 + i * 2, wallY, 0);
        podGroup.add(seam);
      }

      // Corner Pillars
      const colGeo = new THREE.BoxGeometry(0.18, pHei, 0.18);
      [
        [pLen / 2, pWid / 2],
        [-pLen / 2, pWid / 2],
        [pLen / 2, -pWid / 2],
        [-pLen / 2, -pWid / 2],
      ].forEach(([cx, cz]) => {
        const col = new THREE.Mesh(colGeo, frameMat);
        col.position.set(cx, wallY, cz);
        podGroup.add(col);
      });

      // Roof
      const baseRoofY = slabThick + pHei;
      const roof = buildFittedRoof(pLen, pWid, baseRoofY);
      podGroup.add(roof);

      // Front Door & Entrance Porch Canopy
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x27160c });
      const doorGeo = new THREE.BoxGeometry(0.06, pHei * 0.72, 1.0);
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(pLen / 2 + 0.04, slabThick + (pHei * 0.72) / 2, 0);
      podGroup.add(door);

      // Porch Canopy
      const porchGeo = new THREE.BoxGeometry(0.9, 0.08, 1.5);
      const porch = new THREE.Mesh(porchGeo, roofMat);
      porch.position.set(pLen / 2 + 0.45, slabThick + pHei * 0.78, 0);
      porch.castShadow = true;
      podGroup.add(porch);

      const porchColGeo = new THREE.CylinderGeometry(0.04, 0.04, pHei * 0.78);
      const pCol1 = new THREE.Mesh(porchColGeo, frameMat);
      pCol1.position.set(pLen / 2 + 0.8, (pHei * 0.78) / 2, 0.65);
      podGroup.add(pCol1);

      const pCol2 = new THREE.Mesh(porchColGeo, frameMat);
      pCol2.position.set(pLen / 2 + 0.8, (pHei * 0.78) / 2, -0.65);
      podGroup.add(pCol2);

      // Window
      const winGeo = new THREE.BoxGeometry(0.06, 1.1, 1.3);
      const windowMesh = new THREE.Mesh(winGeo, glassMat);
      windowMesh.position.set(pLen / 2 + 0.02, slabThick + pHei * 0.55, pWid * 0.28);
      podGroup.add(windowMesh);

      // Interior Light
      const warmLight = new THREE.PointLight(0xf59e0b, heatMapMode ? 2.5 : 1.5, 10);
      warmLight.position.set(0, wallY, 0);
      podGroup.add(warmLight);

      return podGroup;
    };

    // --- 6. BUILD MODULAR POD LAYOUT ---
    if (moduleType === "dual_lshape") {
      rootGroup.add(buildShelterPod(length, width, height, 0, 0));
      const secLen = length * 0.75;
      const secWid = width;
      rootGroup.add(buildShelterPod(secLen, secWid, height * 0.9, length / 2 + secWid / 2, width / 2 + secLen / 2));

      // Glass Corridor Connector
      const corrGeo = new THREE.BoxGeometry(secWid, height * 0.8, 1.2);
      const corr = new THREE.Mesh(corrGeo, glassMat);
      corr.position.set(length / 2, height * 0.4, width / 2);
      rootGroup.add(corr);
    } else if (moduleType === "tri_cluster") {
      rootGroup.add(buildShelterPod(length, width, height * 1.1, 0, 0));
      rootGroup.add(buildShelterPod(length * 0.7, width * 0.8, height * 0.95, -length * 0.9, 0));
      rootGroup.add(buildShelterPod(length * 0.7, width * 0.8, height * 0.95, length * 0.9, 0));
    } else {
      rootGroup.add(buildShelterPod(length, width, height, 0, 0));
    }

    // --- 7. ROOFTOP SOLAR PANELS ARRAY ---
    if (solarPanels > 0) {
      const panelGroup = new THREE.Group();
      const solarMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.15,
        metalness: 0.85,
      });
      const panelGeo = new THREE.BoxGeometry(1.2, 0.05, 0.8);

      const cols = Math.min(solarPanels, 4);
      const rows = Math.ceil(solarPanels / 4);

      const roofY = 0.3 + height + (roofStyle === "gabled" ? 1.0 : 0.25);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r * 4 + c >= solarPanels) break;
          const panel = new THREE.Mesh(panelGeo, solarMat);
          panel.position.set(
            -length / 3 + c * 1.3,
            roofY,
            -width / 4 + r * 0.9
          );
          panel.rotation.x = 0.26;
          panel.castShadow = true;
          panelGroup.add(panel);
        }
      }
      rootGroup.add(panelGroup);
    }

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      if (currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, [length, width, height, roofStyle, wallMaterial, roofMaterial, solarPanels, heatMapMode, moduleType]);

  return <div ref={mountRef} className="w-full h-full min-h-[450px] rounded-lg overflow-hidden" />;
}
