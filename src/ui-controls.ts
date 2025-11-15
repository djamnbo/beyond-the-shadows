// 이 스크립트는 index.html에서 main.ts와 "별개로" 로드됩니다.
// DOM(HTML) 요소가 준비된 후 실행되도록 'load' 이벤트를 리스닝합니다.

window.addEventListener('load', () => {
  // V20에 대응하는 UI 컨트롤러
  console.log('--- V20 UI Controls Initializing... ---');

  /**
   * window 객체에 할당된 GameScene 인스턴스를 안전하게 가져옵니다.
   */
  const getScene = (): any => {
    // main.ts의 " (window as any).gameScene = this; " 부분에서 할당됩니다.
    return (window as any).gameScene;
  };

  // ❗️ --- 속도 슬라이더 이벤트 리스너 추가 --- ❗️
  const speedSlider = document.getElementById(
    'speed-slider',
  ) as HTMLInputElement;
  const speedValue = document.getElementById('speed-value');

  if (speedSlider && speedValue) {
    // 씬이 로드된 후 씬의 기본값으로 UI를 초기화합니다.
    // (약간의 지연 시간을 줍니다)
    setTimeout(() => {
      try {
        const initialSpeed = getScene()?.playerSpeed || 200;
        speedSlider.value = String(initialSpeed);
        speedValue.textContent = String(initialSpeed);
      } catch (e) {
        console.error('씬에서 초기 속도를 가져오는 데 실패했습니다.', e);
      }
    }, 500); // 0.5초 대기

    // 슬라이더를 움직일 때마다(input) 값을 업데이트합니다.
    speedSlider.addEventListener('input', () => {
      const newSpeed = parseInt(speedSlider.value, 10);
      if (speedValue) {
        speedValue.textContent = String(newSpeed);
      }
      getScene()?.setPlayerSpeed(newSpeed);
    });
  }
  // ❗️ --- 리스너 끝 --- ❗️

  // Zoom 버튼 이벤트 리스너
  document.getElementById('zoom-in')?.addEventListener('click', () => {
    getScene()?.zoomIn();
  });
  document.getElementById('zoom-out')?.addEventListener('click', () => {
    getScene()?.zoomOut();
  });

  // Pan(카메라 이동) 버튼 이벤트 리스너
  document.getElementById('pan-up')?.addEventListener('click', () => {
    getScene()?.pan(0, -100);
  });
  document.getElementById('pan-down')?.addEventListener('click', () => {
    getScene()?.pan(0, 100);
  });
  document.getElementById('pan-left')?.addEventListener('click', () => {
    getScene()?.pan(-100, 0);
  });
  document.getElementById('pan-right')?.addEventListener('click', () => {
    getScene()?.pan(100, 0);
  });

  // Toggle Follow (플레이어 추적) 체크박스 이벤트 리스너
  document.getElementById('follow-toggle')?.addEventListener('change', (e) => {
    const isChecked = (e.target as HTMLInputElement).checked;
    getScene()?.toggleFollow(isChecked);
  });

  // Reset (카메라 초기화) 버튼 이벤트 리스너
  document.getElementById('reset-camera')?.addEventListener('click', () => {
    getScene()?.resetCamera();
  });
});