'use client'
import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, ContactShadows } from '@react-three/drei'

function BloodBagMesh({ pointer }) {
  const group = useRef()
  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.getElapsedTime()
    group.current.rotation.y = Math.sin(t * 0.6) * 0.18 + pointer.x * 0.45
    group.current.rotation.x = Math.cos(t * 0.45) * 0.08 - pointer.y * 0.3
  })

  return (
    <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.65}>
      <group ref={group}>
        {/* Outer translucent medical pouch */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[1.65, 2.35, 0.55]} />
          <meshPhysicalMaterial
            color="#ffe4e9"
            transparent
            opacity={0.38}
            roughness={0.12}
            metalness={0.05}
            clearcoat={1}
          />
        </mesh>

        {/* Inner crimson blood fill */}
        <mesh position={[0, -0.22, 0]}>
          <boxGeometry args={[1.45, 1.72, 0.42]} />
          <meshStandardMaterial color="#D91E3F" roughness={0.22} metalness={0.1} />
        </mesh>

        {/* Top hanger port */}
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.32, 16]} />
          <meshStandardMaterial color="#fca5a5" roughness={0.3} />
        </mesh>

        {/* Side ports */}
        <mesh position={[-0.42, 1.25, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.25, 12]} />
          <meshStandardMaterial color="#fecdd3" />
        </mesh>
        <mesh position={[0.42, 1.25, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.25, 12]} />
          <meshStandardMaterial color="#fecdd3" />
        </mesh>

        {/* Floating red cells & platelets */}
        {[
          [-1.35, 0.7, 0.35, '#D91E3F', 0.16],
          [1.4, -0.4, 0.2, '#e11d48', 0.2],
          [1.25, 0.85, -0.25, '#fbbf24', 0.13],
          [-1.2, -0.8, -0.15, '#fb7185', 0.14],
        ].map(([x, y, z, col, rad], idx) => (
          <mesh key={idx} position={[x, y, z]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[rad, 20, 20]} />
            <meshStandardMaterial color={col} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}

export default function Hero3DBag() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setPointer({
          x: (e.clientX - r.left) / r.width - 0.5,
          y: (e.clientY - r.top) / r.height - 0.5,
        })
      }}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative w-full h-[340px] sm:h-[400px] rounded-[32px] glass overflow-hidden"
    >
      {/* Subtle floating badge */}
      <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-white/85 border border-[#D91E3F]/15 text-[11px] font-bold text-[#D91E3F] shadow-sm">
        Interactive 3D · Move cursor
      </div>
      <div className="absolute bottom-4 right-4 z-10 px-3 py-1.5 rounded-2xl bg-white/90 border border-[#D91E3F]/15 text-xs font-bold text-[#3B0A16] shadow-sm">
        O+ Platelets · 48h Safe Window
      </div>

      <Canvas camera={{ position: [0, 0.2, 4.7], fov: 42 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.3} color="#fff5f6" />
        <pointLight position={[-4, -2, 3]} intensity={0.7} color="#fb7185" />
        <BloodBagMesh pointer={pointer} />
        <ContactShadows position={[0, -1.7, 0]} opacity={0.22} scale={6} blur={2.4} color="#D91E3F" />
        <Environment preset="studio" />
      </Canvas>
    </div>
  )
}
