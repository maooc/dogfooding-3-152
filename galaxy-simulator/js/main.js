import * as THREE from 'three';
import { SceneManager } from './modules/scene.js';
import { GalaxyParticles } from './modules/particles.js';
import { InteractionControls } from './modules/controls.js';

class GalaxySimulator {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.sceneManager = null;
        this.galaxyParticles = null;
        this.controls = null;
        this.clock = null;
        this.isRunning = false;
    }

    init() {
        this.sceneManager = new SceneManager(this.container);
        
        this.galaxyParticles = new GalaxyParticles(
            this.sceneManager.getScene(),
            5000
        );
        
        this.controls = new InteractionControls(
            this.sceneManager.getCamera(),
            this.sceneManager.getRenderer()
        );
        
        this.clock = new THREE.Clock();
        this.isRunning = true;
        
        this.animate();
        
        console.log('Galaxy Simulator initialized successfully');
        console.log('Particle count: 5000+');
        console.log('Controls: Mouse drag to rotate, scroll to zoom');
    }

    animate() {
        if (!this.isRunning) return;

        requestAnimationFrame(this.animate.bind(this));

        const deltaTime = this.clock.getDelta();

        this.galaxyParticles.update(deltaTime);
        this.controls.update();
        this.sceneManager.render();
    }

    destroy() {
        this.isRunning = false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const simulator = new GalaxySimulator();
    simulator.init();
});
