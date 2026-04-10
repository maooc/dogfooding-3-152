import * as THREE from 'three';

const galaxyVertexShader = `
    attribute float size;
    attribute vec3 customColor;
    varying vec3 vColor;
    
    void main() {
        vColor = customColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size;
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const galaxyFragmentShader = `
    varying vec3 vColor;
    
    void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
        gl_FragColor = vec4(vColor, alpha * 0.8);
    }
`;

const coreVertexShader = `
    attribute float size;
    attribute vec3 customColor;
    varying vec3 vColor;
    
    void main() {
        vColor = customColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size;
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const coreFragmentShader = `
    varying vec3 vColor;
    
    void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = 1.0 - smoothstep(0.2, 0.5, dist);
        gl_FragColor = vec4(vColor, alpha * 0.9);
    }
`;

export class GalaxyParticles {
    constructor(scene, particleCount = 5000) {
        this.scene = scene;
        this.particleCount = particleCount;
        this.particles = null;
        this.galaxyGroup = new THREE.Group();
        this.scene.add(this.galaxyGroup);
        
        this.params = {
            radius: 80,
            branches: 3,
            spin: 1.5,
            randomness: 0.3,
            randomnessPower: 2.5,
            armWidth: 0.5,
            coreSize: 15
        };
        
        this.init();
    }

    init() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);

        const colorInside = new THREE.Color(0xffaa00);
        const colorOutside = new THREE.Color(0x3366ff);
        const colorArm = new THREE.Color(0xff66aa);

        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            
            const radius = Math.random() * this.params.radius;
            const spinAngle = radius * this.params.spin;
            const branchAngle = (i % this.params.branches) / this.params.branches * Math.PI * 2;
            
            const randomX = Math.pow(Math.random(), this.params.randomnessPower) * 
                           (Math.random() < 0.5 ? 1 : -1) * this.params.randomness * radius;
            const randomY = Math.pow(Math.random(), this.params.randomnessPower) * 
                           (Math.random() < 0.5 ? 1 : -1) * this.params.randomness * radius * 0.3;
            const randomZ = Math.pow(Math.random(), this.params.randomnessPower) * 
                           (Math.random() < 0.5 ? 1 : -1) * this.params.randomness * radius;

            positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
            positions[i3 + 1] = randomY;
            positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

            const isArmParticle = Math.random() < 0.05;
            const mixedColor = colorInside.clone();
            mixedColor.lerp(colorOutside, radius / this.params.radius);
            
            if (isArmParticle) {
                mixedColor.lerp(colorArm, 0.7);
            }

            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;

            sizes[i] = 0.5 + Math.random() * 1.5;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('customColor', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.ShaderMaterial({
            vertexShader: galaxyVertexShader,
            fragmentShader: galaxyFragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particles = new THREE.Points(geometry, material);
        this.galaxyGroup.add(this.particles);

        this.addGalaxyCore();
    }

    addGalaxyCore() {
        const coreGeometry = new THREE.BufferGeometry();
        const coreCount = 500;
        const corePositions = new Float32Array(coreCount * 3);
        const coreColors = new Float32Array(coreCount * 3);
        const coreSizes = new Float32Array(coreCount);

        const coreColor = new THREE.Color(0xffddaa);

        for (let i = 0; i < coreCount; i++) {
            const i3 = i * 3;
            const radius = Math.random() * this.params.coreSize;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            corePositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            corePositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.3;
            corePositions[i3 + 2] = radius * Math.cos(phi);

            const brightness = 1 - (radius / this.params.coreSize) * 0.5;
            coreColors[i3] = coreColor.r * brightness;
            coreColors[i3 + 1] = coreColor.g * brightness;
            coreColors[i3 + 2] = coreColor.b * brightness;

            coreSizes[i] = 0.5 + Math.random() * 1.5;
        }

        coreGeometry.setAttribute('position', new THREE.BufferAttribute(corePositions, 3));
        coreGeometry.setAttribute('customColor', new THREE.BufferAttribute(coreColors, 3));
        coreGeometry.setAttribute('size', new THREE.BufferAttribute(coreSizes, 1));

        const coreMaterial = new THREE.ShaderMaterial({
            vertexShader: coreVertexShader,
            fragmentShader: coreFragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.coreParticles = new THREE.Points(coreGeometry, coreMaterial);
        this.galaxyGroup.add(this.coreParticles);
    }

    update(deltaTime) {
        if (this.galaxyGroup) {
            this.galaxyGroup.rotation.y += deltaTime * 0.05;
        }
    }

    getGalaxyGroup() {
        return this.galaxyGroup;
    }
}
