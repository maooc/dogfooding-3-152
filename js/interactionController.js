import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class InteractionController {
    constructor(camera, renderer, options = {}) {
        this.camera = camera;
        this.renderer = renderer;
        
        this.controls = new OrbitControls(camera, renderer.domElement);
        
        this.controls.enableDamping = true;
        this.controls.dampingFactor = options.dampingFactor || 0.05;
        this.controls.screenSpacePanning = options.screenSpacePanning !== undefined ? options.screenSpacePanning : false;
        this.controls.minDistance = options.minDistance || 30;
        this.controls.maxDistance = options.maxDistance || 500;
        this.controls.maxPolarAngle = options.maxPolarAngle || Math.PI * 0.85;
        this.controls.minPolarAngle = options.minPolarAngle || Math.PI * 0.15;
        
        this.controls.rotateSpeed = options.rotateSpeed || 0.5;
        this.controls.zoomSpeed = options.zoomSpeed || 1.0;
        this.controls.panSpeed = options.panSpeed || 0.5;
        
        this.controls.target.set(0, 0, 0);
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        this.renderer.domElement.addEventListener('mousedown', () => {
            this.renderer.domElement.style.cursor = 'grabbing';
        });
        
        this.renderer.domElement.addEventListener('mouseup', () => {
            this.renderer.domElement.style.cursor = 'grab';
        });
        
        this.renderer.domElement.addEventListener('mouseleave', () => {
            this.renderer.domElement.style.cursor = 'default';
        });
        
        this.renderer.domElement.addEventListener('mouseenter', () => {
            this.renderer.domElement.style.cursor = 'grab';
        });
    }
    
    update() {
        this.controls.update();
    }
    
    dispose() {
        this.controls.dispose();
    }
}
