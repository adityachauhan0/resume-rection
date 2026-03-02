"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

function Embers() {
    const ref = useRef<THREE.Points>(null!);

    // Generate random points
    const [sphere] = useState(() => {
        // Generate 500 points in a sphere/box
        const coords = new Float32Array(500 * 3);
        for (let i = 0; i < 500 * 3; i += 3) {
            coords[i] = (Math.random() - 0.5) * 10;     // x
            coords[i + 1] = (Math.random() - 0.5) * 10;   // y
            coords[i + 2] = (Math.random() - 0.5) * 10;   // z
        }
        return coords;
    });

    useFrame((state, delta) => {
        if (ref.current) {
            // Rotate the entire cloud slowly
            ref.current.rotation.x -= delta / 10;
            ref.current.rotation.y -= delta / 15;
        }
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color="#ff4d4d"
                    size={0.05}
                    sizeAttenuation={true}
                    depthWrite={false}
                />
            </Points>
        </group>
    );
}

export default function EmberBackground() {
    return (
        <div className="fixed inset-0 z-[-1] bg-roast-dark">
            <Canvas camera={{ position: [0, 0, 1] }}>
                <Embers />
            </Canvas>
        </div>
    );
}
