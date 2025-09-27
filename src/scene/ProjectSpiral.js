import * as THREE from 'three';
import { gsap } from 'gsap';
import { projectsData } from '../data/projects';
import { VideoPlane } from '../components/VideoPlane';

export class ProjectSpiral {
    constructor(scene) {
        this.scene = scene;
        this.projects = [];
        this.group = null;
        this.hoveredObject = null;
    }

    create() {
        this.group = new THREE.Group();

        projectsData.forEach((project, index) => {
            const videoPlane = new VideoPlane(project, index);
            const plane = videoPlane.create();

            const angle = (index / projectsData.length) * Math.PI * 2;
            const radius = 6 + index * 0.5;
            const yPosition = 3 - index * 1.2;

            plane.position.x = Math.cos(angle) * radius;
            plane.position.z = Math.sin(angle) * radius;
            plane.position.y = yPosition;

            plane.lookAt(0, yPosition, 0);

            gsap.to(plane.position, {
                y: yPosition + 0.3,
                duration: 3 + Math.random() * 2,
                repeat: -1,
                yoyo: true,
                ease: "power1.inOut",
                delay: Math.random() * 2
            });

            const rotationSpeed = 0.0005 + Math.random() * 0.001;
            plane.userData = {
                project: project,
                rotationSpeed: rotationSpeed,
                originalY: yPosition,
                angle: angle,
                radius: radius,
                index: index
            };

            this.projects.push(plane);
            this.group.add(plane);
        });

        this.scene.add(this.group);
        this.animateSpiralRotation();
    }

    animateSpiralRotation() {
        gsap.to(this.group.rotation, {
            y: Math.PI * 2,
            duration: 120,
            repeat: -1,
            ease: "none"
        });
    }

    getClickableObjects() {
        return this.projects;
    }

    handleHover(intersects) {
        if (intersects.length > 0) {
            const object = intersects[0].object;

            if (this.hoveredObject !== object) {
                if (this.hoveredObject) {
                    gsap.to(this.hoveredObject.scale, {
                        x: 1,
                        y: 1,
                        z: 1,
                        duration: 0.3
                    });
                }

                this.hoveredObject = object;
                gsap.to(object.scale, {
                    x: 1.1,
                    y: 1.1,
                    z: 1.1,
                    duration: 0.3
                });
            }
        } else {
            if (this.hoveredObject) {
                gsap.to(this.hoveredObject.scale, {
                    x: 1,
                    y: 1,
                    z: 1,
                    duration: 0.3
                });
                this.hoveredObject = null;
            }
        }
    }

    handleClick(object) {
        const project = object.userData.project;

        if (project) {
            const modal = document.getElementById('project-modal');
            const title = document.getElementById('project-title');
            const video = document.getElementById('project-video');
            const description = document.getElementById('project-description');
            const githubLink = document.getElementById('project-github');

            title.textContent = project.title;
            video.src = project.videoUrl;
            description.textContent = project.description;
            githubLink.href = project.githubUrl;

            modal.classList.add('active');

            document.querySelector('.close-btn').onclick = () => {
                modal.classList.remove('active');
                video.pause();
                video.src = '';
            };

            window.onclick = (event) => {
                if (event.target === modal) {
                    modal.classList.remove('active');
                    video.pause();
                    video.src = '';
                }
            };

            gsap.to(object.rotation, {
                y: object.rotation.y + Math.PI * 2,
                duration: 1,
                ease: "power2.inOut"
            });
        }
    }

    update() {
        const time = Date.now() * 0.001;

        this.projects.forEach((plane, index) => {
            const userData = plane.userData;
            userData.angle += userData.rotationSpeed;

            const floatOffset = Math.sin(time + index) * 0.1;
            plane.position.y = userData.originalY + floatOffset;

            plane.position.x = Math.cos(userData.angle) * userData.radius;
            plane.position.z = Math.sin(userData.angle) * userData.radius;

            plane.lookAt(0, plane.position.y, 0);
        });
    }
}