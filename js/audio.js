let audioCtx = null;
let analyser = null;
let dataArray = null;
let micStream = null;
let volume = 0; // 0~1 范围
let isInitialized = false;

export async function initAudio() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(micStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    dataArray = new Uint8Array(analyser.fftSize);
    isInitialized = true;
    console.log('✅ 麦克风初始化成功');
  } catch (e) {
    console.error('❌ 麦克风获取失败:', e);
    throw e;
  }
}

export function getVolume() {
  if (!analyser || !dataArray) return 0;
  analyser.getByteTimeDomainData(dataArray);
  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    const v = (dataArray[i] - 128) / 128;
    sum += v * v;
  }
  const rms = Math.sqrt(sum / dataArray.length);
  volume = Math.min(rms * 8, 1); // 放大并 clamp 到 0~1
  return volume;
}

export function isQuiet() {
  return getVolume() < 0.05;
}

export function isAudioReady() {
  return isInitialized;
}
