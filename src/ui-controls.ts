// 이 스크립트는 index.html에서 main.ts와 "별개로" 로드됩니다.
// DOM(HTML) 요소가 준비된 후 실행되도록 'load' 이벤트를 리스닝합니다.

window.addEventListener('load', () => {
  // V17에 대응하는 UI 컨트롤러
  console.log('--- V17 UI Controls Initializing... ---');

  /**
   * window 객체에 할당된 GameScene 인스턴스를 안전하게 가져옵니다.
   * main.ts의 create()가 실행되기 전까지는 undefined일 수 있습니다.
   */
  const getScene = (): any => {
    // main.ts의 " (window as any).gameScene = this; " 부분에서 할당됩니다.
    return (window as any).gameScene;
  };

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
