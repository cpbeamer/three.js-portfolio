import * as THREE from 'three';
import { gsap } from 'gsap';

export class CenterPiece {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.group = null;
        this.particles = null;
    }

    create() {
        this.group = new THREE.Group();

        this.createMainGeometry();
        this.createParticles();
        this.addAnimations();

        this.scene.add(this.group);
    }

    createMainGeometry() {
        const geometry = new THREE.IcosahedronGeometry(2, 1);

        const material = new THREE.MeshPhysicalMaterial({
            color: 0x00d9ff,
            metalness: 0.7,
            roughness: 0.2,
            transmission: 0.5,
            thickness: 0.5,
            envMapIntensity: 1,
            clearcoat: 1,
            clearcoatRoughness: 0,
            emissive: 0x00d9ff,
            emissiveIntensity: 0.2,
            wireframe: false
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.group.add(this.mesh);

        const wireframeGeometry = new THREE.IcosahedronGeometry(2.1, 1);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        this.group.add(wireframe);

        const innerGeometry = new THREE.OctahedronGeometry(1, 0);
        const innerMaterial = new THREE.MeshStandardMaterial({
            color: 0xff00ff,
            emissive: 0xff00ff,
            emissiveIntensity: 0.5,
            metalness: 0.9,
            roughness: 0.1
        });
        const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
        this.group.add(innerMesh);

        gsap.to(innerMesh.rotation, {
            x: Math.PI * 2,
            y: Math.PI * 2,
            duration: 20,
            repeat: -1,
            ease: "none"
        });
    }

    createParticles() {
        const particleCount = 200;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            const radius = 3 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);

            const color = new THREE.Color();
            color.setHSL(0.5 + Math.random() * 0.2, 1, 0.5);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;

            sizes[i] = Math.random() * 0.1 + 0.05;
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(particleGeometry, particleMaterial);
        this.group.add(this.particles);
    }

    addAnimations() {
        gsap.to(this.mesh.rotation, {
            x: Math.PI * 2,
            y: Math.PI * 2,
            duration: 30,
            repeat: -1,
            ease: "none"
        });

        gsap.to(this.mesh.position, {
            y: 0.5,
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "power2.inOut"
        });

        gsap.to(this.particles.rotation, {
            y: Math.PI * 2,
            duration: 60,
            repeat: -1,
            ease: "none"
        });
    }

    update() {
        if (this.particles) {
            this.particles.rotation.x += 0.0005;
        }

        if (this.mesh && this.mesh.material) {
            const time = Date.now() * 0.001;
            this.mesh.material.emissiveIntensity = 0.2 + Math.sin(time) * 0.1;
        }
    }
}