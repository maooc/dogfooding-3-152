import * as THREE from 'three';
import { createScene, createCamera, createRenderer, createStarfieldBackground, handleResize } from './sceneInit.js';
import { ParticleGalaxy } from './particleSystem.js';
import { InteractionController } from './interactionController.js';

class GalaxySimulator {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.galaxy = null;
        this.starfield = null;
        this.interactionController = null;
        this.clock = null;
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        this.scene = createScene();
        
        this.camera = createCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
        
        this.renderer = createRenderer(this.container);
        
        this.starfield = createStarfieldBackground(this.scene, 3000);
        
        this.galaxy = new ParticleGalaxy(this.scene, {
            particleCount: 6500,
            galaxyRadius: 100,
            spiralArms: 4,
            armSpread: 0.6,
            rotationSpeed: 0.0004
        });
        
        this.interactionController = new InteractionController(this.camera, this.renderer, {
            dampingFactor: 0.05,
            minDistance: 30,
            maxDistance: 400,
            rotateSpeed: 0.5,
            zoomSpeed: 1.0
        });
        
        handleResize(this.camera, this.renderer);
        
        this.clock = new THREE.Clock();
        
        this.isRunning = true;
        this.animate();
    }
    
    animate() {
        if (!this.isRunning) return;
        
        requestAnimationFrame(() => this.animate());
        
        const elapsedTime = this.clock.getElapsedTime();
        
        this.galaxy.update(elapsedTime);
        
        if (this.starfield) {
            this.starfield.rotation.y += 0.00005;
        }
        
        this.interactionController.update();
        
        this.renderer.render(this.scene, this.camera);
    }
    
    dispose() {
        this.isRunning = false;
        
        if (this.galaxy) {
            this.galaxy.dispose();
        }
        
        if (this.interactionController) {
            this.interactionController.dispose();
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

const simulator = new GalaxySimulator();

window.addEventListener('beforeunload', () => {
    simulator.dispose();
});
