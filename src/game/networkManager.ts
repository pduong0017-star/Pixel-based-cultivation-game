import { getRealmConfig, vectorToDirection4 } from './rules';
import type {
  ChatMessage,
  LocalPlayerSyncPayload,
  RemotePlayerState,
  SkillId,
  Vec2,
} from './types';
import { BAMBOO_FARM_CENTER, BOSS_ALTAR_CENTER, PLAZA_CENTER } from './worldMap';

export interface WorldNetworkContext {
  bossAlive: boolean;
  bossPosition: Vec2;
  activeMonsters: Array<{ id: string; x: number; y: number }>;
}

/**
 * Clean transport contract so the simulated multiplayer layer can be replaced
 * with Firebase Realtime Database (e.g. /rooms/main/players & /chat)
 * without changing a single line of engine.ts or React UI.
 */
export interface INetworkTransport {
  connect(localPlayerId: string, localPlayerName: string): void;
  disconnect(): void;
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
  realmLevel: number;
  robeTheme: RemotePlayerState['robeTheme'];
  role: 'meditator' | 'farmer' | 'boss_hunter';
  home: Vec2;
  phrases: string[];
}

const SIMULATED_BOTS: SimulatedBotConfig[] = [
  {
    id: 'bot_1',
    name: 'Bạch Vân Kiếm Tôn',
    realmLevel: 3,
    robeTheme: 'azure',
    role: 'boss_hunter',
    home: { x: 1360, y: 1460 },
    phrases: [
      'Huyết Ma Long sắp hồi sinh, anh em tập hợp Cổ Kiếm Đàn!',
      'Kiếm ý thông thiên — Vạn Kiếm Quy Tông!',
      'Đạo hữu nào đi săn Boss cùng không?',
    ],
  },
  {
    id: 'bot_2',
    name: 'Lãnh Nguyệt Tiên Tử',
    realmLevel: 2,
    robeTheme: 'violet',
    role: 'meditator',
    home: { x: 1330, y: 1390 },
    phrases: [
      'Đài phun linh khí ở Thanh Vân Trấn hồi tu vi nhanh quá.',
      'Sắp đủ tu vi độ Lôi Kiếp lên Nguyên Anh rồi!',
      'Chào các đạo hữu mới vào môn phái nhé.',
    ],
  },
  {
    id: 'bot_3',
    name: 'Huyết Sát Ma Quân',
    realmLevel: 2,
    robeTheme: 'crimson',
    role: 'boss_hunter',
    home: { x: 2150, y: 1360 },
    phrases: [
      'Ai dám bật Đồ Sát lên Cổ Kiếm Đàn tỷ thí không?',
      'Huyết Ma Long hôm nay rớt nhiều Linh Thạch đấy!',
      'Tránh xa phạm vi vòng đỏ của Boss ra anh em!',
    ],
  },
  {
    id: 'bot_4',
    name: 'Thanh Trúc Đạo Nhân',
    realmLevel: 1,
    robeTheme: 'emerald',
    role: 'farmer',
    home: { x: 2180, y: 1520 },
    phrases: [
      'Rừng Trúc yêu thú đông thật, farm Linh Thạch cực sướng.',
      'Nhớ ghé Linh Dược Tiên Cô mua Hồi Xuân Đan trước khi đánh Boss.',
      'Ngự Kiếm Truy Hồn dọn quái quá mượt!',
    ],
  },
  {
    id: 'bot_5',
    name: 'Lôi Đình Cuồng Khách',
    realmLevel: 2,
    robeTheme: 'amber',
    role: 'farmer',
    home: { x: 2660, y: 1380 },
    phrases: [
      'Lôi Độn khóa chân yêu thú rồi xả chiêu là xong!',
      'Kiếm Khôi phía Đông rớt nhiều tu vi lắm anh em.',
      'Lên Cổ Kiếm Đàn hợp lực trảm Yêu Vương nào!',
    ],
  },
  {
    id: 'bot_6',
    name: 'Tiểu Linh Nhi',
    realmLevel: 1,
    robeTheme: 'jade',
    role: 'meditator',
    home: { x: 1555, y: 1410 },
    phrases: [
      'Ngồi tọa thiền ở quảng trường bình yên quá~',
      'Mọi người nhớ nhận nhiệm vụ của Trưởng Lão nhé!',
      'Chúc các đạo hữu độ kiếp thành công!',
    ],
  },
];

interface BotBrain {
  cfg: SimulatedBotConfig;
  state: RemotePlayerState;
  waypoint: Vec2;
  aiTimer: number;
  skillCooldown: number;
  chatCooldown: number;
}

class SimulatedMultiplayerTransport implements INetworkTransport {
  private bots: BotBrain[] = [];
  private chatHistory: ChatMessage[] = [];
  private chatSeq = 1;
  private skillSeq = 1;
  private wasBossAlive = false;

  public connect(_localPlayerId: string, _localPlayerName: string): void {
    this.bots = SIMULATED_BOTS.map((cfg, idx) => {
      const realm = getRealmConfig(cfg.realmLevel);
      const maxHp = 220 + realm.maxHpBonus;
      const state: RemotePlayerState = {
        id: cfg.id,
        name: cfg.name,
        realmLevel: cfg.realmLevel,
        robeTheme: cfg.robeTheme,
        x: cfg.home.x,
        y: cfg.home.y,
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
        waypoint: { ...cfg.home },
        aiTimer: 1.5 + idx * 0.7,
        skillCooldown: 2 + idx * 0.6,
        chatCooldown: 4 + idx * 3.5,
      };
    });

    this.chatHistory = [];
    this.broadcastSystem(
      'system',
      'Chào mừng đến Thanh Vân Giới! Có 6 tu sĩ trực tuyến đang cùng tu luyện.'
    );
    this.pushChat(
      'Tiểu Linh Nhi',
      'Trúc Cơ',
      'world',
      'Chào đạo hữu mới tới Thanh Vân Trấn! Gặp Trưởng Lão nhận nhiệm vụ nhé~',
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

  public disconnect(): void {
    this.bots = [];
  }

  public pushLocalState(_payload: LocalPlayerSyncPayload): void {
    // In a Firebase Realtime Database transport, this throttles & writes
    // to `/worlds/thanh_van/players/{uid}`. No-op in local simulation.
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
      this.broadcastSystem('system', `${bot.state.name} bị trọng thương và trở về Thanh Vân Trấn dưỡng thương.`);
      return true;
    }
    return false;
  }

  public step(dt: number, ctx: WorldNetworkContext): void {
    if (ctx.bossAlive && !this.wasBossAlive) {
      const caller = this.bots[0];
      if (caller) {
        const msg = 'Boss Thế Giới Huyết Ma Long đã hồi sinh tại Cổ Kiếm Đàn! Lên thôi anh em!';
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
          st.x = PLAZA_CENTER.x + (i - 2.5) * 45;
          st.y = PLAZA_CENTER.y + 65;
          st.animState = 'idle';
        }
        continue;
      }

      b.aiTimer -= dt;
      b.skillCooldown = Math.max(0, b.skillCooldown - dt);
      b.chatCooldown -= dt;

      // Occasional organic world chat + overhead bubble
      if (b.chatCooldown <= 0) {
        b.chatCooldown = 14 + Math.random() * 14;
        const phrase = b.cfg.phrases[Math.floor(Math.random() * b.cfg.phrases.length)];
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

      // Decide objective: Meditators mostly meditate in town (1 joins Boss when active);
      // Boss hunters rush Cổ Kiếm Đàn whenever World Boss is alive; Farmers patrol Rừng Trúc.
      const shouldRaidBoss =
        ctx.bossAlive &&
        (b.cfg.role === 'boss_hunter' || (b.cfg.id === 'bot_5' && Math.sin(i + b.chatCooldown) > -0.2));

      let targetEnemy: Vec2 | null = null;
      if (shouldRaidBoss) {
        targetEnemy = ctx.bossPosition;
      } else if (b.cfg.role === 'farmer' || b.cfg.role === 'boss_hunter') {
        // Pick nearest monster in Rừng Trúc
        let bestDist = 480;
        for (const m of ctx.activeMonsters) {
          const d = Math.hypot(m.x - st.x, m.y - st.y);
          if (d < bestDist) {
            bestDist = d;
            targetEnemy = { x: m.x, y: m.y };
          }
        }
      }

      if (b.cfg.role === 'meditator' && !shouldRaidBoss) {
        const distHome = Math.hypot(b.cfg.home.x - st.x, b.cfg.home.y - st.y);
        if (distHome > 24) {
          this.moveBotToward(st, b.cfg.home.x, b.cfg.home.y, 125, dt);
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
        const preferredDist = shouldRaidBoss ? 125 + (i % 3) * 28 : 92;

        if (dist > preferredDist + 30) {
          // Route smoothly via north stone road when travelling from town to Cổ Kiếm Đàn
          let goalX = targetEnemy.x;
          let goalY = targetEnemy.y;
          if (shouldRaidBoss && st.y > 960 && Math.abs(st.x - 1465) > 130) {
            goalX = 1465;
            goalY = 1040;
          }
          this.moveBotToward(st, goalX, goalY, 152, dt);
        } else {
          // Orbit / kite slightly around Boss or monster and cast flying sword skills!
          const orbitAng = Math.atan2(dy, dx) + (i % 2 === 0 ? 1.2 : -1.2);
          const strafeX = st.x + Math.cos(orbitAng) * 40;
          const strafeY = st.y + Math.sin(orbitAng) * 40;
          this.moveBotToward(st, strafeX, strafeY, 75, dt);
          st.facing = vectorToDirection4(dx, dy, st.facing);

          if (b.skillCooldown <= 0) {
            b.skillCooldown = 2.4 + Math.random() * 1.8;
            const skillChoice: SkillId =
              b.cfg.realmLevel >= 2 && Math.random() > 0.55 ? 'sword_rain' : 'swords';
            st.animState = 'skill';
            st.lastSkillId = skillChoice;
            st.lastSkillTarget = { x: targetEnemy.x, y: targetEnemy.y };
            st.lastSkillSeq = this.skillSeq++;
          }
        }
      } else {
        // Patrol near Bamboo Forest farming area
        if (b.aiTimer <= 0 || Math.hypot(b.waypoint.x - st.x, b.waypoint.y - st.y) < 28) {
          b.aiTimer = 3.5 + Math.random() * 3;
          const base = b.cfg.role === 'farmer' ? BAMBOO_FARM_CENTER : BOSS_ALTAR_CENTER;
          b.waypoint = {
            x: base.x + (Math.random() - 0.5) * 320,
            y: base.y + (Math.random() - 0.5) * 240,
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

/**
 * Facade consumed by TopDownXianxiaEngine.
 * Swap `transport` to a FirebaseRealtimeTransport later without touching game logic.
 */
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
