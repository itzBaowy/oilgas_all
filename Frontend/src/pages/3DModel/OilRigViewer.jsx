import { useRef, useMemo, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGetEquipments } from "@/hooks/EquipmentHooks/useEquipment";

export function OilRigViewer({ 
  modelPath, 
  scale = 1,
  autoRotate = false,
  instrumentDbId,
  onMeshClick,
  restrictInteraction = false,
  isCameraInteracting = false,
  onLoad,
  instrumentId
}) {
  const groupRef = useRef(null);
  const hoveredMeshRef = useRef(null);
  const isPointerCursorRef = useRef(false);
  const { scene } = useGLTF(modelPath);

  const normalizeMeshKey = (value) =>
    String(value ?? "")
      .trim()
      .toLowerCase();
  
  // Fetch equipment data scoped to the selected instrument
  const { data: equipmentData } = useGetEquipments({ 
    limit: 1000,
    instrumentDbId,
    instrumentId,
  });

  const equipmentItems = useMemo(() => {
    if (!equipmentData) return [];
    // Hook returns response.data, so list may live at data.items or data.
    const items = equipmentData?.data?.items ?? equipmentData?.data ?? [];
    return Array.isArray(items) ? items : [];
  }, [equipmentData]);

  // Build interactive meshes map from API data
  const interactiveMeshes = useMemo(() => {
    if (equipmentItems.length === 0) {
      return {};
    }
    
    const meshMap = {};
    equipmentItems.forEach((equipment) => {
      if (equipment.meshId != null) {
        const key = normalizeMeshKey(equipment.meshId);
        meshMap[key] = equipment.description || equipment.name;
      }
    });
    return meshMap;
  }, [equipmentItems]);

  const interactiveMeshNames = useMemo(
    () => new Set(Object.keys(interactiveMeshes)),
    [interactiveMeshes],
  );

  const equipmentByMeshId = useMemo(() => {
    const map = new Map();
    equipmentItems.forEach((equipment) => {
      if (equipment?.meshId != null) {
        map.set(normalizeMeshKey(equipment.meshId), equipment);
      }
    });
    return map;
  }, [equipmentItems]);

  const meshStatusMap = useMemo(() => {
    if (!equipmentItems.length) return {};
    const statusMap = {};

    equipmentItems.forEach((equipment) => {
      if (equipment.meshId != null) {
        statusMap[normalizeMeshKey(equipment.meshId)] = String(
          equipment.status || "",
        ).toUpperCase();
      }
    });

    return statusMap;
  }, [equipmentItems]);

  const getStatusColor = (status, isHover = false) => {
    switch (status) {
      case "ACTIVE":
        return {
          color: isHover ? 0x166534 : 0x22c55e,
          intensity: isHover ? 1.35 : 0.82,
        };
      case "MAINTENANCE":
        return {
          color: isHover ? 0xa16207 : 0xeab308,
          intensity: isHover ? 1.35 : 0.82,
        };
      case "INACTIVE":
        return {
          color: isHover ? 0x991b1b : 0xef4444,
          intensity: isHover ? 1.35 : 0.82,
        };
      default:
        return {
          color: isHover ? 0x1d4ed8 : 0x3b82f6,
          intensity: isHover ? 1.2 : 0.72,
        };
    }
  };

  const applyStatusColorToMesh = (mesh, isHover = false) => {
    const status = meshStatusMap[normalizeMeshKey(mesh.name)];
    if (!status) return;

    const { color, intensity } = getStatusColor(status, isHover);
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

    materials.forEach((mat) => {
      if (
        mat instanceof THREE.MeshStandardMaterial ||
        mat instanceof THREE.MeshPhysicalMaterial
      ) {
        if (!mat.emissive) {
          mat.emissive = new THREE.Color(0x000000);
        }
        mat.emissive.setHex(color);
        mat.emissiveIntensity = intensity;
      }
    });
  };

  // Collect all meshes from the scene
  const sceneClone = useMemo(() => {
    const cloned = scene.clone();
    
    
    new THREE.Box3().setFromObject(cloned);
    
    // Collect all meshes and clone their materials for independent control
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Clone materials so each mesh can be highlighted independently
        if (Array.isArray(child.material)) {
          child.material = child.material.map(mat => {
            const matClone = mat.clone();
            if (matClone instanceof THREE.MeshStandardMaterial || matClone instanceof THREE.MeshPhysicalMaterial) {
              if (!matClone.emissive) {
                matClone.emissive = new THREE.Color(0x000000);
              }
              matClone.emissiveIntensity = 0;
            }
            return matClone;
          });
        } else {
          const matClone = child.material.clone();
          if (matClone instanceof THREE.MeshStandardMaterial || matClone instanceof THREE.MeshPhysicalMaterial) {
            if (!matClone.emissive) {
              matClone.emissive = new THREE.Color(0x000000);
            }
            matClone.emissiveIntensity = 0;
          }
          child.material = matClone;
        }
        
      }
    });
    
    return cloned;
  }, [scene]);

  // Notify parent when model is loaded
  useEffect(() => {
    if (sceneClone && onLoad) {
      // Small delay to ensure rendering is complete
      const timer = setTimeout(() => {
        onLoad();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [sceneClone, onLoad]);

  // Apply base status color as soon as equipment data is available.
  useEffect(() => {
    if (!sceneClone) return;
    if (Object.keys(meshStatusMap).length === 0) return;

    sceneClone.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        normalizeMeshKey(child.name) in interactiveMeshes
      ) {
        applyStatusColorToMesh(child, false);
      }
    });
  }, [sceneClone, meshStatusMap, interactiveMeshes]);

  // Performance optimization: disable raycast on non-interactive meshes once.
  // This prevents pointer events from repeatedly hitting meshes that are filtered out.
  useEffect(() => {
    if (!sceneClone) return;

    const hasInteractiveMeshes = interactiveMeshNames.size > 0;

    sceneClone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      const isInteractive =
        !restrictInteraction ||
        (hasInteractiveMeshes && interactiveMeshNames.has(normalizeMeshKey(child.name)));

      if (!child.userData.__baseRaycast) {
        child.userData.__baseRaycast = child.raycast || THREE.Mesh.prototype.raycast;
      }

      child.userData.__interactive = isInteractive;
      child.raycast = isInteractive ? child.userData.__baseRaycast : () => null;
    });

    return () => {
      sceneClone.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.raycast = child.userData.__baseRaycast || THREE.Mesh.prototype.raycast;
        }
      });
    };
  }, [sceneClone, restrictInteraction, interactiveMeshNames]);

  useEffect(() => {
    if (!isCameraInteracting) return;

    if (hoveredMeshRef.current) {
      applyStatusColorToMesh(hoveredMeshRef.current, false);
      hoveredMeshRef.current = null;
    }

    if (isPointerCursorRef.current) {
      document.body.style.cursor = "default";
      isPointerCursorRef.current = false;
    }
  }, [isCameraInteracting, meshStatusMap]);

  // Optional auto-rotation
  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  // Create handlers that work with specific meshes
  const handleClick = (event) => {
    event.stopPropagation();
    const mesh = event.object;
    const meshKey = normalizeMeshKey(mesh?.name);

    if (!mesh?.userData?.__interactive) return;

    if (mesh && mesh.geometry) {
      const geometry = mesh.geometry;
      const box = new THREE.Box3().setFromObject(mesh);
      const dimensions = box.getSize(new THREE.Vector3());
      
      // Find equipment data by meshId — only within this instrument's equipment list
      const equipment = equipmentByMeshId.get(meshKey);
      
      const meshInfo = {
        name: mesh.name || 'Unnamed Component',
        displayName: interactiveMeshes[meshKey] || mesh.name,
        position: mesh.position.clone(),
        vertices: geometry.attributes.position?.count || 0,
        triangles: geometry.index ? geometry.index.count / 3 : geometry.attributes.position?.count / 3 || 0,
        material: mesh.material.type || 'Unknown',
        dimensions: dimensions,
        equipment: equipment // Add full equipment data
      };
      
      onMeshClick?.(meshInfo);
    }
  };

  const handlePointerOver = (event) => {
    event.stopPropagation();

    if (isCameraInteracting) return;

    const mesh = event.object;
    if (!(mesh && mesh instanceof THREE.Mesh)) return;
    if (!mesh.userData?.__interactive) return;
    if (hoveredMeshRef.current === mesh) return;
    
    if (hoveredMeshRef.current) {
      applyStatusColorToMesh(hoveredMeshRef.current, false);
    }

    if (!isPointerCursorRef.current) {
      document.body.style.cursor = "pointer";
      isPointerCursorRef.current = true;
    }

    // Make the mesh color darker/more vivid on hover based on status.
    applyStatusColorToMesh(mesh, true);
    hoveredMeshRef.current = mesh;
  };

  const handlePointerOut = (event) => {
    event.stopPropagation();

    if (isCameraInteracting) return;

    const mesh = event.object;
    if (!(mesh && mesh instanceof THREE.Mesh)) return;
    if (!mesh.userData?.__interactive) return;
    if (hoveredMeshRef.current !== mesh) return;
    
    if (isPointerCursorRef.current) {
      document.body.style.cursor = "default";
      isPointerCursorRef.current = false;
    }

    // Restore base status color after hover out.
    applyStatusColorToMesh(mesh, false);
    hoveredMeshRef.current = null;
  };

  const handlePointerMissed = () => {
    if (hoveredMeshRef.current) {
      applyStatusColorToMesh(hoveredMeshRef.current, false);
      hoveredMeshRef.current = null;
    }

    if (isPointerCursorRef.current) {
      document.body.style.cursor = "default";
      isPointerCursorRef.current = false;
    }
  };

  return (
    <group ref={groupRef} scale={scale} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <primitive 
        object={sceneClone}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerMissed={handlePointerMissed}
      />
    </group>
  );
}

// Preload the model
useGLTF.preload('https://tbwhwuvqltgsynnmqvuh.supabase.co/storage/v1/object/public/model/oil-rig-compress.glb');
