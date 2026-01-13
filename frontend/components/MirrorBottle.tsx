'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, useGLTF } from '@react-three/drei'
import { motion } from 'framer-motion'

function BottleModel() {
  // Fallback to a simple geometric shape if GLTF model is not available
  return (
    <group>
      {/* Bottle Body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 2, 32]} />
        <meshStandardMaterial 
          color="#8A2BE2" 
          transparent 
          opacity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Bottle Cap */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.2, 32]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      
      {/* Liquid Inside */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 1.2, 32]} />
        <meshStandardMaterial 
          color="#A855F7" 
          transparent 
          opacity={0.6}
        />
      </mesh>
      
      {/* Glow Effect */}
      <pointLight position={[2, 2, 2]} intensity={1} color="#8A2BE2" />
      <pointLight position={[-2, -2, -2]} intensity={0.5} color="#A855F7" />
    </group>
  )
}

export default function MirrorBottle() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="w-full h-full"
    >
      <Suspense fallback={
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-64 h-96 bg-gradient-to-b from-purple-600/20 to-transparent rounded-3xl border border-white/10 animate-pulse" />
        </div>
      }>
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          className="w-full h-full"
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <BottleModel />
          <OrbitControls 
            enableZoom={false} 
            autoRotate 
            autoRotateSpeed={1}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 2.5}
          />
          <Environment preset="sunset" />
        </Canvas>
      </Suspense>
    </motion.div>
  )
}

