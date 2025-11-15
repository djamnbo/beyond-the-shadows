import Phaser from 'phaser';

// 1. SCSS 스타일시트 임포트
import './style.scss';

// 헬퍼 함수: 스프라이트 시트 프레임 수 확인
function checkFrames(
  scene: Phaser.Scene,
  key: string,
  expectedFrames: number,
  frameWidth: number,
): boolean {
  const texture = scene.textures.get(key);
  if (!texture || texture.key === '__MISSING') {
    console.warn(`[Anim Check] 텍스처 '${key}'가 로드되지 않았습니다.`);
    return false;
  }
  // .png 파일의 실제 너비를 가져옵니다.
  const imageWidth = texture.source[0].width;
  const totalFrames = imageWidth / frameWidth;

  // Math.floor를 사용하여 정수 프레임 수만 계산
  if (Math.floor(totalFrames) < expectedFrames) {
    console.error(
      `[Anim Error] ❗️ '${key}' (가로 ${imageWidth}px)에 ${expectedFrames}개 프레임이 필요하지만, ${Math.floor(
        totalFrames,
      )}개 프레임만 감지되었습니다 (필요 너비: ${
        expectedFrames * frameWidth
      }px).`,
    );
    return false;
  }
  // 프레임 수가 정확하거나 더 많으면 true
  return true;
}

// 2. 게임 씬(Scene) 정의
class GameScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private map!: Phaser.Tilemaps.Tilemap;
  private mainCamera!: Phaser.Cameras.Scene2D.Camera;
  private isFollowing: boolean = false;
  private playerSpeed: number = 200; // ❗️ 플레이어 속도를 클래스 변수로 선언

  constructor() {
    super('GameScene');
  }

  // 3. 리소스 로드 (preload)
  preload() {
    console.log('--- V20 TEST: preload() 시작 (Speed Slider) ---');

    this.load.on('filefail', (key: string) => {
      console.error(
        `❗️ 애셋 로드 실패! 키: ${key}. public 폴더의 경로와 파일 이름을 확인하세요.`,
      );
    });
    // ----------------------------

    // A. Tiled 맵 로드
    this.load.tilemapTiledJSON('map_demo', 'assets/maps/demo_stage.json');

    // B. Tiled 타일셋 이미지 로드
    this.load.image(
      'tiles_main_key',
      'assets/maps/stage_street_tilesets.png',
    );

    // C. 96x96 캐릭터 스프라이트 시트 로드 (전체 복원)
    // --- 서기 (Idle) ---
    this.load.spritesheet('player_idle_se', 'assets/sprites/player_idle_se.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_idle_sw', 'assets/sprites/player_idle_sw.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_idle_ne', 'assets/sprites/player_idle_ne.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_idle_nw', 'assets/sprites/player_idle_nw.png', {
      frameWidth: 96,
      frameHeight: 96,
    });

    // --- 걷기 (Walk) ---
    this.load.spritesheet('player_walk_se', 'assets/sprites/player_walk_se.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_walk_sw', 'assets/sprites/player_walk_sw.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_walk_ne', 'assets/sprites/player_walk_ne.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
    this.load.spritesheet('player_walk_nw', 'assets/sprites/player_walk_nw.png', {
      frameWidth: 96,
      frameHeight: 96,
    });
  }

  // 4. 씬 생성 (create)
  create() {
    console.log('--- V20 TEST: create() 시작 (Speed Slider) ---');

    // 맵 생성 및 클래스 속성에 할당
    this.map = this.make.tilemap({ key: 'map_demo' });
    if (!this.map) {
      console.error('맵 객체 생성 실패.');
      return;
    }

    // 타일셋 추가 (Tiled에서 Embed한 'stage_street_tilesets' 이름 사용)
    const tileset = this.map.addTilesetImage(
      'stage_street_tilesets',
      'tiles_main_key',
    );
    if (!tileset) {
      console.error(
        "타일셋 추가 실패. Tiled 이름('stage_street_tilesets') 또는 preload 키('tiles_main_key')가 잘못되었습니다.",
      );
      return;
    }

    // --- 레이어 생성 ---
    const groundLayer = this.map.createLayer('Ground', tileset, 0, 0);
    if (!groundLayer) {
      console.error("'Ground' 레이어를 찾을 수 없습니다.");
      return;
    }
    // Tiled에서 'collides: true' 속성을 가진 타일과 충돌하도록 설정
    groundLayer.setCollisionByProperty({ collides: true });

    // 플레이어 스프라이트 생성 (맵 중앙에서 시작)
    this.player = this.physics.add.sprite(
      this.map.widthInPixels / 2,
      this.map.heightInPixels / 2,
      'player_idle_se',
    );
    this.player.setOrigin(0.5, 0.75);
    this.player.body.setSize(32, 32);
    this.player.body.setOffset(32, 60);
    this.player.setCollideWorldBounds(true); // ❗️ 맵 경계 밖으로 나가지 않도록 설정

    // 플레이어와 충돌 레이어 간의 충돌 적용
    this.physics.add.collider(this.player, groundLayer);

    // 카메라 설정
    this.mainCamera = this.cameras.main;
    this.mainCamera.setZoom(1); // 기본 줌 1배

    // 맵이 캔버스보다 작으므로, 맵의 중앙에 카메라를 맞춥니다.
    this.mainCamera.centerOn(
      this.map.widthInPixels / 2,
      this.map.heightInPixels / 2,
    );
    // ❗️ setBounds를 주석 처리 (맵이 캔버스보다 작을 때 중앙 정렬을 허용)
    // this.mainCamera.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    // --- 모든 애니메이션 생성 ---
    this.createPlayerAnims();

    this.cursors = this.input.keyboard.createCursorKeys();

    // ❗️ UI 컨트롤러가 접근할 수 있도록 씬 인스턴스를 window에 할당
    (window as any).gameScene = this;
  }

  // 5. 매 프레임 업데이트 (update) - 게임 로직
  update() {
    if (!this.player || !this.cursors) {
      return;
    }

    // ❗️ speed 상수를 this.playerSpeed 변수로 변경
    const speed = this.playerSpeed;
    let velocityX = 0;
    let velocityY = 0;
    let currentAnim = this.player.anims.currentAnim?.key || 'anim_idle_se';

    // ❗️ V19: 8방향 아이소메트릭 이동 로직
    const left = this.cursors.left.isDown;
    const right = this.cursors.right.isDown;
    const up = this.cursors.up.isDown;
    const down = this.cursors.down.isDown;

    // 1. 대각선 방향 (키 조합)을 먼저 확인
    if (up && left) {
      // NW (북서)
      velocityX = -speed;
      velocityY = -speed * 0.5;
      currentAnim = 'anim_walk_nw';
    } else if (up && right) {
      // NE (북동)
      velocityX = speed;
      velocityY = -speed * 0.5;
      currentAnim = 'anim_walk_ne';
    } else if (down && left) {
      // SW (남서)
      velocityX = -speed;
      velocityY = speed * 0.5;
      currentAnim = 'anim_walk_sw';
    } else if (down && right) {
      // SE (남동)
      velocityX = speed;
      velocityY = speed * 0.5;
      currentAnim = 'anim_walk_se';
    }
    // 2. 4방향 (단일 키) 확인
    else if (up) {
      // N (북) - (NW + NE)
      velocityX = 0;
      velocityY = -speed;
      currentAnim = 'anim_walk_ne'; // 또는 'anim_walk_nw'
    } else if (down) {
      // S (남) - (SW + SE)
      velocityX = 0;
      velocityY = speed;
      currentAnim = 'anim_walk_se'; // 또는 'anim_walk_sw'
    } else if (left) {
      // W (서) - (NW + SW)
      velocityX = -speed;
      velocityY = 0;
      currentAnim = 'anim_walk_nw'; // 또는 'anim_walk_sw'
    } else if (right) {
      // E (동) - (NE + SE)
      velocityX = speed;
      velocityY = 0;
      currentAnim = 'anim_walk_se'; // 또는 'anim_walk_ne'
    }

    this.player.body.velocity.x = velocityX;
    this.player.body.velocity.y = velocityY;

    // --- 애니메이션 재생 ---
    if (velocityX === 0 && velocityY === 0) {
      // 멈췄을 때
      const direction = currentAnim.split('_')[2];
      this.player.anims.play(`anim_idle_${direction}`, true);
    } else {
      // 움직일 때
      this.player.anims.play(currentAnim, true);
    }

    this.player.setDepth(this.player.y);
  }

  // 6. 플레이어 애니메이션 생성 헬퍼 함수
  private createPlayerAnims() {
    const walkFrameRate = 8;
    const idleFrameRate = 6;

    // 애니메이션 키 배열
    const idleKeys = [
      'player_idle_se',
      'player_idle_sw',
      'player_idle_ne',
      'player_idle_nw',
    ];
    const walkKeys = [
      'player_walk_se',
      'player_walk_sw',
      'player_walk_ne',
      'player_walk_nw',
    ];

    let allAnimsValid = true;

    // --- Idle 애니메이션 생성 (프레임 확인 포함) ---
    for (const key of idleKeys) {
      if (!checkFrames(this, key, 3, 96)) {
        // 3 프레임 확인
        allAnimsValid = false;
        continue;
      }
      this.anims.create({
        key: `anim_idle_${key.split('_')[2]}`, // 예: anim_idle_se
        frames: [
          { key: key, frame: 0 },
          { key: key, frame: 1 },
          { key: key, frame: 2 },
          { key: key, frame: 1 },
        ],
        frameRate: idleFrameRate,
        repeat: -1,
      });
    }

    // --- Walk 애니메이션 생성 (프레임 확인 포함) ---
    for (const key of walkKeys) {
      if (!checkFrames(this, key, 4, 96)) {
        // 4 프레임 확인
        allAnimsValid = false;
        continue;
      }
      this.anims.create({
        key: `anim_walk_${key.split('_')[2]}`, // 예: anim_walk_se
        frames: this.anims.generateFrameNumbers(key, {
          start: 0,
          end: 3,
        }),
        frameRate: walkFrameRate,
        repeat: -1,
      });
    }

    if (!allAnimsValid) {
      console.error(
        '❗️❗️ 하나 이상의 애니메이션 시트 프레임 수가 부족하여 애니메이션 생성이 중단되었습니다. 콘솔 로그를 확인하세요.',
      );
    } else {
      console.log('✅ 모든 애니메이션이 성공적으로 생성되었습니다.');
    }
  }

  // ----------------------------------------------------
  // ❗️ UI 제어용 Public 메서드들
  // ----------------------------------------------------

  /**
   * ❗️ UI에서 플레이어 속도를 설정하기 위한 함수
   */
  public setPlayerSpeed(newSpeed: number) {
    this.playerSpeed = newSpeed;
  }

  public zoomIn() {
    this.mainCamera.zoomTo(this.mainCamera.zoom + 0.5, 300);
  }

  public zoomOut() {
    this.mainCamera.zoomTo(this.mainCamera.zoom - 0.5, 300);
  }

  public pan(dx: number, dy: number) {
    if (this.isFollowing) {
      console.warn('플레이어 추적 중에는 카메라를 수동으로 패닝할 수 없습니다.');
      const toggle = document.getElementById(
        'follow-toggle',
      ) as HTMLInputElement;
      if (toggle && toggle.checked) {
        toggle.checked = false; // UI 강제 해제
        this.toggleFollow(false); // 내부 상태 강제 해제
      }
    }
    // .pan()은 애니메이션(tween)이라 충돌할 수 있으므로, scroll 값을 직접 변경합니다.
    this.mainCamera.scrollX += dx;
    this.mainCamera.scrollY += dy;
  }

  public toggleFollow(follow: boolean) {
    this.isFollowing = follow;
    if (follow) {
      console.log('카메라: 플레이어 추적 시작');
      this.mainCamera.startFollow(this.player, true, 0.1, 0.1);
    } else {
      console.log('카메라: 플레이어 추적 중지 (Free Pan 모드)');
      this.mainCamera.stopFollow();
    }
  }

  public resetCamera() {
    console.log('카메라: 리셋');
    // 맵 중앙으로 카메라 이동
    this.mainCamera.centerOn(
      this.map.widthInPixels / 2,
      this.map.heightInPixels / 2,
    );
    // 기본 줌 1배로 변경
    this.mainCamera.setZoom(1);

    // UI 체크박스 상태도 '팔로우 끔'으로 초기화
    const toggle = document.getElementById(
      'follow-toggle',
    ) as HTMLInputElement;
    if (toggle) {
      toggle.checked = false;
    }
    // 씬 내부 상태도 '팔로우 끔'으로 변경
    this.toggleFollow(false);
  }
}

// 7. Phaser 게임 설정 (Config)
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1024,
  height: 768,
  parent: 'game-container', // index.html과 일치
  backgroundColor: '#2d2d2d',
  // ❗️ physics 설정을 한 곳으로 통합 (Vite 빌드 오류 방지)
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
      // ❗️ 맵 경계 설정
      bounds: {
        x: 0,
        y: 0,
        width: 768,  // 12타일 * 64px
        height: 384, // 12타일 * 32px
        // 참고: 이 값은 맵 크기가 바뀔 때마다 수동으로 업데이트해야 합니다.
        // (또는 create()에서 this.physics.world.setBounds()로 동적 설정)
      },
    },
  },
  scene: [GameScene],
  render: {
    pixelArt: true,
    antialias: false,
  },
};

// 8. 게임 인스턴스 생성
new Phaser.Game(config);
