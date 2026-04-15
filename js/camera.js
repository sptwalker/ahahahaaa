// js/camera.js

let video = null;
let detector = null;
let horizontalOffset = 0; // -1（左）~ 0（中）~ 1（右）
let isReady = false;
let animationFrameId = null;

export async function initCamera() {
  try {
    // 创建视频元素
    video = document.createElement('video');
    video.playsInline = true;
    video.muted = true;
    video.style.cssText = 'position:fixed;top:10px;right:10px;width:150px;height:100px;border:2px solid #00d4ff;border-radius:8px;z-index:1000;display:none;';
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 } });
    document.body.appendChild(video);
    video.style.display = 'block';
    await video.play();
    console.log('✅ 摄像头初始化成功');

    // 加载 MoveNet 模型
    const model = poseDetection.SupportedModels.MoveNet;
    detector = await poseDetection.createDetector(model, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
    });
    isReady = true;
    console.log('✅ MoveNet 姿态检测加载成功');

    // 开始检测循环
    detectLoop();
  } catch (e) {
    console.error('❌ 摄像头初始化失败:', e);
    // 不阻断游戏继续运行
    isReady = false;
  }
}

async function detectLoop() {
  if (!isReady || !detector || !video) return;
  try {
    const poses = await detector.estimatePoses(video);
    if (poses.length > 0) {
      const pose = poses[0];
      const leftShoulder = pose.keypoints.find(k => k.name === 'left_shoulder');
      const rightShoulder = pose.keypoints.find(k => k.name === 'right_shoulder');
      if (leftShoulder && rightShoulder && leftShoulder.score > 0.3 && rightShoulder.score > 0.3) {
        const midX = (leftShoulder.x + rightShoulder.x) / 2;
        const screenCenter = video.videoWidth / 2;
        horizontalOffset = Math.max(-1, Math.min(1, (midX - screenCenter) / (screenCenter * 0.6)));
      }
    }
  } catch (e) {
    // 静默处理检测错误
  }
  animationFrameId = requestAnimationFrame(detectLoop);
}

export function getHorizontalOffset() {
  return horizontalOffset;
}

export function isCameraReady() {
  return isReady;
}

export function stopCamera() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (video && video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
    video.remove();
    video = null;
  }
  isReady = false;
}
