import { SceneManager } from './scene/SceneManager';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('canvas');
    const sceneManager = new SceneManager(canvas);

    sceneManager.init();
    sceneManager.animate();

    setTimeout(() => {
        document.getElementById('loading-screen').classList.add('hidden');
    }, 2000);
});