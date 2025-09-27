import * as THREE from 'three';

export class VideoPlane {
    constructor(project, index) {
        this.project = project;
        this.index = index;
        this.plane = null;
        this.video = null;
        this.videoTexture = null;
    }

    create() {
        const aspectRatio = 16 / 9;
        const width = 2.5;
        const height = width / aspectRatio;

        const geometry = new THREE.PlaneGeometry(width, height, 32, 32);

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 288;
        const context = canvas.getContext('2d');

        const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
        const color = new THREE.Color(this.project.color);
        gradient.addColorStop(0, `#${color.getHexString()}`);
        gradient.addColorStop(1, `#${new THREE.Color(this.project.color).multiplyScalar(0.5).getHexString()}`);

        context.fillStyle = gradient;
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.strokeStyle = '#ffffff';
        context.lineWidth = 4;
        context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

        context.fillStyle = '#ffffff';
        context.font = 'bold 24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(this.project.title, canvas.width / 2, canvas.height / 2 - 30);

        context.font = '16px Arial';
        context.fillText(`Project ${this.index + 1}`, canvas.width / 2, canvas.height / 2);

        if (this.project.technologies && this.project.technologies.length > 0) {
            context.font = '14px Arial';
            context.fillText(this.project.technologies.join(' • '), canvas.width / 2, canvas.height / 2 + 30);
        }

        context.fillStyle = 'rgba(255, 255, 255, 0.2)';
        context.fillRect(0, 0, canvas.width, 10);
        context.fillRect(0, canvas.height - 10, canvas.width, 10);

        const canvasTexture = new THREE.CanvasTexture(canvas);
        canvasTexture.needsUpdate = true;

        const material = new THREE.MeshPhysicalMaterial({
            map: canvasTexture,
            emissive: new THREE.Color(this.project.color),
            emissiveIntensity: 0.1,
            roughness: 0.3,
            metalness: 0.2,
            clearcoat: 0.5,
            clearcoatRoughness: 0.1,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95
        });

        this.plane = new THREE.Mesh(geometry, material);
        this.plane.castShadow = true;
        this.plane.receiveShadow = true;

        const edgeGeometry = new THREE.EdgesGeometry(geometry);
        const edgeMaterial = new THREE.LineBasicMaterial({
            color: this.project.color,
            linewidth: 2
        });
        const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
        this.plane.add(edges);

        const glowGeometry = new THREE.PlaneGeometry(width * 1.1, height * 1.1);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.project.color,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        const glowPlane = new THREE.Mesh(glowGeometry, glowMaterial);
        glowPlane.position.z = -0.01;
        this.plane.add(glowPlane);

        return this.plane;
    }

    loadVideo() {
        if (this.video) return;

        this.video = document.createElement('video');
        this.video.src = this.project.videoUrl;
        this.video.loop = true;
        this.video.muted = true;
        this.video.playsInline = true;

        this.video.addEventListener('loadeddata', () => {
            this.videoTexture = new THREE.VideoTexture(this.video);
            this.videoTexture.minFilter = THREE.LinearFilter;
            this.videoTexture.magFilter = THREE.LinearFilter;
            this.videoTexture.format = THREE.RGBFormat;

            if (this.plane && this.plane.material) {
                this.plane.material.map = this.videoTexture;
                this.plane.material.needsUpdate = true;
            }

            this.video.play();
        });

        this.video.load();
    }

    update() {
        if (this.videoTexture) {
            this.videoTexture.needsUpdate = true;
        }
    }
}