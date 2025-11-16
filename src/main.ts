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
  const imageWidth = texture.source[0].width;
  const totalFrames = imageWidth / frameWidth;

  if (Math.floor(totalFrames) < expectedFrames) {
    console.error(
      `[Anim Error] ❗️ '${key}' (가로 ${imageWidth}px)에 ${expectedFrames}개 프레임이 필요하지만, ${Math.floor(
        totalFrames,
      )}개 프레임만 감지되었습니다.`,
    );
    return false;
  }
  return true;
}

// 2. 게임 씬(Scene) 정의
class GameScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private map!: Phaser.Tilemaps.Tilemap;
  private mainCamera!: Phaser.Cameras.Scene2D.Camera;
  private isFollowing: boolean = false;
  private playerSpeed: number = 200;

  constructor() {
    super('GameScene');
  }

  // 3. 리소스 로드 (preload)
  preload() {
    console.log('--- V32 TEST: preload() 시작 (그림자 로직 삭제) ---');

    this.load.on('filefail', (key: string) => {
      console.error(
        `❗️ 애셋 로드 실패! 키: ${key}. public 폴더의 경로와 파일 이름을 확인하세요.`,
      );
    });

    this.load.tilemapTiledJSON('map_demo', 'assets/maps/demo_stage.json');
    this.load.image('tiles_main_key', 'assets/maps/stage_street_tilesets.png');

    const directions = ['se', 'sw', 'ne', 'nw'];
    directions.forEach((dir) => {
      this.load.spritesheet(
        `player_idle_${dir}`,
        `assets/sprites/player_idle_${dir}.png`,
        { frameWidth: 96, frameHeight: 96 },
      );
      this.load.spritesheet(
        `player_walk_${dir}`,
        `assets/sprites/player_walk_${dir}.png`,
        { frameWidth: 96, frameHeight: 96 },
      );
    });
  }

  // 4. 씬 생성 (create)
  create() {
    console.log('--- V32 TEST: create() 시작 (그림자 로직 삭제) ---');
    (window as any).gameScene = this;

    // 맵 생성
    this.map = this.make.tilemap({ key: 'map_demo' });
    if (!this.map) {
      console.error('맵 객체 생성 실패.');
      return;
    }

    const tileset = this.map.addTilesetImage(
      'stage_street_tilesets',
      'tiles_main_key',
    );
    if (!tileset) {
      console.error('타일셋 추가 실패.');
      return;
    }

    const groundLayer = this.map.createLayer('Ground', tileset, 0, 0);
    if (!groundLayer) return;

    groundLayer.setCollisionByProperty({ collides: true });
    // ❗️ 조명 파이프라인 제거

    const mapWidth = this.map.widthInPixels;
    const mapHeight = this.map.heightInPixels;
    this.physics.world.setBounds(0, 0, mapWidth, mapHeight);

    // ❗️ 그림자 생성 코드 삭제

    // 플레이어 생성
    this.player = this.physics.add.sprite(
      mapWidth / 2,
      mapHeight / 2,
      'player_idle_se',
    );
    this.player.setOrigin(0.5, 0.75);
    this.player.body.setSize(32, 32);
    this.player.body.setOffset(32, 60);
    this.player.setCollideWorldBounds(true);
    // ❗️ 조명 파이프라인 제거

    // ❗️ Sun 조명 생성 코드 삭제

    this.physics.add.collider(this.player, groundLayer);

    // 카메라 설정
    this.mainCamera = this.cameras.main;
    this.mainCamera.setZoom(1);
    this.mainCamera.centerOn(mapWidth / 2, mapHeight / 2);

    this.createPlayerAnims();
    this.cursors = this.input.keyboard.createCursorKeys();
  }

  // 5. 매 프레임 업데이트
  update() {
    if (!this.player || !this.cursors) return;

    // ❗️ 그림자 업데이트 로직 삭제

    const speed = this.playerSpeed;
    let velocityX = 0;
    let velocityY = 0;
    let currentAnim = this.player.anims.currentAnim?.key || 'anim_idle_se';

    const left = this.cursors.left.isDown;
    const right = this.cursors.right.isDown;
    const up = this.cursors.up.isDown;
    const down = this.cursors.down.isDown;

    // 이동 로직 (8방향)
    if (up && left) {
      velocityX = -speed;
      velocityY = -speed * 0.5;
      currentAnim = 'anim_walk_nw';
    } else if (up && right) {
      velocityX = speed;
      velocityY = -speed * 0.5;
      currentAnim = 'anim_walk_ne';
    } else if (down && left) {
      velocityX = -speed;
      velocityY = speed * 0.5;
      currentAnim = 'anim_walk_sw';
    } else if (down && right) {
      velocityX = speed;
      velocityY = speed * 0.5;
      currentAnim = 'anim_walk_se';
    } else if (up) {
      velocityX = 0;
      velocityY = -speed;
      currentAnim = 'anim_walk_ne';
    } else if (down) {
      velocityX = 0;
      velocityY = speed;
      currentAnim = 'anim_walk_se';
    } else if (left) {
      velocityX = -speed;
      velocityY = 0;
      currentAnim = 'anim_walk_sw';
    } else if (right) {
      velocityX = speed;
      velocityY = 0;
      currentAnim = 'anim_walk_se';
    }

    this.player.body.velocity.x = velocityX;
    this.player.body.velocity.y = velocityY;

    if (velocityX === 0 && velocityY === 0) {
      const direction = currentAnim.split('_')[2];
      this.player.anims.play(`anim_idle_${direction}`, true);
    } else {
      // 카메라 팔로우와 무관하게 걷기 애니메이션 재생
      this.player.anims.play(currentAnim, true);
    }

    this.player.setDepth(this.player.y);
  }

  private createPlayerAnims() {
    const walkFrameRate = 8;
    const idleFrameRate = 6;
    const directions = ['se', 'sw', 'ne', 'nw'];

    directions.forEach((dir) => {
      const idleKey = `player_idle_${dir}`;
      const walkKey = `player_walk_${dir}`;

      if (checkFrames(this, idleKey, 3, 96)) {
        this.anims.create({
          key: `anim_idle_${dir}`,
          frames: [
            { key: idleKey, frame: 0 },
            { key: idleKey, frame: 1 },
            { key: idleKey, frame: 2 },
            { key: idleKey, frame: 1 },
          ],
          frameRate: idleFrameRate,
          repeat: -1,
        });
      }

      if (checkFrames(this, walkKey, 4, 96)) {
        this.anims.create({
          key: `anim_walk_${dir}`,
          frames: this.anims.generateFrameNumbers(walkKey, {
            start: 0,
            end: 3,
          }),
          frameRate: walkFrameRate,
          repeat: -1,
        });
      }
    });
  }

  // UI Public Methods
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
      this.toggleFollow(false);
      const toggle = document.getElementById(
        'follow-toggle',
      ) as HTMLInputElement;
      if (toggle) toggle.checked = false;
    }
    this.mainCamera.scrollX += dx;
    this.mainCamera.scrollY += dy;
  }
  public toggleFollow(follow: boolean) {
    this.isFollowing = follow;
    if (follow) {
      this.mainCamera.startFollow(this.player, true, 0.1, 0.1);
    } else {
      this.mainCamera.stopFollow();
    }
  }
  public resetCamera() {
    this.isFollowing = false;
    const toggle = document.getElementById(
      'follow-toggle',
    ) as HTMLInputElement;
    if (toggle) toggle.checked = false;
    this.mainCamera.stopFollow();
    this.mainCamera.zoomTo(1, 300);
    this.mainCamera.centerOn(
      this.map.widthInPixels / 2,
      this.map.heightInPixels / 2,
    );
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1024,
  height: 768,
  parent: 'game-container',
  backgroundColor: '#2d2d2d',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scene: [GameScene],
  render: {
    pixelArt: true,
    antialias: false,
  },
};

new Phaser.Game(config);