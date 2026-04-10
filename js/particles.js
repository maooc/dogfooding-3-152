import * as THREE from 'three';

const PARTICLE_COUNT = 8000;
const GALAXY_RADIUS = 100;
const ARMS_COUNT = 4;
const SPIRAL_TIGHTNESS = 0.5;

export function createParticleSystem() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);

    const colorWhite = new THREE.Color(0xffffff);
    const colorBlue = new THREE.Color(0x4da6ff);
    const colorPink = new THREE.Color(0xff6b9d);
    const colorYellow = new THREE.Color(0xffd700);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        
        const radius = Math.random() * GALAXY_RADIUS;
        const distanceFactor = radius / GALAXY_RADIUS;
        const densityFalloff = 1 - Math.pow(distanceFactor, 0.5);
        
        const arm = Math.floor(Math.random() * ARMS_COUNT);
        const armAngle = (arm / ARMS_COUNT) * Math.PI * 2;
        const spiralAngle = radius * SPIRAL_TIGHTNESS + armAngle;
        
        const spread = (1 - densityFalloff) * 15 + 2;
        const randomAngle = (Math.random() - 0.5) * spread * 0.2;
        const angle = spiralAngle + randomAngle;
        
        const x = Math.cos(angle) * radius * (0.8 + Math.random() * 0.4);
        const z = Math.sin(angle) * radius * (0.8 + Math.random() * 0.4);
        
        const heightSpread = densityFalloff * 8 + 2;
        const y = (Math.random() - 0.5) * heightSpread * (1 - distanceFactor * 0.7);
        
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
        
        const isColored = Math.random() < 0.05;
        let particleColor;
        
        if (isColored && distanceFactor > 0.2) {
            const colorChoice = Math.random();
            if (colorChoice < 0.4) {
                particleColor = colorBlue;
            } else if (colorChoice < 0.7) {
                particleColor = colorPink;
            } else {
                particleColor = colorYellow;
            }
        } else {
            const brightness = 0.6 + Math.random() * 0.4;
            particleColor = colorWhite.clone().multiplyScalar(brightness);
        }
        
        colors[i3] = particleColor.r;
        colors[i3 + 1] = particleColor.g;
        colors[i3 + 2] = particleColor.b;
        
        sizes[i] = 0.5 + Math.random() * 1.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 }
        },
        vertexShader: `
            attribute float size;
            varying vec3 vColor;
            void main() {
                vColor = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = size;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            void main() {
                float r = distance(gl_PointCoord, vec2(0.5));
                if (r > 0.5) discard;
                float alpha = 1.0 - smoothstep(0.0, 0.5, r);
                gl_FragColor = vec4(vColor, alpha);
            }
        `,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particleSystem = new THREE.Points(geometry, material);
    
    return { particleSystem, geometry };
}

export function rotateGalaxy(particleSystem, speed = 0.0002) {
    particleSystem.rotation.y += speed;
}

export function createBackgroundStars(scene) {
    const bgCount = 2000;
    const bgGeometry = new THREE.BufferGeometry();
    const bgPositions = new Float32Array(bgCount * 3);
    const bgColors = new Float32Array(bgCount * 3);

    for (let i = 0; i < bgCount; i++) {
        const i3 = i * 3;
        const radius = 500 + Math.random() * 500;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        
        bgPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
        bgPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        bgPositions[i3 + 2] = radius * Math.cos(phi);
        
        const brightness = 0.3 + Math.random() * 0.5;
        bgColors[i3] = brightness;
        bgColors[i3 + 1] = brightness;
        bgColors[i3 + 2] = brightness;
    }

    bgGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
    bgGeometry.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));

    const bgMaterial = new THREE.PointsMaterial({
        size: 0.6,
        sizeAttenuation: false,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        depthWrite: false
    });

    const bgStars = new THREE.Points(bgGeometry, bgMaterial);
    scene.add(bgStars);
    
    return bgStars;
}
