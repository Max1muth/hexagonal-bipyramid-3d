import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Sphere } from '@react-three/drei';

interface HexagonalBipyramidProps {
  scale?: number;
}

export const HexagonalBipyramid: React.FC<HexagonalBipyramidProps> = ({ scale = 2 }) => {
  const h = 1.5; // Height of the tips
  
  const vertices = useMemo(() => {
    const v: [number, number, number][] = [];
    
    // Hexagonal base vertices (6)
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      v.push([Math.cos(angle), Math.sin(angle), 0]);
    }
    
    // Tips (2)
    v.push([0, 0, h]);  // Top tip (index 6)
    v.push([0, 0, -h]); // Bottom tip (index 7)
    
    return v.map(pos => pos.map(coord => coord * scale) as [number, number, number]);
  }, [scale, h]);

  const edges = useMemo(() => {
    const e: [number, number][] = [];
    
    // Base edges
    for (let i = 0; i < 6; i++) {
      e.push([i, (i + 1) % 6]);
    }
    
    // Top pyramid edges
    for (let i = 0; i < 6; i++) {
      e.push([6, i]);
    }
    
    // Bottom pyramid edges
    for (let i = 0; i < 6; i++) {
      e.push([7, i]);
    }

    return e;
  }, []);

  const faces = useMemo(() => {
    const f: number[] = [];
    
    // Top faces
    for (let i = 0; i < 6; i++) {
      f.push(6, i, (i + 1) % 6);
    }
    
    // Bottom faces
    for (let i = 0; i < 6; i++) {
      f.push(7, (i + 1) % 6, i);
    }
    
    return f;
  }, []);

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Vertices */}
      {vertices.map((pos, i) => (
        <Sphere key={`v-${i}`} position={pos} args={[i < 6 ? 0.12 : 0.15, 32, 32]}>
          <meshStandardMaterial 
            color={i < 6 ? "#94a3b8" : "#facc15"} 
            roughness={0.1} 
            metalness={0.8} 
            emissive={i < 6 ? "#0f172a" : "#422006"}
            emissiveIntensity={0.5}
          />
        </Sphere>
      ))}

      {/* Edges */}
      {edges.map(([startIdx, endIdx], i) => {
        const start = new THREE.Vector3(...vertices[startIdx]);
        const end = new THREE.Vector3(...vertices[endIdx]);
        const direction = end.clone().sub(start);
        const length = direction.length();
        const midpoint = start.clone().add(direction.clone().multiplyScalar(0.5));
        
        const quaternion = new THREE.Quaternion();
        const up = new THREE.Vector3(0, 1, 0);
        quaternion.setFromUnitVectors(up, direction.clone().normalize());

        return (
          <mesh key={`e-${i}`} position={midpoint} quaternion={quaternion}>
            <cylinderGeometry args={[0.03, 0.03, length, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} transparent opacity={0.8} />
          </mesh>
        );
      })}

      {/* Faces (Volume) */}
      <mesh>
        <polyhedronGeometry args={[vertices.flat(), faces, 1, 0]} />
        <meshStandardMaterial 
          color="#1e293b" 
          transparent 
          opacity={0.4} 
          side={THREE.DoubleSide} 
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
};
