import * as THREE from 'three';

export class InteractionControls {
    constructor(camera, renderer) {
        this.camera = camera;
        this.renderer = renderer;
        this.domElement = renderer.domElement;
        
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.cameraSpherical = new THREE.Spherical();
        this.target = new THREE.Vector3(0, 0, 0);
        
        this.minDistance = 30;
        this.maxDistance = 400;
        this.rotateSpeed = 0.005;
        this.zoomSpeed = 0.1;
        
        this.init();
    }

    init() {
        const position = this.camera.position;
        this.cameraSpherical.setFromVector3(position);
        
        this.domElement.addEventListener('mousedown', this.onMouseDown.bind(this));
        this.domElement.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.domElement.addEventListener('mouseup', this.onMouseUp.bind(this));
        this.domElement.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
        this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
        
        this.domElement.style.cursor = 'grab';
    }

    onMouseDown(event) {
        if (event.button === 0) {
            this.isDragging = true;
            this.previousMousePosition = {
                x: event.clientX,
                y: event.clientY
            };
            this.domElement.style.cursor = 'grabbing';
        }
    }

    onMouseMove(event) {
        if (!this.isDragging) return;

        const deltaX = event.clientX - this.previousMousePosition.x;
        const deltaY = event.clientY - this.previousMousePosition.y;

        this.cameraSpherical.theta -= deltaX * this.rotateSpeed;
        this.cameraSpherical.phi += deltaY * this.rotateSpeed;

        this.cameraSpherical.phi = Math.max(
            0.1,
            Math.min(Math.PI - 0.1, this.cameraSpherical.phi)
        );

        this.updateCameraPosition();

        this.previousMousePosition = {
            x: event.clientX,
            y: event.clientY
        };
    }

    onMouseUp() {
        this.isDragging = false;
        this.domElement.style.cursor = 'grab';
    }

    onWheel(event) {
        event.preventDefault();

        const delta = event.deltaY > 0 ? 1 + this.zoomSpeed : 1 - this.zoomSpeed;
        this.cameraSpherical.radius *= delta;

        this.cameraSpherical.radius = Math.max(
            this.minDistance,
            Math.min(this.maxDistance, this.cameraSpherical.radius)
        );

        this.updateCameraPosition();
    }

    updateCameraPosition() {
        const position = new THREE.Vector3().setFromSpherical(this.cameraSpherical);
        this.camera.position.copy(position);
        this.camera.lookAt(this.target);
    }

    update() {
    }
}
