import { computeHazardEvadeVector, getRealmConfig, vectorToDirection4 } from './rules';
import type {
  BossTelegraph,
  ChatMessage,
  LocalPlayerSyncPayload,
  PlayableZoneId,
  RemotePlayerState,
  SectId,
  SkillId,
  Vec2,
} from './types';
import { getZoneConfig } from './zoneConfig';

export interface WorldNetworkContext {
  bossAlive: boolean;
  bossPosition: Vec2;
  activeMonsters: Array<{ id: string; x: number; y: number }>;
  bossTelegraphs?: BossTelegraph[];
}

/**
 * Clean transport contract so the simulated multiplayer layer can be replaced
 * with Firebase Realtime Database (e.g. /zones/{zoneId}/players & /chat)
 * without changing a single line of engine.ts or React UI.
 */
export interface INetworkTransport {
  connect(localPlayerId: string, localPlayerName: string): void;
  disconnect(): void;
  switchZone(zoneId: PlayableZoneId): void;
  pushLocalState(payload: LocalPlayerSyncPayload): void;
  broadcastChat(sender: string, senderRealm: string, text: string): void;
  broadcastSystem(channel: 'system' | 'boss', text: string): void;
  damageRemotePlayer(playerId: string, amount: number): boolean;
  step(dt: number, ctx: WorldNetworkContext): void;
  getRemotePlayers(): RemotePlayerState[];
  getChatHistory(): ChatMessage[];
}

interface SimulatedBotConfig {
  id: string;
  name: string;
  sectId: SectId;
  realmLevel: number;
  robeTheme: RemotePlayerState['robeTheme'];
  role: 'meditator' | 'farmer' | 'boss_hunter';
  offsetFromSafe: Vec2;
  offsetFromFarm: Vec2;
  phrasesByZone: Record<PlayableZoneId, string[]>;
}

const SIMULATED_BOTS: SimulatedBotConfig[] = [
  {
    id: 'bot_1',
    name: 'Bạch Vân Kiếm Tôn',
    sectId: 'sword',
    realmLevel: 3,
    robeTheme: 'azure',
    role: 'boss_hunter',
    offsetFromSafe: { x: -115, y: 78 },
    offsetFromFarm: { x: -120, y: -120 },
    phrasesByZone: {
      thanh_van_chau: [
        'Huyết Ma Long sắp hồi sinh, anh em tập hợp Cổ Kiếm Đàn!',
        'Kiếm ý thông thiên — Vạn Kiếm Quy Tông!',
        'Qua Bến Linh Chu phía Tây bay sang Huyền Băng Cốc săn Băng Phượng nào!',
      ],
      huyen_bang_coc: [
        'Băng Phượng tại Hàn Băng Tế Đàn phía Bắc cực mạnh, anh em lên hợp lực!',
        'Tinh thể băng nơi đây tụ linh khí rất dồi dào!',
        'Kiếm ý phá băng — Vạn Kiếm Quy Tông!',
      ],
    },
  },
  {
    id: 'bot_2',
    name: 'Lãnh Nguyệt Tiên Tử',
    sectId: 'thunder',
    realmLevel: 2,
    robeTheme: 'violet',
    role: 'meditator',
    offsetFromSafe: { x: -136, y: 68 },
    offsetFromFarm: { x: 0, y: 0 },
    phrasesByZone: {
      thanh_van_chau: [
        'Cửu Tiêu Lôi Điện tụ linh khí trước Đại Điện nhanh thật~',
        'Hồ sen cạnh Lương Đình có cả Tiên Hạc và Cá Chép Koi đẹp quá!',
        'Ai muốn đổi sang Lôi Tu cứ gặp Chưởng Môn Truyền Công ở giữa quảng trường nhé.',
      ],
      huyen_bang_coc: [
        'Tuyết rơi ở Hàn Băng Điện đẹp quá, tọa thiền tĩnh tâm thật tuyệt~',
        'Lôi Cầu Truy Kích đánh Băng Lang rất hiệu quả đó các đạo hữu!',
        'Linh Chu đỗ ngay Bến Tuyết Cảng phía Tây để về Thanh Vân Châu đấy.',
      ],
    },
  },
  {
    id: 'bot_3',
    name: 'Huyết Sát Ma Quân',
    sectId: 'blade',
    realmLevel: 2,
    robeTheme: 'crimson',
    role: 'boss_hunter',
    offsetFromSafe: { x: 145, y: 82 },
    offsetFromFarm: { x: -240, y: -80 },
    phrasesByZone: {
      thanh_van_chau: [
        'Huyết Sát Đao Môn chém một đao rung chuyển Cổ Kiếm Đàn!',
        'Huyết Ma Long hôm nay rớt nhiều Linh Thạch đấy!',
        'Bật Bá Thể Xung Phong rồi né vùng đỏ của Boss ra anh em!',
      ],
      huyen_bang_coc: [
        'Hàn khí của Băng Phượng rát thật, mở Huyết Ma Lãnh Địa lên anh em!',
        'Băng Lang vùng này rớt nhiều Linh Thạch hơn Rừng Trúc hẳn!',
        'Ai dám tỷ thí Đồ Sát với Đại Đao của ta không?',
      ],
    },
  },
  {
    id: 'bot_4',
    name: 'Thanh Trúc Đạo Nhân',
    sectId: 'sword',
    realmLevel: 1,
    robeTheme: 'emerald',
    role: 'farmer',
    offsetFromSafe: { x: 165, y: 95 },
    offsetFromFarm: { x: -160, y: 90 },
    phrasesByZone: {
      thanh_van_chau: [
        'Rừng Trúc mở rộng ra nhiều bãi quái farm sướng thật!',
        'Nhớ ghé Linh Dược Tiên Các mua Hồi Xuân Đan trước khi đánh Boss.',
        'Ngự Kiếm Truy Hồn dọn quái quá mượt!',
      ],
      huyen_bang_coc: [
        'Đàn Băng Lang ở Băng Lâm Tuyết Nguyên đông thật, farm tu vi nhanh quá!',
        'Hàn Băng Tinh Khôi hơi trâu, giữ khoảng cách rồi xả kiếm nhé.',
        'Bến Linh Chu ở ngay phía Tây nếu cần quay về Thanh Vân Châu.',
      ],
    },
  },
  {
    id: 'bot_5',
    name: 'Lôi Đình Cuồng Khách',
    sectId: 'thunder',
    realmLevel: 2,
    robeTheme: 'violet',
    role: 'boss_hunter',
    offsetFromSafe: { x: 88, y: 128 },
    offsetFromFarm: { x: 180, y: -60 },
    phrasesByZone: {
      thanh_van_chau: [
        'Cửu Thiên Thần Lôi giáng xuống Cổ Kiếm Đàn cực đã mắt!',
        'Cổng Tam Quan và Đại Điện Thanh Vân Trấn nhìn uy nghi thật sự!',
        'Lên Cổ Kiếm Đàn hợp lực trảm Yêu Vương nào!',
      ],
      huyen_bang_coc: [
        'Gọi Cửu Thiên Thần Lôi phá lớp băng của Băng Phượng cực đã tay!',
        'Lên Hàn Băng Tế Đàn săn Băng Phượng nào anh em!',
        'Mấy chú Tuyết Hồ ở Huyền Băng Cốc dễ thương quá!',
      ],
    },
  },
  {
    id: 'bot_6',
    name: 'Tiểu Linh Nhi',
    sectId: 'sword',
    realmLevel: 1,
    robeTheme: 'jade',
    role: 'meditator',
    offsetFromSafe: { x: 128, y: 66 },
    offsetFromFarm: { x: 0, y: 0 },
    phrasesByZone: {
      thanh_van_chau: [
        'Hoa đào bay quanh Thanh Vân Trấn lãng mạn quá~',
        'Mọi người nhớ ra Bến Linh Chu phía Tây đi thử Huyền Băng Cốc nhé!',
        'Gặp Chưởng Môn Truyền Công trước Đại Điện để thử đủ 3 môn phái nha!',
      ],
      huyen_bang_coc: [
        'Huyền Băng Cốc mát lạnh, Tuyết Liên phát sáng lung linh quá~',
        'Nhớ ghé Hàn Tuyết Tiên Cô mua đan dược trước khi săn Băng Phượng nha!',
        'Lên Linh Chu về Thanh Vân Trấn lúc nào cũng tiện!',
      ],
    },
  },
  {
    id: 'bot_7',
    name: 'Viêm Đao Bá Chủ',
    sectId: 'blade',
    realmLevel: 2,
    robeTheme: 'amber',
    role: 'farmer',
    offsetFromSafe: { x: -86, y: 132 },
    offsetFromFarm: { x: 120, y: 110 },
    phrasesByZone: {
      thanh_van_chau: [
        'Liệt Hỏa Đao Mang quét sạch cả đàn Yêu Lang Rừng Trúc!',
        'Đao Tu vừa trâu vừa hút huyết, solo bãi quái cực nhàn!',
        'Toàn Phong Hỏa Đao gom quái chém cực đã tay!',
      ],
      huyen_bang_coc: [
        'Thanh Đại Đao rực lửa đốt tan băng tuyết ở Huyền Băng Cốc!',
        'Toàn Phong Hỏa Đao xoay giữa đàn Băng Lang bao phê!',
        'Đao Tu tank Băng Phượng phía trước, Lôi Tu với Kiếm Tu xả chiêu sau lưng nhé!',
      ],
    },
  },
];

interface BotBrain {
  cfg: SimulatedBotConfig;
  state: RemotePlayerState;
  home: Vec2;
  waypoint: Vec2;
  aiTimer: number;
  skillCooldown: number;
  skillAnimTimer: number;
  dashTimer: number;
  dashCooldown: number;
  dashDir: Vec2;
  chatCooldown: number;
}

class SimulatedMultiplayerTransport implements INetworkTransport {
  private bots: BotBrain[] = [];
  private chatHistory: ChatMessage[] = [];
  private chatSeq = 1;
  private skillSeq = 1;
  private wasBossAlive = false;
  private currentZoneId: PlayableZoneId = 'thanh_van_chau';

  public connect(_localPlayerId: string, _localPlayerName: string): void {
    this.currentZoneId = 'thanh_van_chau';
    this.spawnBotsForZone('thanh_van_chau');

    this.chatHistory = [];
    this.broadcastSystem(
      'system',
      'Chào mừng đến Thanh Vân Châu! Có 7 đạo hữu Tam Đại Môn Phái đang tu luyện trực tuyến.'
    );
    this.pushChat(
      'Tiểu Linh Nhi',
      'Trúc Cơ',
      'world',
      'Gặp Chưởng Môn Truyền Công trước Đại Điện để chuyển thử Kiếm Tu, Lôi Tu & Đao Tu miễn phí nhé~',
      '#5eead4'
    );
    this.pushChat(
      'Bạch Vân Kiếm Tôn',
      'Nguyên Anh',
      'world',
      'Huyết Ma Long đang hiện thế tại Cổ Kiếm Đàn phía Bắc, anh em lên đánh Boss!',
      '#7dd3fc'
    );
  }

  public switchZone(zoneId: PlayableZoneId): void {
    this.currentZoneId = zoneId;
    this.wasBossAlive = false;
    this.spawnBotsForZone(zoneId);
    const cfg = getZoneConfig(zoneId);
    this.broadcastSystem(
      'system',
      `Linh Chu đã cập bến ${cfg.name} (${cfg.realmTier}). Có 7 đạo hữu đang tu luyện tại đây.`
    );
  }

  private spawnBotsForZone(zoneId: PlayableZoneId): void {
    const zc = getZoneConfig(zoneId);
    this.bots = SIMULATED_BOTS.map((cfg, idx) => {
      const realm = getRealmConfig(cfg.realmLevel);
      const maxHp = Math.round((220 + realm.maxHpBonus) * (cfg.sectId === 'blade' ? 1.2 : 1));
      const home =
        cfg.role === 'farmer'
          ? { x: zc.farmCenter.x + cfg.offsetFromFarm.x, y: zc.farmCenter.y + cfg.offsetFromFarm.y }
          : { x: zc.safeCenter.x + cfg.offsetFromSafe.x, y: zc.safeCenter.y + cfg.offsetFromSafe.y };
      const state: RemotePlayerState = {
        id: cfg.id,
        name: cfg.name,
        sectId: cfg.sectId,
        realmLevel: cfg.realmLevel,
        robeTheme: cfg.robeTheme,
        x: home.x,
        y: home.y,
        vx: 0,
        vy: 0,
        facing: 'down',
        animState: cfg.role === 'meditator' ? 'meditate' : 'idle',
        hp: maxHp,
        maxHp,
        pvpMode: cfg.id === 'bot_3' ? 'pk' : 'peace',
        chatBubble: null,
        chatBubbleTimer: 0,
        lastSkillId: null,
        lastSkillTarget: null,
        lastSkillSeq: 0,
        respawnTimer: 0,
      };
      return {
        cfg,
        state,
        home,
        waypoint: { ...home },
        aiTimer: 1.5 + idx * 0.7,
        skillCooldown: 2 + idx * 0.6,
        skillAnimTimer: 0,
        dashTimer: 0,
        dashCooldown: 0,
        dashDir: { x: 1, y: 0 },
        chatCooldown: 5 + idx * 3.5,
      };
    });
  }

  public disconnect(): void {
    this.bots = [];
  }

  public pushLocalState(_payload: LocalPlayerSyncPayload): void {
    // Firebase Realtime Database hook point (`/zones/{zoneId}/players/{uid}`).
  }

  public broadcastChat(sender: string, senderRealm: string, text: string): void {
    const clean = text.trim().slice(0, 90);
    if (!clean) return;
    this.pushChat(sender, senderRealm, 'world', clean, '#fef08a');
  }

  public broadcastSystem(channel: 'system' | 'boss', text: string): void {
    this.pushChat(
      channel === 'boss' ? 'Cảnh Báo Boss' : 'Hệ Thống',
      '',
      channel,
      text,
      channel === 'boss' ? '#fda4af' : '#99f6e4'
    );
  }

  public damageRemotePlayer(playerId: string, amount: number): boolean {
    const bot = this.bots.find((b) => b.state.id === playerId);
    if (!bot || bot.state.respawnTimer > 0) return false;
    bot.state.hp = Math.max(0, bot.state.hp - amount);
    if (bot.state.hp <= 0) {
      bot.state.animState = 'dead';
      bot.state.respawnTimer = 8;
      bot.state.chatBubble = 'Đạo hữu kiếm pháp cao cường!';
      bot.state.chatBubbleTimer = 3;
      const zc = getZoneConfig(this.currentZoneId);
      this.broadcastSystem('system', `${bot.state.name} bị trọng thương và trở về khu an toàn ${zc.name}.`);
      return true;
    }
    return false;
  }

  public step(dt: number, ctx: WorldNetworkContext): void {
    const zc = getZoneConfig(this.currentZoneId);
    if (ctx.bossAlive && !this.wasBossAlive) {
      const caller = this.bots[0];
      if (caller) {
        const msg = `Boss ${zc.bossName.split('·')[0].trim()} đã hiện thế ở phía Bắc! Lên thôi anh em!`;
        caller.state.chatBubble = msg;
        caller.state.chatBubbleTimer = 4.2;
        this.pushChat(
          caller.cfg.name,
          getRealmConfig(caller.cfg.realmLevel).shortName,
          'world',
          msg,
          '#7dd3fc'
        );
      }
    }
    this.wasBossAlive = ctx.bossAlive;

    for (let i = 0; i < this.bots.length; i++) {
      const b = this.bots[i];
      const st = b.state;

      if (st.chatBubbleTimer > 0) {
        st.chatBubbleTimer -= dt;
        if (st.chatBubbleTimer <= 0) st.chatBubble = null;
      }

      if (st.respawnTimer > 0) {
        st.respawnTimer -= dt;
        st.vx = 0;
        st.vy = 0;
        if (st.respawnTimer <= 0) {
          st.hp = st.maxHp;
          st.x = zc.safeCenter.x + (i - 2.5) * 45;
          st.y = zc.safeCenter.y + 65;
          st.animState = 'idle';
        }
        continue;
      }

      b.aiTimer -= dt;
      b.skillCooldown = Math.max(0, b.skillCooldown - dt);
      b.skillAnimTimer = Math.max(0, b.skillAnimTimer - dt);
      b.dashCooldown = Math.max(0, b.dashCooldown - dt);
      b.chatCooldown -= dt;

      // 1. Active Thuấn Bộ evasion dash movement!
      if (b.dashTimer > 0) {
        b.dashTimer -= dt;
        const dashSpeed = 485;
        st.vx = b.dashDir.x * dashSpeed;
        st.vy = b.dashDir.y * dashSpeed;
        st.x = Math.max(80, Math.min(zc.width - 80, st.x + st.vx * dt));
        st.y = Math.max(80, Math.min(zc.height - 80, st.y + st.vy * dt));
        st.facing = vectorToDirection4(st.vx, st.vy, st.facing);
        st.animState = 'dash';
        if (b.dashTimer <= 0) {
          st.animState = 'idle';
        }
        continue;
      }

      // 2. Boss Red Telegraph Evasion: Bots automatically Thuấn Bộ out of Boss danger zones!
      const telegraphs = ctx.bossTelegraphs;
      if (telegraphs && telegraphs.length > 0) {
        const evade = computeHazardEvadeVector(st.x, st.y, telegraphs);
        if (evade) {
          if (b.dashCooldown <= 0) {
            b.dashDir = evade;
            b.dashTimer = 0.24;
            b.dashCooldown = 1.35;
            st.vx = evade.x * 485;
            st.vy = evade.y * 485;
            st.facing = vectorToDirection4(evade.x, evade.y, st.facing);
            st.animState = 'dash';
            if (!st.chatBubble && Math.random() < 0.38) {
              const callouts = ['Thuấn Bộ né chiêu!', 'Né vùng đỏ!', 'Cẩn thận Boss xả chiêu!'];
              st.chatBubble = callouts[i % callouts.length];
              st.chatBubbleTimer = 2.0;
            }
            continue;
          } else {
            // Dash on cooldown -> sprint quickly toward safety
            this.moveBotToward(st, st.x + evade.x * 90, st.y + evade.y * 90, 172, dt);
            continue;
          }
        }
      }

      if (b.chatCooldown <= 0) {
        b.chatCooldown = 14 + Math.random() * 14;
        const pool = b.cfg.phrasesByZone[this.currentZoneId];
        const phrase = pool[Math.floor(Math.random() * pool.length)];
        st.chatBubble = phrase;
        st.chatBubbleTimer = 3.8;
        this.pushChat(
          b.cfg.name,
          getRealmConfig(b.cfg.realmLevel).shortName,
          'world',
          phrase,
          b.cfg.robeTheme === 'crimson'
            ? '#fca5a5'
            : b.cfg.robeTheme === 'violet'
              ? '#d8b4fe'
              : b.cfg.robeTheme === 'azure'
                ? '#7dd3fc'
                : '#86efac'
        );
      }

      const shouldRaidBoss =
        ctx.bossAlive &&
        (b.cfg.role === 'boss_hunter' || (b.cfg.id === 'bot_5' && Math.sin(i + b.chatCooldown) > -0.2));

      let targetEnemy: Vec2 | null = null;
      if (shouldRaidBoss) {
        targetEnemy = ctx.bossPosition;
      } else if (b.cfg.role === 'farmer' || b.cfg.role === 'boss_hunter') {
        let bestDist = 540;
        for (const m of ctx.activeMonsters) {
          const d = Math.hypot(m.x - st.x, m.y - st.y);
          if (d < bestDist) {
            bestDist = d;
            targetEnemy = { x: m.x, y: m.y };
          }
        }
      }

      if (b.cfg.role === 'meditator' && !shouldRaidBoss) {
        const distHome = Math.hypot(b.home.x - st.x, b.home.y - st.y);
        if (distHome > 24) {
          this.moveBotToward(st, b.home.x, b.home.y, 125, dt);
        } else {
          st.vx = 0;
          st.vy = 0;
          st.facing = 'down';
          st.animState = 'meditate';
          st.hp = Math.min(st.maxHp, st.hp + 15 * dt);
        }
        continue;
      }

      if (targetEnemy) {
        const dx = targetEnemy.x - st.x;
        const dy = targetEnemy.y - st.y;
        const dist = Math.hypot(dx, dy);
        const preferredDist = shouldRaidBoss ? 132 + (i % 3) * 28 : 96;

        if (b.skillAnimTimer > 0) {
          st.vx = 0;
          st.vy = 0;
          st.facing = vectorToDirection4(dx, dy, st.facing);
          st.animState = 'skill';
          continue;
        }

        if (dist > preferredDist + 30) {
          let goalX = targetEnemy.x;
          let goalY = targetEnemy.y;
          if (shouldRaidBoss && st.y > zc.bossAltarCenter.y + 420 && Math.abs(st.x - zc.bossAltarCenter.x) > 150) {
            goalX = zc.bossAltarCenter.x;
            goalY = zc.bossAltarCenter.y + 480;
          }
          this.moveBotToward(st, goalX, goalY, 152, dt);
        } else {
          const orbitAng = Math.atan2(dy, dx) + (i % 2 === 0 ? 1.2 : -1.2);
          const strafeX = st.x + Math.cos(orbitAng) * 40;
          const strafeY = st.y + Math.sin(orbitAng) * 40;
          this.moveBotToward(st, strafeX, strafeY, 75, dt);
          st.facing = vectorToDirection4(dx, dy, st.facing);

          if (b.skillCooldown <= 0) {
            b.skillCooldown = 2.4 + Math.random() * 1.8;
            b.skillAnimTimer = 0.34;
            const skillChoice: SkillId =
              b.cfg.realmLevel >= 2 && Math.random() > 0.55 ? 'sword_rain' : 'swords';
            st.animState = 'skill';
            st.lastSkillId = skillChoice;
            st.lastSkillTarget = { x: targetEnemy.x, y: targetEnemy.y };
            st.lastSkillSeq = this.skillSeq++;
          }
        }
      } else {
        if (b.aiTimer <= 0 || Math.hypot(b.waypoint.x - st.x, b.waypoint.y - st.y) < 28) {
          b.aiTimer = 3.5 + Math.random() * 3;
          const base = b.cfg.role === 'farmer' ? zc.farmCenter : zc.bossAltarCenter;
          b.waypoint = {
            x: base.x + (Math.random() - 0.5) * 340,
            y: base.y + (Math.random() - 0.5) * 260,
          };
        }
        this.moveBotToward(st, b.waypoint.x, b.waypoint.y, 120, dt);
      }
    }
  }

  private moveBotToward(
    st: RemotePlayerState,
    tx: number,
    ty: number,
    speed: number,
    dt: number
  ): void {
    const dx = tx - st.x;
    const dy = ty - st.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      st.vx = 0;
      st.vy = 0;
      st.animState = 'idle';
      return;
    }
    st.vx = (dx / dist) * speed;
    st.vy = (dy / dist) * speed;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.facing = vectorToDirection4(st.vx, st.vy, st.facing);
    st.animState = 'run';
  }

  private pushChat(
    sender: string,
    senderRealm: string,
    channel: ChatMessage['channel'],
    text: string,
    color: string
  ): void {
    this.chatHistory.push({
      id: `chat_${this.chatSeq++}`,
      sender,
      senderRealm,
      channel,
      text,
      color,
      timestamp: Date.now(),
    });
    if (this.chatHistory.length > 26) {
      this.chatHistory.shift();
    }
  }

  public getRemotePlayers(): RemotePlayerState[] {
    return this.bots.map((b) => b.state);
  }

  public getChatHistory(): ChatMessage[] {
    return [...this.chatHistory];
  }
}

export class NetworkManager {
  private transport: INetworkTransport;

  constructor(transport?: INetworkTransport) {
    this.transport = transport ?? new SimulatedMultiplayerTransport();
  }

  public setTransport(transport: INetworkTransport): void {
    this.transport.disconnect();
    this.transport = transport;
  }

  public connect(localPlayerId: string, localPlayerName: string): void {
    this.transport.connect(localPlayerId, localPlayerName);
  }

  public switchZone(zoneId: PlayableZoneId): void {
    this.transport.switchZone(zoneId);
  }

  public disconnect(): void {
    this.transport.disconnect();
  }

  public syncLocalPlayer(payload: LocalPlayerSyncPayload): void {
    this.transport.pushLocalState(payload);
  }

  public sendChat(sender: string, senderRealm: string, text: string): void {
    this.transport.broadcastChat(sender, senderRealm, text);
  }

  public announceSystem(channel: 'system' | 'boss', text: string): void {
    this.transport.broadcastSystem(channel, text);
  }

  public applyPvpDamage(remotePlayerId: string, amount: number): boolean {
    return this.transport.damageRemotePlayer(remotePlayerId, amount);
  }

  public update(dt: number, ctx: WorldNetworkContext): void {
    this.transport.step(dt, ctx);
  }

  public getRemotePlayers(): RemotePlayerState[] {
    return this.transport.getRemotePlayers();
  }

  public getChatMessages(): ChatMessage[] {
    return this.transport.getChatHistory();
  }
}
