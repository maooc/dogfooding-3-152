import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function initControls(camera, renderer) {
    const controls = new OrbitControls(camera, renderer.domElement);
    
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    controls.enableZoom = true;
    controls.zoomSpeed = 0.8;
    controls.minDistance = 30;
    controls.maxDistance = 500;
    
    controls.enableRotate = true;
    controls.rotateSpeed = 0.5;
    
    controls.enablePan = false;
    
    controls.autoRotate = false;
    
    controls.target.set(0, 0, 0);
    
    controls.update();
    
    return controls;
}

export function updateControls(controls) {
    controls.update();
}
