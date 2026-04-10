import * as THREE from 'three';

export class ParticleGalaxy {
    constructor(scene, config = {}) {
        this.scene = scene;
        this.particleCount = config.particleCount || 6000;
        this.galaxyRadius = config.galaxyRadius || 100;
        this.spiralArms = config.spiralArms || 4;
        this.armSpread = config.armSpread || 0.5;
        this.rotationSpeed = config.rotationSpeed || 0.0003;
        
        this.geometry = null;
        this.material = null;
        this.particles = null;
        this.initialPositions = null;
        
        this.init();
    }
    
    init() {
        this.geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        const randoms = new Float32Array(this.particleCount);
        
        this.initialPositions = new Float32Array(this.particleCount * 3);
        
        const colorPalette = [
            new THREE.Color(0x4fc3f7),
            new THREE.Color(0x81d4fa),
            new THREE.Color(0xffcc80),
            new THREE.Color(0xffab91),
            new THREE.Color(0xce93d8),
            new THREE.Color(0xf8bbd9),
            new THREE.Color(0xffffff)
        ];
        
        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            
            const radius = Math.random() * this.galaxyRadius;
            const densityFactor = Math.pow(1 - radius / this.galaxyRadius, 2);
            
            const armIndex = Math.floor(Math.random() * this.spiralArms);
            const armAngle = (armIndex / this.spiralArms) * Math.PI * 2;
            
            const spiralAngle = radius * 0.3;
            const angle = armAngle + spiralAngle + (Math.random() - 0.5) * this.armSpread * (1 + radius / this.galaxyRadius);
            
            const spreadX = (Math.random() - 0.5) * 5 * densityFactor;
            const spreadY = (Math.random() - 0.5) * 3 * (1 - densityFactor * 0.5);
            const spreadZ = (Math.random() - 0.5) * 5 * densityFactor;
            
            const x = Math.cos(angle) * radius + spreadX;
            const y = spreadY * (1 - radius / this.galaxyRadius);
            const z = Math.sin(angle) * radius + spreadZ;
            
            positions[i3] = x;
            positions[i3 + 1] = y;
            positions[i3 + 2] = z;
            
            this.initialPositions[i3] = x;
            this.initialPositions[i3 + 1] = y;
            this.initialPositions[i3 + 2] = z;
            
            let color;
            const isColoredParticle = Math.random() < 0.05;
            
            if (isColoredParticle) {
                color = colorPalette[Math.floor(Math.random() * colorPalette.length)].clone();
            } else {
                const brightness = 0.7 + Math.random() * 0.3;
                const tint = Math.random();
                
                if (tint < 0.3) {
                    color = new THREE.Color(brightness * 0.9, brightness * 0.95, brightness);
                } else if (tint < 0.6) {
                    color = new THREE.Color(brightness, brightness * 0.95, brightness * 0.9);
                } else {
                    color = new THREE.Color(brightness, brightness, brightness);
                }
            }
            
            const distanceRatio = radius / this.galaxyRadius;
            color.multiplyScalar(1 - distanceRatio * 0.3);
            
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            sizes[i] = 0.5 + Math.random() * 1.5;
            randoms[i] = Math.random();
        }
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        this.geometry.setAttribute('random', new THREE.BufferAttribute(randoms, 1));
        
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                attribute float random;
                varying vec3 vColor;
                varying float vRandom;
                uniform float uTime;
                
                void main() {
                    vColor = color;
                    vRandom = random;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size;
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                varying float vRandom;
                uniform float uTime;
                
                void main() {
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    
                    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
                    alpha *= 0.8;
                    
                    vec3 finalColor = vColor;
                    float twinkle = sin(uTime * 2.0 + vRandom * 6.28) * 0.1 + 0.9;
                    finalColor *= twinkle;
                    
                    gl_FragColor = vec4(finalColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);
    }
    
    update(time) {
        if (this.particles) {
            this.particles.rotation.y += this.rotationSpeed;
            this.material.uniforms.uTime.value = time;
        }
    }
    
    dispose() {
        if (this.geometry) {
            this.geometry.dispose();
        }
        if (this.material) {
            this.material.dispose();
        }
        if (this.particles) {
            this.scene.remove(this.particles);
        }
    }
}
