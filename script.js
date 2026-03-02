const video = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const canvasCtx = canvasElement.getContext('2d');

// Three.js sozlamalari (3D dunyo)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);

camera.position.z = 5;

// Chiziq uchun material
const material = new THREE.LineBasicMaterial({ color: 0x00ff00, linewidth: 5 });
let points = [];

const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

hands.onResults((results) => {
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        // Ko'rsatkich barmog'i uchi (landmark 8)
        const indexFinger = landmarks[8];
        
        // Koordinatalarni 3D olamga o'tkazish
        const x = (indexFinger.x - 0.5) * 10;
        const y = -(indexFinger.y - 0.5) * 10;
        
        points.push(new THREE.Vector3(x, y, 0));
        
        // 3D chiziqni chizish
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, material);
        scene.add(line);
    }
    renderer.render(scene, camera);
});

const cameraUtils = new Camera(video, {
    onFrame: async () => {
        await hands.send({image: video});
    },
    width: 1280,
    height: 720
});
cameraUtils.start();