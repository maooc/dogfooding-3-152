import { initScene, initCamera, initRenderer, handleResize } from './scene.js';
import { createParticleSystem, rotateGalaxy, createBackgroundStars } from './particles.js';
import { initControls, updateControls } from './controls.js';

function init() {
    const scene = initScene();
    const camera = initCamera();
    const renderer = initRenderer();
    
    const controls = initControls(camera, renderer);
    
    const { particleSystem } = createParticleSystem();
    scene.add(particleSystem);
    
    createBackgroundStars(scene);
    
    handleResize(camera, renderer);
    
    animate(controls, renderer, scene, camera, particleSystem);
}

function animate(controls, renderer, scene, camera, particleSystem) {
    requestAnimationFrame(() => animate(controls, renderer, scene, camera, particleSystem));
    
    rotateGalaxy(particleSystem, 0.0003);
    
    updateControls(controls);
    
    renderer.render(scene, camera);
}

init();
