import { clamp, lerp, wrapPi } from './rig.js';

/**
 * 朝向：一出戏里主角在左、朝右（facing: 1），配角在右、朝左（facing: -1），两人面对面。
 * 运行时不再自动翻面——以前走到画卷边上会各自回身，同一出戏里"谁跟谁同向"随时变，
 * 观众没法据此理解手势。需要改朝向时由观众「比耶」（食指+中指伸出）触发，
 * 见 applyTurnGesture()。万一某个资产本身是镜像画的，把那一行的 facing 取反即可。
 */

/** 剧目：六出戏。每出可以带 beats（剧情节拍），节拍里能要求观众做某个动作才继续。 */
export const SCENES = [
  {
    id: 'moon',
    name: '月上柳梢',
    subtitle: '才子佳人 · 庭院景',
    caption: '一盏灯，一张皮。两手执签，便有了悲欢。',
    hint: '两手并拢 = 作揖，剧情才往下走',
    cast: [
      { asset: '长辫女子', x: -190, facing: 1, height: 590, lead: true },
      { asset: '乌帽书生', x: 210, facing: -1, height: 560 },
    ],
    props: [
      { asset: '凉亭', x: -390, y: -320, height: 290, opacity: 0.52 },
      { asset: '梅花', x: 430, y: -352, height: 215, opacity: 0.56 },
      { asset: '牡丹', x: -560, y: -378, height: 130, opacity: 0.58 },
    ],
    beats: [
      { text: '月上柳梢头，人约黄昏后。', wait: 2.4 },
      { text: '（作揖）小生这厢有礼了。', cue: 'bow' },
      { text: '佳人还礼，低头不语，脸先红了。', cue: 'bow' },
      { text: '一盏灯，两张皮，一段情。', wait: 3.2 },
    ],
  },
  {
    id: 'battle',
    name: '沙场点兵',
    subtitle: '武生武将 · 校场景',
    caption: '鞭为马，枪作阵。三根竹签，也能走遍千军万马。',
    hint: '双手举高（举到画面顶部）保持两秒 = 亮相换出目',
    duet: true,
    cast: [
      { asset: '翎冠武生', x: -210, facing: 1, height: 600, lead: true },
      { asset: '持戟武将', x: 230, facing: -1, height: 580 },
    ],
    props: [
      { asset: '宝塔', x: -480, y: -330, height: 355, opacity: 0.5 },
      { asset: '竹子', x: 490, y: -360, height: 400, opacity: 0.54 },
    ],
    beats: [
      { text: '帐下点兵，鼓声三通。', wait: 2.2 },
      { text: '（亮相）好一员虎将！', cue: 'raise' },
      { text: '刀枪并举，杀声震天。', cue: 'swing' },
      { text: '鞭为马，枪作阵——千军万马，只在一双手。', wait: 3.2 },
    ],
  },
  {
    id: 'crane',
    name: '仙翁跨鹤',
    subtitle: '神仙道化 · 云山景',
    caption: '鹤背清风，一管竹签，也能腾云。',
    hint: '双手举高 = 腾云，双拳 = 定格留影',
    cast: [
      { asset: '骑鹤仙人', x: -220, facing: 1, height: 540, lead: true },
      { asset: '鹿', x: 300, facing: -1, height: 400 },
    ],
    props: [
      { asset: '拱桥', x: 40, y: -372, height: 225, opacity: 0.46 },
      { asset: '竹子', x: -560, y: -355, height: 385, opacity: 0.54 },
      { asset: '梅花', x: 520, y: -372, height: 190, opacity: 0.54 },
    ],
    beats: [
      { text: '云深不知处，一鹤自天来。', wait: 2.4 },
      { text: '（举高）仙翁跨鹤，腾云而起。', cue: 'raise' },
      { text: '人间千年，不过一梦。', wait: 3 },
    ],
  },
  {
    id: 'xiang',
    name: '西厢 · 月下相会',
    subtitle: '改编自《西厢记》· 庭院景',
    caption: '待月西厢下，迎风户半开。',
    hint: '两手并拢 = 作揖，两人见礼',
    cast: [
      { asset: '乌帽书生', x: -200, facing: 1, height: 570, lead: true },
      { asset: '长辫女子', x: 200, facing: -1, height: 580 },
    ],
    props: [
      { asset: '凉亭', x: 0, y: -330, height: 320, opacity: 0.45 },
      { asset: '梅花', x: -520, y: -356, height: 210, opacity: 0.55 },
      { asset: '竹子', x: 520, y: -352, height: 330, opacity: 0.5 },
    ],
    beats: [
      { text: '（张生上）待月西厢下，迎风户半开。', wait: 2.6 },
      { text: '（作揖）小生张珙，久慕小姐才名。', cue: 'bow' },
      { text: '（莺莺还礼）先生万福。', cue: 'bow' },
      { text: '（举高）隔墙花影动，疑是玉人来。', cue: 'raise' },
      { text: '月下相会，一诺千金。', wait: 3.2 },
    ],
  },
  {
    id: 'bawang',
    name: '霸王别姬',
    subtitle: '改编自《千金记》· 帐中景',
    caption: '力拔山兮气盖世，时不利兮骓不逝。',
    hint: '作揖 = 辞别，举高 = 起势',
    cast: [
      { asset: '持戟武将', x: -190, facing: 1, height: 600, lead: true },
      { asset: '长辫女子', x: 210, facing: -1, height: 570 },
    ],
    props: [
      { asset: '宝塔', x: 470, y: -336, height: 330, opacity: 0.44 },
      { asset: '竹子', x: -500, y: -358, height: 360, opacity: 0.5 },
    ],
    beats: [
      { text: '（帐中）四面楚歌，大王且饮酒。', wait: 2.6 },
      { text: '（作揖）虞姬，这一拜，便是永别。', cue: 'bow' },
      { text: '（举高）力拔山兮气盖世！', cue: 'raise' },
      { text: '（舞剑）汉兵已略地，四面楚歌声。', cue: 'swing' },
      { text: '大王意气尽，贱妾何聊生。', wait: 3.4 },
    ],
  },
  {
    id: 'baxian',
    name: '八仙 · 过海',
    subtitle: '改编自《八仙过海》· 海岛景',
    caption: '八仙过海，各显神通。',
    hint: '举高 = 腾云，甩手 = 显神通',
    cast: [
      { asset: '骑鹤仙人', x: -210, facing: 1, height: 560, lead: true },
      { asset: '龙', x: 260, facing: -1, height: 360 },
    ],
    props: [
      { asset: '拱桥', x: -30, y: -368, height: 240, opacity: 0.46 },
      { asset: '竹子', x: -560, y: -352, height: 340, opacity: 0.5 },
      { asset: '牡丹', x: 520, y: -374, height: 140, opacity: 0.55 },
    ],
    beats: [
      { text: '东海茫茫，八仙赴会。', wait: 2.4 },
      { text: '（举高）各显神通，腾云过海！', cue: 'raise' },
      { text: '（甩手）龙王现身，浪高三丈。', cue: 'swing' },
      { text: '八仙过海，各显神通。', wait: 3 },
    ],
  },
];


/** 谢幕（自动演绎）六段台词，导出给配音用 */
export const CURTAIN_LINES = [
  '六出已尽 · 灯未灭，戏未散',
  '两位角儿，向台下作揖',
  '亮相——一亮相，满堂彩',
  '换位，走一个圆场',
  '再拜，谢幕',
  '一盏灯，一张皮，谢谢观看',
];

export const STATE = {
  ATTRACT: 'attract',
  TUTORIAL: 'tutorial',
  ARMING: 'arming',
  PLAY: 'play',
  FREEZE: 'freeze',
  AUTOPLAY: 'autoplay', // 六幕演完后的自动演绎（谢幕）
  ENDING: 'ending',
};

/** 动作教学结束后的快捷键说明：无需识别手势，自动进入演出。 */
const SHORTCUT_LESSON = {
  id: 'shortcuts',
  title: '更多玩法 · G / K',
  tip: 'G 键：切换手掌模式 / 手指模式。K 键：循环切换灯箱剪影、剪影·镂空、套色皮影。8 秒后自动开演。',
  hold: 8,
  test: () => true,
};

/** 教学关：动作步骤要真的做出来，最后一步介绍快捷键 */
export const LESSON = [
  {
    id: 'raise',
    title: '举起一只手',
    tip: '手掌张开，抬到胸口高度，看着屏幕里的小窗',
    hold: 0.6,
    test: (input) => input.count >= 1 && input.anyOpen,
  },
  {
    id: 'move',
    title: '左右移动手掌',
    tip: '手掌左右平移，皮影的那只手会跟着你走',
    hold: 0.5,
    travel: 0.22, // 累计横向位移（归一化坐标）
    test: (input) => input.count >= 1 && input.anyOpen,
  },
  {
    id: 'fist',
    title: '握拳，把它定住',
    tip: '握紧拳头——这只手就不再跟你，停在原地（这就是“执签”）',
    hold: 0.8,
    test: (input) => !!(input.a.left?.fist || input.a.right?.fist),
  },
  {
    id: 'bow',
    title: '两手并拢，作揖',
    tip: '两只手并排靠到一拃宽、高矮差不多齐平——这就是作揖，剧情要靠它往下走',
    hold: 0.7,
    // 界要和正式演出完全一致（bowLimits），否则照着教学做也推不动剧情
    test: (input, show) => {
      const lim = show.bowLimits();
      return !!(
        input.a.left &&
        input.a.right &&
        input.a.left.open &&
        input.a.right.open &&
        input.pairDx != null &&
        input.pairDx < lim.near &&
        input.pairDy != null &&
        input.pairDy < lim.level
      );
    },
    hint: (input, show) => {
      const { near, level } = show.bowLimits();
      if (!input.a.left || !input.a.right) return '两只手都要在画面里，才能并到一起';
      if (input.pairDx != null && input.pairDx >= near) return '再靠近一点：两手并到一拃宽以内';
      if (input.pairDy != null && input.pairDy >= level) return '放齐平：两只手要一样高';
      return '并住别散，稳住一下';
    },
  },
  {
    id: 'both',
    title: '双手举高，亮相',
    tip: '两只手一起举过肩膀、接近画面顶部，保持半秒——皮影就亮相了',
    hold: 0.7,
    test: (input) => input.bothRaised,
    hint: (input, show) => {
      if (!input.a.left || !input.a.right) return '两只手都要进画面——把第二只手也抬起来';
      const enter = show.raiseLines().enter;
      const ly = input.handY?.left;
      const ry = input.handY?.right;
      if (ly == null || ry == null) return '把手掌对准镜头，看清掌面';
      if (Math.max(ly, ry) < enter + 0.08) return '就差一点：再举高，接近画面顶部';
      return '两只手一起举过头顶，举住别落';
    },
  },
  SHORTCUT_LESSON,
];

/** 手指模式（方案一）的教学关：教“捏住 = 执签 / 松开 = 放签 / 搓动 = 转腕” */
export const LESSON_FINGER = [
  {
    id: 'f-raise',
    title: '把手放进画面',
    tip: '手掌张开抬到胸前，让小窗里看得到你的手（先让它认出你）',
    hold: 0.6,
    test: (input) => input.count >= 1,
  },
  {
    id: 'f-pinch',
    figure: 'grip',
    title: '拇指食指捏住',
    tip: '像捏住一根竹签：拇指和食指指尖碰在一起——皮影那只手就被“签”带起来了',
    hold: 0.7,
    test: (input) => !!(input.a.left?.open || input.a.right?.open),
  },
  {
    id: 'f-release',
    figure: 'grip',
    title: '松开，手臂就落下',
    tip: '把拇指和食指分开——签松了，皮影的手自然垂下去',
    hold: 0.5,
    test: (input) => {
      const h = input.a.left || input.a.right;
      return !!(h && h.released);
    },
  },
  {
    id: 'f-roll',
    figure: 'grip',
    title: '搓动，让手腕转起来',
    tip: '捏住的同时，把拇指食指这条线转一转——这就是传统里的“搓签”，皮影手腕会跟着转',
    hold: 0.6,
    roll: 0.7, // 累计搓动角（弧度）
    test: (input) => !!(input.a.left?.open || input.a.right?.open),
  },
  {
    id: 'f-hold',
    title: '握拳，把这只手定住',
    tip: '和手掌模式一样：握起拳头，这只手就停在原地不跟手；松开又回到捏签跟手。两只手都握拳＝定格合影',
    hold: 0.6,
    test: (input) => !!(input.a.left?.fist || input.a.right?.fist),
  },
  {
    id: 'f-bow',
    title: '作揖：两手并拢，齐平',
    tip: '捏着签也能做——两只手并排靠到一拃宽、高矮差不多齐平，就是作揖。剧情靠它往下走一句',
    hold: 0.8,
    // 手指模式同样和正式判定对齐（bowLimits 里 fingerMode 那一档）
    test: (input, show) => {
      const lim = show.bowLimits();
      return !!(
        input.a.left &&
        input.a.right &&
        input.pairDx != null &&
        input.pairDx < lim.near &&
        input.pairDy != null &&
        input.pairDy < lim.level
      );
    },
    hint: (input, show) => {
      const { near, level } = show.bowLimits();
      if (!input.a.left || !input.a.right) return '两只手都要在画面里，才能并到一起';
      if (input.pairDx != null && input.pairDx >= near) return '再靠近一点：两手并到一拃宽以内';
      if (input.pairDy != null && input.pairDy >= level) return '放齐平：两只手要一样高';
      return '并住别散，稳住一下';
    },
  },
  {
    id: 'f-walk',
    title: '把手挪到左右',
    tip: '手移到画面左边或右边，皮影跟着走位；回到中间就站住',
    hold: 0.5,
    travel: 0.2,
    test: (input) => input.count >= 1,
  },
  SHORTCUT_LESSON,
];


export class Show {
  constructor({ stage, ui, audio, catalog, assets, loadAsset }) {
    this.stage = stage;
    this.ui = ui;
    this.audio = audio;
    this.catalog = catalog; // 资产索引
    this.assets = assets; // 名称 → 已解析的 woop 数据（按出目懒加载）
    this.loadAsset = loadAsset || null; // 缺资产时的加载器（由 boot 注入）
    this.state = STATE.ATTRACT;
    this.sceneIndex = 0;
    this.scene = null;
    this.stateTime = 0;
    this.clock = 0;
    this.lead = null;
    this.support = null;
    this.manual = null; // 键鼠演示：{left:{x,y,fist}, right:{...}}
    this.gestureHands = null;
    this.readHands = null;
    this.lastHandsTime = -999;
    this.armingProgress = 0;
    this.raiseTimer = 0;
    // 亮相（双手举高）的滞回锁：举上去判一次，一直保持到落下才解除。
    // 没有它的话手抖一帧就从"举着"掉成"没举"，2.5 秒的换出目永远凑不满。
    this.raiseLatch = false;
    this.raiseArmed = true; // 只有手落下来过，下一次举高才重新计数
    this.raiseEnterY = null; // 手掌 y 进入线（0=画面顶）；null = 按模式取默认，见 raiseLines()
    this.raiseExitY = null; // 落下线，要比 enter 大（更低）
    this.fistTimer = 0;
    this.moveIntent = 0;
    this.armSideByScreen = { left: 'left', right: 'right' };
    this.stats = { hands: 0, fps: 0 };
    this.skin = 'silhouette'; // silhouette | carved | painted
    this.still = false; // true = 皮影完全静止（验收对照用）
    this.handModes = new Map(); // label → 'fist' | 'open' | 'rest'（滞回用）

    // 方案一：手指控制（捏合执签 + 搓动转腕）
    this.fingerMode = false;
    this.gripThreshold = 0.55; // 拇指-食指距离 / 手掌尺寸，小于它算“捏住”
    this.rollScale = 0.55; // 搓动角 → 转腕幅度

    // 默认：一人两角——左手管左边那只皮影、右手管右边那只。这就是"一个人演两个角色"的
    // 演法，录视频靠的就是它。每只皮影只有一只手在管，它另一条胳膊由 driveSecondaryArm
    // 轻轻跟着动（不再死垂着）。想改成"一双手都作用于同一只主角皮影"（主控手带路、
    // 副手配合）：工具面板 →「一人两角」关掉，或 ?split=0。
    this.splitHands = true;
    // 主控手（每人一只）：先抬起/一直在的那只手带路，另一只手只负责配合
    this.mainSides = new Map(); // 'A'/'B' → 'left' | 'right'
    this.mainSideTimer = new Map(); // 主控手消失计时（超过 0.6s 才换人）
    // 副手"跟着动一点/偶尔活动"的状态按皮影各存一份（puppet._freeArm），不在这里集中持有
    this.turnLatch = { left: false, right: false };
    this.turnCool = { left: 0, right: 0 };
    this.walkGain = 0.95; // 手掌横向位置 → 皮影目标 x 的比例
    this.leadMove = 0;
    this.supportMove = 0;

    // 教学关
    this.lessonIndex = 0;
    this.lessonHold = 0;
    this.lessonTravel = 0;
    this.lessonLastX = null;
    this.lessonRoll = 0;
    this.lessonLastRoll = null;
    this.lessonDone = false;

    // 剧情节拍
    this.beatIndex = -1;
    this.beatTimer = 0;
    this.beatHold = 0;
    this.sceneChanging = false; // 防止快速点击“下一出”导致异步加载乱序
    this.posture = null; // 'bow' | 'flourish' | 'swing' | null
    this.lastPosture = null;
    this.swingLatch = 0; // 甩袖是瞬时动作，检测到后保持 0.5 秒
    this.cueHideUntil = 0; // 刚过一拍时短暂隐藏提示条
    this.rollZero = { left: null, right: null }; // 捏住那一刻的掌面角，作为转腕零点
    this.handClaims = new Map(); // 手（label）→ 它正在管的皮影，换手/丢手都不轻易改派
    // 认领的"保鲜期"：手离开画面超过这么久就释放它的认领，回来时按最近重新分配。
    // 太短（<1 秒）会让正常的遮挡、MediaPipe 掉帧也换人；太长（>3 秒）皮影会横穿
    // 半个屏幕去找手（"手从左走到右，皮影从右边飘过来"就是这么来的）。
    this.claimHoldSec = 1.5;
    this.claimSticky = true; // false = 纯最近跟随（每帧重算，?claim=nearest 可切）
    this.handClaimSeen = new Map(); // 手（label）→ 最后一次见到它时的 this.clock
    this.postureTimer = 0;
    this.prevPalmX = null;
    // 自动演绎
    this.autoTime = 0;
    this.autoSeg = -1;
  }

  async start() {
    await this.loadScene(0, { silent: true });
    this.setState(STATE.ATTRACT, { silent: true });
  }

  setState(next, { silent = false } = {}) {
    const prev = this.state;
    this.state = next;
    this.stateTime = 0;
    this.ui?.setState(next);
    if (next !== STATE.ATTRACT) this.ui?.setProgress(0);
    // 离开"开演"就把剧情提示收起来（定格/教学/待客都不该留着黄框）
    if (next !== STATE.PLAY) this.ui?.setCue(null);
    if (next === STATE.PLAY && prev !== STATE.PLAY) {
      // 刚换出目（beatIndex = -1）才从头讲故事；定格/教学结束后继续演
      if (this.beatIndex < 0) this.startBeats();
      // 刚开演时不要因为“暂时没手”立刻收幕
      this.lastHandsTime = this.clock;
      if (!silent) this.audio?.gong(0.5);
    }
    if (next === STATE.ATTRACT) {
      this.ui?.setCue(null);
      this.ui?.setLesson({ visible: false });
      this.audio?.stopVoice?.();
      this.audio?.startBgm?.('attract');
    }
    if (silent) return;
    if (next === STATE.FREEZE) this.audio?.gong(0.85);
  }

  /** 只加载这一出需要的皮影/景片（首屏不必等 15 个资产全部下载完） */
  async ensureAssets(scene) {
    if (!this.loadAsset) return;
    const names = new Set();
    for (const p of scene.props || []) if (p.asset) names.add(p.asset);
    for (const c of scene.cast || []) if (c.asset) names.add(c.asset);
    const missing = [...names].filter((n) => !this.assets[n]);
    for (const name of missing) {
      const item = (this.catalog || []).find((x) => x.name === name);
      if (!item) continue;
      try {
        this.assets[name] = await this.loadAsset(item);
      } catch (err) {
        console.warn('[show] 资产加载失败', name, err);
      }
    }
    // 出目美术包取不到时不能拖垮整出戏：拿不到就用基础皮影照常演
    await Promise.all((scene.cast || []).map(c =>
      Promise.resolve(this.assets[c.asset]?.loadSceneArtwork?.(scene.id)).catch((error) => {
        console.warn('[show] 出目美术包取不到，本出目先用基础皮影', c.asset, scene.id, error);
        return null;
      })));
  }

  async loadScene(index, { silent = false } = {}) {
    const scene = SCENES[index % SCENES.length];
    await this.ensureAssets(scene);
    this.sceneIndex = index % SCENES.length;
    this.scene = scene;
    this.stage.clear();
    this.lead = null;
    this.support = null;

    for (const p of scene.props) {
      const a = this.assets[p.asset];
      if (!a) continue;
      this.stage.addScenery(a, {
        x: p.x ?? 0,
        y: p.y ?? this.stage.floorY,
        height: p.height ?? this.stage.viewHeight * 0.3,
        opacity: p.opacity ?? 0.5,
        z: -120,
      });
    }
    for (const c of scene.cast) {
      const a = this.assets[c.asset];
      if (!a) continue;
      const puppet = this.stage.addPuppet(a, {
        sceneArtwork: scene.id,
        x: c.x ?? 0,
        height: c.height ?? this.stage.viewHeight * 0.6,
        facing: c.facing ?? 1,
        z: c.lead ? 20 : 0,
      });
      // 主角近黑（灯箱剪影），配角稍浅，拉开前后层次
      puppet.setTint(c.lead ? 0x1a1108 : 0x3a2718);
      // 走位边界：整只皮影都要留在画卷里（按当前视野与皮影实际宽度算）
      puppet.walkLimit = this.stage.walkLimitFor
        ? this.stage.walkLimitFor(puppet.rig.bounds, puppet.rootPose.scale)
        : null;
      if (this.skin !== 'silhouette') puppet.setSkin(this.skin);
      if (c.lead || !this.lead) this.lead = puppet;
      else this.support = puppet;
    }
    if (this.lead) this.lead.x = this.lead.baseX;
    this.ui?.setScene(scene, this.sceneIndex, SCENES.length);
    this.ui?.setCaption(scene.caption);
    // 换了出目就从头讲故事
    this.beatIndex = -1;
    this.beatHold = 0;
    this.beatTimer = 0;
    // 不能把上一出“举高换幕 / 双拳定格”的累积进度带进新一出。
    this.raiseTimer = 0;
    // 滞回锁也要清：否则手一直举着，新一出会立刻再攒满 2.5 秒，一出接一出地跳。
    // 观众要换下一出，得先把手放下再举一次——和"抬手亮相"的用法一致。
    this.raiseLatch = false;
    this.raiseArmed = false;
    this.fistTimer = 0;
    this.cueLatch = false;
    this.cueHideUntil = 0;
    this.ui?.setGestureHint?.(null, 0);
    this.ui?.setCue(null);
    // 每幕一首 BGM（程序合成，见 audio.js 的 BGM 表）
    this.audio?.stopVoice?.();
    this.audio?.startBgm?.(scene.id);
    if (this.state === STATE.PLAY) this.startBeats();
    if (!silent) this.audio?.gong(0.7);
  }

  nextScene() {
    // 同一时刻只允许一次换出；避免快速连点导致后返回的资源覆盖新场次。
    if (this.sceneChanging || this.state === STATE.AUTOPLAY) return Promise.resolve(false);
    if (this.sceneIndex >= SCENES.length - 1) {
      this.startAutoplay();
      return Promise.resolve(true);
    }
    this.sceneChanging = true;
    return Promise.resolve()
      .then(() => this.loadScene(this.sceneIndex + 1, { silent: false }))
      .then(() => true)
      .finally(() => { this.sceneChanging = false; });
  }

  /** 现场兜底：识别不稳定时，观众可以按 J / 点“继续剧情”逐句前进。 */
  advanceStory() {
    if (this.sceneChanging) return 'loading';
    if (this.state === STATE.AUTOPLAY || this.state === STATE.ARMING || this.state === STATE.FREEZE) {
      return 'unavailable';
    }
    if (this.state === STATE.TUTORIAL) {
      this.skipLesson();
      return 'started';
    }
    if (this.state !== STATE.PLAY) {
      this.setState(STATE.PLAY);
      return 'started';
    }
    const beats = this.scene?.beats || [];
    if (this.beatIndex < 0) {
      this.startBeats();
      return 'beat';
    }
    if (this.beatIndex < beats.length - 1) {
      // 手动推进不改变识别逻辑；保持一次动作只进一句的闩锁。
      this.cueLatch = true;
      this.cueHideUntil = 0;
      this.nextBeat();
      return 'beat';
    }
    this.nextScene().catch((error) => {
      console.error('[show] 手动推进切幕失败', error);
      this.ui?.toast?.('切幕未成功，可点下一出重试', 2400);
    });
    return 'scene';
  }

  // ---------------------------------------------------------- 自动演绎（谢幕）

  startAutoplay() {
    this.autoTime = 0;
    this.autoSeg = -1;
    this.setState(STATE.AUTOPLAY);
    this.ui?.setCue(null);
    this.audio?.stopVoice?.();
    this.audio?.startBgm?.('curtain');
  }

  /** 时间轴：返回当前段落的意图 */
  get autoPlan() {
    const t = this.autoTime;
    const L = CURTAIN_LINES;
    if (t < 4) return { seg: 0, text: L[0], bow: 0.25, hands: 'stand', lx: -140, sx: 140 };
    if (t < 8) return { seg: 1, text: L[1], bow: 1, hands: 'chest', lx: -140, sx: 140 };
    if (t < 12) return { seg: 2, text: L[2], bow: 0, flourish: 1, hands: 'up', lx: -140, sx: 140 };
    if (t < 16.5) return { seg: 3, text: L[3], bow: 0, hands: 'walk', lx: 150, sx: -150 };
    if (t < 20.5) return { seg: 4, text: L[4], bow: 1, hands: 'chest', lx: 150, sx: -150 };
    return { seg: 5, text: L[5], bow: 0.45, hands: 'stand', lx: 0, sx: 0 };
  }

  updateAutoplay(dt) {
    this.autoTime += dt;
    const plan = this.autoPlan;
    if (plan.seg !== this.autoSeg) {
      this.autoSeg = plan.seg;
      this.ui?.setCaption(plan.text);
      this.audio?.sayLine?.('curtain', plan.seg);
      if (plan.seg === 2) this.audio?.gong?.(0.6);
    }
    // 24 秒演完 → 回待客，从第一出重新开始
    if (this.autoTime > 24) {
      this.autoTime = 0;
      this.loadScene(0, { silent: true }).then(() => this.setState(STATE.ATTRACT));
    }
  }

  /** 自动演绎时，直接用程序给皮影派活（不走手势） */
  driveAutoPose(puppet, targetX, plan) {
    if (!puppet) return 0;
    const fy = this.stage.floorY;
    const dx = targetX - puppet.x;
    const move = clamp(dx / 90, -1, 1);
    const armsUp = plan.hands === 'up';
    const armsChest = plan.hands === 'chest';
    const armsStand = plan.hands === 'stand';
    const map = this.armSideFor(puppet, 'left');
    const other = map === 'left' ? 'right' : 'left';
    if (armsUp) {
      puppet.setHeld(map, false);
      puppet.setHeld(other, false);
      puppet.setHandTarget(map, { x: puppet.x - 285, y: fy + 505 }, { weight: 1 });
      puppet.setHandTarget(other, { x: puppet.x + 285, y: fy + 505 }, { weight: 1 });
    } else if (armsChest || armsStand) {
      puppet.setHeld(map, false);
      puppet.setHeld(other, false);
      const w = armsChest ? 55 : 150;
      const h = armsChest ? 380 : 300;
      puppet.setHandTarget(map, { x: puppet.x - w, y: fy + h }, { weight: 1 });
      puppet.setHandTarget(other, { x: puppet.x + w, y: fy + h }, { weight: 1 });
    } else {
      puppet.clearHandTarget(map);
      puppet.clearHandTarget(other);
    }
    return move;
  }

  /** 屏幕左右 → 该皮影自己的左/右臂（不同角色包的朝向不一样） */
  armSideFor(puppet, screenSide) {
    const arms = puppet?.rig?.arms;
    if (!arms || !arms.left || !arms.right) return screenSide;
    const lw = arms.left.wrist?.x ?? -100;
    const rw = arms.right.wrist?.x ?? 100;
    // 朝向翻转（scale.x = -1）时，屏幕左右也会跟着翻
    const leftArmOnScreenLeft = (lw <= rw) !== (puppet.facing < 0);
    return screenSide === 'left' ? (leftArmOnScreenLeft ? 'left' : 'right') : leftArmOnScreenLeft ? 'right' : 'left';
  }

  /** 三档皮：silhouette 纯剪影 → carved 剪影+镂空 → painted 套色 */
  applySkin(mode) {
    this.skin = mode;
    for (const p of this.stage.puppets) p.setSkin(mode);
    return mode;
  }

  cycleSkin() {
    const order = ['silhouette', 'carved', 'painted'];
    const next = order[(order.indexOf(this.skin) + 1) % order.length];
    return this.applySkin(next);
  }

  /** 兼容旧接口：true → 套色，false → 剪影 */
  togglePaint(force) {
    return this.applySkin(force === undefined || force ? 'painted' : 'silhouette') === 'painted';
  }

  /** 手势 → 舞台坐标（镜像，符合照镜子的直觉） */
  handToStage(hand) {
    const st = this.stage;
    const nx = 1 - hand.palm.x;
    const ny = hand.palm.y;
    return {
      x: clamp((nx - 0.5) * st.viewWidth * 1.9, -st.viewWidth * 0.55, st.viewWidth * 0.55),
      y: clamp((0.54 - ny) * st.viewHeight * 1.75, -st.viewHeight * 0.62, st.viewHeight * 0.64),
    };
  }

  isFist(hand) {
    if (!hand) return false;
    if (hand.gesture === 'Closed_Fist' && hand.gestureScore > 0.45) return true;
    return hand.extended <= 1 && hand.openness < 1.28;
  }

  isOpen(hand) {
    if (!hand) return false;
    if (hand.gesture === 'Open_Palm' && hand.gestureScore > 0.45) return true;
    return hand.extended >= 3 && hand.openness > 1.42;
  }

  /**
   * 带滞回的手型判断：open → fist 需要更确定的拳，fist → open 需要更确定的掌。
   * 防止手在阈值附近抖动时皮影在“跟手/执签”之间疯狂切换。
   */
  handMode(hand) {
    if (!hand) return 'none';
    const key = hand.label || '?';
    const prev = this.handModes.get(key) || 'none';
    let next = 'rest';
    if (hand.gesture === 'Closed_Fist' && hand.gestureScore > 0.4) next = 'fist';
    else if (hand.gesture === 'Open_Palm' && hand.gestureScore > 0.4) next = 'open';
    else if (hand.extended <= 1 && hand.openness < 1.22) next = 'fist';
    else if (hand.extended >= 3 && hand.openness > 1.52) next = 'open';
    // 滞回：只有“非常确定”的切换才生效
    if (prev === 'fist' && next === 'open') {
      if (hand.openness < 1.45) next = 'fist';
    } else if (prev === 'open' && next === 'fist') {
      if (hand.openness > 1.25) next = 'open';
    }
    this.handModes.set(key, next);
    return next;
  }

  /** 单个观众的一双手 → 舞台目标 */
  playerFromHands(playerHands) {
    const p = { left: null, right: null };
    for (const side of ['left', 'right']) {
      const h = playerHands[side];
      // 手被 MediaPipe 短暂丢掉（手移到画面边缘很常见）时不要立刻撒手：
      // 0.9s 内继续用最后一次掌点带着走，只是这期间不再改手型状态。
      if (!h || h.age > 1.2) continue;
      const stale = h.age > 0.35;
      if (this.fingerMode) {
        // ---- 方案一：捏合即执签。拇指-食指捏住 = 签被夹住 → 手臂跟"握点"走；
        //      松开 = 放签 → 手臂自然垂落。
        //      转腕用"相对角度"：握住那一刻的角度当零点，之后只算转动量，
        //      这样手举高、掌面转向都不会让皮影手腕乱转。
        const gripped = h.pinch != null && h.pinch < this.gripThreshold;
        // 握拳 = 定住（和手掌模式一致）。但捏住时拇指食指本来就贴在一起，
        // 几何上很像拳，所以"拳"只认 MediaPipe 的手势分类，免得执签的瞬间被当成定住。
        // 必须是"真握拳"：①分类 Closed_Fist 且分够高；②拇指食指明显分开（pinch 大）。
        // 少了②，捏着签的时候手指收得也像拳，就会出现"手一动就合影"。
        const fist =
          h.gesture === 'Closed_Fist' &&
          (h.gestureScore || 0) > 0.6 &&
          (h.pinch == null || h.pinch > 0.8);
        const pt = h.pinchPoint || h.palm;
        const mode = this.handMode(h);
        if (gripped) {
          if (this.rollZero[side] == null) this.rollZero[side] = h.roll || 0;
        } else {
          this.rollZero[side] = null;
        }
        const relRoll =
          gripped && this.rollZero[side] != null
            ? clamp(wrapPi((h.roll || 0) - this.rollZero[side]), -1.2, 1.2)
            : 0;
        p[side] = {
          stage: this.handToStage({ palm: pt }),
          // fist 取手势分类：手指模式里握拳既是"定住这只手"，也是"双拳定格留影"
          fist,
          open: gripped, // 手指模式里 open = 捏住（驱动手臂用）
          released: !gripped,
          roll: relRoll,
          pinch: h.pinch,
          vx: h.vx,
          vy: h.vy,
          hand: h,
        };
        continue;
      }
      const mode = this.handMode(h);
      p[side] = {
        stage: this.handToStage(h),
        fist: !stale && mode === 'fist',
        open: !stale && mode === 'open',
        stale,
        vx: h.vx,
        vy: h.vy,
        hand: h,
      };
    }
    return p;
  }

  /**
   * 亮相的进入线 / 退出线，用归一化手掌 y（0 = 画面顶、1 = 画面底）。
   * 举过头顶大约在 0.15~0.25；肩膀约 0.40；手放桌面上是 0.7 以下。
   * 一人两角时双手常在手边，"举高"要和日常动作拉开距离，所以收得高一点。
   * 两条线分开（滞回），帧间抖动不会让姿态闪烁；?raiseIn= / ?raiseOut= 可现场调。
   */
  raiseLines() {
    const split = !!this.splitHands;
    return {
      enter: this.raiseEnterY ?? (split ? 0.33 : 0.39),
      exit: this.raiseExitY ?? (split ? 0.41 : 0.46),
    };
  }

  /**
   * 作揖的判定界：横向"一拃宽"、纵向"齐平"。教学关和正式演出一律用这一份，
   * 免得出现"教学说做对了、演出里却不算"的错位（以前教学 0.36/0.16、
   * 一人两角实际只认 0.22/0.11，照着教学做永远推不动剧情）。
   */
  bowLimits() {
    if (this.fingerMode) return { near: 0.40, level: 0.16 };
    return this.splitHands ? { near: 0.22, level: 0.11 } : { near: 0.36, level: 0.14 };
  }

  gatherInput(dt, now) {
    // 手按 player 分组：0 = 观众 A（左），1 = 观众 B（右）
    const players = [{ left: null, right: null }, { left: null, right: null }];

    if (this.manual) {
      // 键鼠兜底：manual 里已经是“舞台目标”，不再过 handToStage
      // moved=false 时视为没人操作，避免一进页面就自动开演
      for (const side of ['left', 'right']) {
        if (!this.manual.moved) break;
        const m = this.manual[side];
        if (!m) continue;
        players[0][side] = { stage: { x: m.x, y: m.y }, fist: !!m.fist, open: !m.fist, vx: m.vx || 0 };
      }
    } else if (this.gestureHands) {
      const byPlayer = [{}, {}];
      for (const h of this.gestureHands) {
        const p = h.player ?? 0;
        if (!byPlayer[p]) continue;
        byPlayer[p][h.side ?? (String(h.label).endsWith('Left') ? 'left' : 'right')] = h;
      }
      players[0] = this.playerFromHands(byPlayer[0]);
      players[1] = this.playerFromHands(byPlayer[1]);
    }

    const count = [players[0].left, players[0].right, players[1].left, players[1].right].filter(Boolean).length;

    // ---- 双手几何：作揖（两手靠近）、举高、甩、同向平移
    const L = players[0].left;
    const R = players[0].right;
    let pairDist = null;
    let pairDx = null;
    let pairDy = null;
    let sway = 0;
    let sameDir = 0;
    if (L && R && L.hand && R.hand) {
      const lh = L.hand.palm || L.hand;
      const rh = R.hand.palm || R.hand;
      // 横向、纵向分量分开留着：作揖现在按「横向够近 + 纵向基本齐平」判，
      // 只用一个直线距离会把"并排但没贴住"和"一上一下"混成同一个数。
      pairDx = Math.abs(lh.x - rh.x);
      pairDy = Math.abs(lh.y - rh.y);
      pairDist = Math.hypot(pairDx, pairDy);
      // 两手横向速度同向且够快 → 一起挥（甩袖）
      // 注意单位：vx 是「每秒多少个画面宽度」，快甩约 1~2，慢移约 0.2~0.4。
      // 旧版按「像素/秒」写成 260 / 1400，真实挥手永远达不到，只有识别抖动才会偶尔触发。
      const vl = L.hand.vx || 0;
      const vr = R.hand.vx || 0;
      const sum = Math.abs(vl) + Math.abs(vr);
      if (vl * vr > 0 && sum > 0.8) {
        sameDir = Math.sign(vl) * Math.min(1, sum / 2.2);
      }
    }
    const hv = (p) => (p ? (p.hand ? p.hand.vx || 0 : p.vx || 0) : 0);
    sway = Math.max(Math.abs(hv(L)), Math.abs(hv(R)));
    // 「双手举高 · 亮相」：不再拿 stage.y 卡一条死线（旧的 470 等于手掌 y < 0.27，
    // 全在画面最上沿，真人举不稳；又没滞回，抖一帧就掉判，raiseTimer 还按 2 倍速回退，
    // 结果就是"明明举了没反应"）。改用归一化手掌 y + 滞回锁，见 raiseLines()。
    const lines = this.raiseLines();
    const palmOf = (p) => (p && p.hand && p.hand.palm ? p.hand.palm : null);
    const lp = palmOf(L);
    const rp = palmOf(R);
    const inFrame = (pt) => !!pt && pt.x > 0.01 && pt.x < 0.99;
    const canRaise = !!(lp && rp && inFrame(lp) && inFrame(rp));
    const aboveEnter = canRaise && lp.y < lines.enter && rp.y < lines.enter;
    const handsDown = canRaise && (lp.y > lines.exit || rp.y > lines.exit);
    // 只有"抬手——落下"或"手离开画面够久——再回来举手"才算重新武装。
    // 换出目、切场次那零点几秒里两只手读不到，不能当成"放下了"，否则会一出接一出地跳。
    const handsGone = !canRaise && this.clock - this.lastHandsTime > 0.8;
    if (handsDown || handsGone) {
      this.raiseLatch = false;
      this.raiseArmed = true;
    } else if (!canRaise) {
      this.raiseLatch = false;
    } else if (this.raiseArmed && !this.raiseLatch && aboveEnter) {
      this.raiseLatch = true;
    }
    const bothRaised = this.raiseLatch;

    const result = {
      players,
      a: players[0],
      b: players[1],
      count,
      activePlayers: players.filter((p) => p.left || p.right).length,
      anyOpen: !!(players[0].left?.open || players[0].right?.open || players[1].left?.open || players[1].right?.open),
      anyFist: !!(players[0].left?.fist || players[0].right?.fist),
      bothFist: !!(players[0].left?.fist && players[0].right?.fist),
      bothRaised,
      handY: { left: lp ? lp.y : null, right: rp ? rp.y : null },
      pairDist,
      pairDx,
      pairDy,
      sway,
      sameDir,
    };
    return result;
  }

  /** 姿态：把双手几何翻译成“皮影在演什么” */
  detectPosture(input) {
    const L = input.a.left;
    const R = input.a.right;
    if (input.bothRaised) return 'flourish'; // 亮相 / 腾云
    // 作揖：两只手并到「一拃宽」以内、而且高矮差不多齐平（并排、平行）就算。
    // 以前只卡两掌中心的直线距离（0.14/0.18 × 画面宽），真人手常常差两三厘米
    // 没真正贴住、又会被 MediaPipe 抖，要么够不着要么一碰就跳 → 现在拆成
    // 「横向够近」+「纵向基本齐平」两个条件，横向放宽到一拃宽 ≈ 画面宽的 1/3。
    // 一人两角时两只手各管一只皮影，双手本来就在中线附近、高度也常齐平——
    // 阈值不收紧的话，"正常演两个角色"会被误判成作揖，把两条胳膊拽到胸前定住，
    // 手怎么动都不跟（这就是"手臂卡着"的来源之一）。界由 bowLimits() 统一给出，
    // 教学关拿的是同一份，不会再出现"教学过了、演出不认"。
    const { near: nearLimit, level: levelLimit } = this.bowLimits();
    const near =
      input.pairDx != null &&
      input.pairDx < nearLimit &&
      input.pairDy != null &&
      input.pairDy < levelLimit;
    if (near && L && R) {
      if (this.fingerMode || (L.open && R.open)) return 'bow';
    }
    if (Math.abs(input.sameDir) > 0.35) return 'swing'; // 甩袖
    return null;
  }

  update(dt, now = performance.now()) {
    this.clock += dt;
    this.stateTime += dt;
    // 每帧先把行走速度复位：只有"手掌带路"时才会临时调快到 320（见 followMove）
    if (this.lead) this.lead.walkSpeed = 150;
    if (this.support) this.support.walkSpeed = 150;
    this.gestureHands = this.readHands ? this.readHands(now) : null;
    const input = this.gatherInput(dt, now);
    if (input.count > 0) this.lastHandsTime = this.clock;
    const sinceHands = this.clock - this.lastHandsTime;
    const rawPosture = this.detectPosture(input);
    // 甩袖是个"瞬时"动作：检测到就把它保持 0.5 秒，
    // 否则挥手那一两帧过去就没了，剧情节拍（需要保持 0.45 秒）永远凑不满。
    if (rawPosture === 'swing') this.swingLatch = 0.5;
    else if (this.swingLatch > 0) this.swingLatch = Math.max(0, this.swingLatch - dt);
    this.posture = rawPosture || (this.swingLatch > 0 ? 'swing' : null);
    // 认出动作就“响一下”，手上和耳朵上都有反馈
    if (this.posture && this.posture !== this.lastPosture && this.state !== STATE.ATTRACT) {
      this.audio?.cueSfx?.(this.posture);
    }
    this.lastPosture = this.posture;

    this.ui?.setHands(input, this.gestureHands);
    this.ui?.setHandHud(input, this.fingerMode);
    this.ui?.setPosture(this.posture);

    switch (this.state) {
      case STATE.ATTRACT:
        this.updateAttract(dt, input);
        break;
      case STATE.TUTORIAL:
        this.updateTutorial(dt, input);
        break;
      case STATE.ARMING:
        this.updateArming(dt, input, sinceHands);
        break;
      case STATE.PLAY:
        this.updatePlay(dt, input, sinceHands);
        break;
      case STATE.FREEZE:
        this.updateFreeze(dt);
        break;
      case STATE.AUTOPLAY:
        this.updateAutoplay(dt);
        break;
      case STATE.ENDING:
        this.updateEnding(dt, input, sinceHands);
        break;
      default:
        break;
    }

    this.updatePuppets(dt, input);
    this.stage.render();
  }

  updateAttract(dt, input) {
    if (input.anyOpen || input.count >= 2) {
      this.armingProgress += dt / 0.9;
      this.ui?.setProgress(this.armingProgress);
      if (this.armingProgress >= 1) {
        this.armingProgress = 0;
        this.ui?.setProgress(0);
        this.setState(STATE.ARMING);
        this.ui?.countdown(3, () => {
          this.setState(STATE.PLAY);
          this.ui?.toast('执签 · 开演');
        });
      }
    } else {
      this.armingProgress = Math.max(0, this.armingProgress - dt * 0.8);
      this.ui?.setProgress(this.armingProgress * 0.6);
    }
  }

  updateArming(dt, input, sinceHands) {
    if (input.count === 0 && sinceHands > 3) {
      this.setState(STATE.ATTRACT);
      this.ui?.cancelCountdown();
    }
  }

  // ---------------------------------------------------------------- 教学关

  startTutorial() {
    this.lessonIndex = 0;
    this.lessonHold = 0;
    this.lessonTravel = 0;
    this.lessonLastX = null;
    this.lessonRoll = 0;
    this.lessonLastRoll = null;
    this.setState(STATE.TUTORIAL);
    this.showLesson();
  }

  /** 当前模式对应的教学步骤表 */
  get lessonSteps() {
    return this.fingerMode ? LESSON_FINGER : LESSON;
  }

  /** 教学完成的记忆键：手指模式单独记，别互相顶掉 */
  get lessonKey() {
    return this.fingerMode ? 'shadowplay:lesson:finger' : 'shadowplay:lesson';
  }

  get lesson() {
    const list = this.lessonSteps;
    return list[Math.min(this.lessonIndex, list.length - 1)];
  }

  showLesson() {
    const step = this.lesson;
    this.ui?.setLesson({
      visible: true,
      index: this.lessonIndex,
      total: this.lessonSteps.length,
      title: step.title,
      tip: step.tip,
      figure: step.figure,
      progress: 0,
    });
  }

  skipLesson({ completed = false } = {}) {
    this.ui?.setLesson({ visible: false });
    this.lessonDone = true;
    try {
      sessionStorage.setItem(this.lessonKey, 'done');
    } catch (e) {
      /* 无痕模式忽略 */
    }
    this.beatIndex = -1;
    this.setState(STATE.PLAY);
    this.ui?.toast(completed ? '教学完成 · 开演' : '跳过教学 · 直接开演');
    if (completed) this.ui?.flashGuide(5600);
  }

  updateTutorial(dt, input) {
    const step = this.lesson;

    // 第二步要的是“真的移动了”：累计掌心横向位移（太小的是抖动，不算）
    if (step.travel) {
      const h = input.a.left || input.a.right;
      const x = h && h.hand && h.hand.palm ? h.hand.palm.x : null;
      if (x != null) {
        if (this.lessonLastX != null) {
          const dx = Math.abs(x - this.lessonLastX);
          if (dx > 0.005 && dx < 0.5) this.lessonTravel += dx;
        }
        this.lessonLastX = x;
      }
    }

    // 搓动那一步：累计拇指-食指连线转过的角度
    if (step.roll) {
      const h = input.a.left || input.a.right;
      const r = h && h.hand && typeof h.hand.roll === 'number' ? h.hand.roll : null;
      if (r != null) {
        if (this.lessonLastRoll != null) {
          let d = Math.abs(r - this.lessonLastRoll);
          if (d > Math.PI) d = Math.PI * 2 - d;
          if (d > 0.03 && d < 1.6) this.lessonRoll += d;
        }
        this.lessonLastRoll = r;
      }
    }

    const moved = !step.travel || this.lessonTravel >= step.travel;
    const rolled = !step.roll || this.lessonRoll >= step.roll;
    const ok = step.test(input, this) && moved && rolled;
    this.lessonHold = ok ? this.lessonHold + dt : Math.max(0, this.lessonHold - dt * 2);
    const p = Math.min(1, this.lessonHold / step.hold);
    // 没做到位的时候给一句"差在哪儿"的提示，别让观众对着同一句话反复猜
    const tip = (!ok && typeof step.hint === 'function' && step.hint(input, this)) || step.tip;

    this.ui?.setLesson({
      visible: true,
      index: this.lessonIndex,
      total: this.lessonSteps.length,
      title: step.title,
      tip,
      figure: step.figure,
      progress: p,
    });

    if (p >= 1) {
      this.audio?.clack ? this.audio.clack(0.7) : this.audio?.gong?.(0.3);
      this.ui?.seal('好');
      this.lessonIndex += 1;
      this.lessonHold = 0;
      this.lessonTravel = 0;
      this.lessonLastX = null;
      this.lessonRoll = 0;
      this.lessonLastRoll = null;
      if (this.lessonIndex >= this.lessonSteps.length) {
        this.skipLesson({ completed: true });
      } else {
        this.showLesson();
      }
    }
  }

  // ---------------------------------------------------------------- 剧情节拍

  startBeats() {
    this.beatIndex = -1;
    this.beatTimer = 0;
    this.beatHold = 0;
    this.nextBeat();
  }

  nextBeat() {
    const beats = this.scene?.beats;
    this.beatHold = 0;
    this.beatTimer = 0;
    this.beatIndex += 1;
    if (!beats || this.beatIndex >= beats.length) {
      this.ui?.setCue(null);
      return;
    }
    const beat = beats[this.beatIndex];
    if (beat.text) {
      this.ui?.setCaption(beat.text);
      // 有 AI 配音就念，没有文件就静音跳过（不影响演出）
      this.audio?.sayLine?.(this.scene?.id, this.beatIndex);
    }
    this.ui?.setCue(beat.cue ? this.cueText(beat.cue) : null);
  }

  cueText(cue) {
    // 手指模式的提示要换说法，否则观众不知道"两手一合"在捏合模式下怎么做
    if (this.fingerMode) {
      return (
        {
          bow: '两手并拢、齐平 · 作揖',
          raise: '捏住举高 · 亮相',
          swing: '两手同向快甩 · 甩袖',
          fist: '双手握拳 · 定格',
        }[cue] || ''
      );
    }
    return {
      bow: '两手一合 · 作揖',
      raise: '双手举高 · 亮相',
      swing: '两手同向快甩 · 甩袖',
      fist: '双手握拳 · 定格',
    }[cue] || '';
  }

  updateBeats(dt, input) {
    const beats = this.scene?.beats;
    if (!beats || this.beatIndex < 0 || this.beatIndex >= beats.length) return;
    const beat = beats[this.beatIndex];
    this.beatTimer += dt;
    if (!beat.cue) {
      if (this.beatTimer >= (beat.wait || 2.6)) this.nextBeat();
      return;
    }
    // 等着观众做出对应动作
    const hit =
      (beat.cue === 'bow' && this.posture === 'bow') ||
      (beat.cue === 'raise' && this.posture === 'flourish') ||
      (beat.cue === 'swing' && this.posture === 'swing') ||
      (beat.cue === 'fist' && input.bothFist);
    // 一次动作只推进一步：动作不松开就不再计数
    if (!hit) this.cueLatch = false;
    // 这一拍已经推进过，还保持着手势 → 提示条收起来，
    // 否则观众一直保持作揖，框子就一直挂在那儿，看起来像"没消失"。
    if (hit && this.cueLatch) {
      this.ui?.setCue(null);
      return;
    }
    // 刚过一拍：先让提示条消失 0.35 秒再显示下一句。
    // 否则连着两句同文案（比如两次"作揖"）时，框子看起来像"没消失"。
    if (this.clock < this.cueHideUntil) {
      this.ui?.setCue(null);
    } else {
      // 立刻反馈：认出来了就把提示变成「✓ 已认出」
      this.ui?.setCue(this.cueText(beat.cue), hit);
    }
    this.beatHold = hit ? this.beatHold + dt : Math.max(0, this.beatHold - dt * 3);
    if (this.beatHold > 0.45) {
      this.cueLatch = true;
      this.cueHideUntil = this.clock + 0.35;
      this.nextBeat();
    }
  }

  updatePlay(dt, input, sinceHands) {
    // 剧情：先走节拍（作揖/举高/甩袖会推进剧情）
    this.updateBeats(dt, input);

    // 亮相：双手举高先演“亮相”，持续 2.5 秒才换出目
    if (input.bothRaised) {
      this.raiseTimer += dt;
      this.ui?.setGestureHint('raise', Math.min(1, this.raiseTimer / 2.5));
      if (this.raiseTimer > 2.5) {
        this.raiseTimer = 0;
        this.ui?.setGestureHint(null, 0);
        this.nextScene();
      }
    } else {
      this.raiseTimer = Math.max(0, this.raiseTimer - dt * 2);
      this.ui?.setGestureHint(null, 0);
    }

    // 定格：双手握拳
    if (input.bothFist) {
      this.fistTimer += dt;
      this.ui?.setGestureHint('freeze', Math.min(1, this.fistTimer / 1.1));
      if (this.fistTimer > 1.1) {
        this.fistTimer = 0;
        this.ui?.setGestureHint(null, 0);
        this.enterFreeze();
      }
    } else {
      this.fistTimer = Math.max(0, this.fistTimer - dt * 3);
    }

    if (sinceHands > 6) this.setState(STATE.ENDING);
  }

  enterFreeze() {
    this.setState(STATE.FREEZE);
    this.ui?.seal('留影');
    const url = this.capturePhoto();
    if (url) this.ui?.showPhoto(url);
  }

  updateFreeze(dt) {
    if (this.stateTime > 4.2) {
      this.ui?.hidePhoto();
      this.setState(STATE.PLAY);
    }
  }

  updateEnding(dt, input, sinceHands) {
    if (input.count > 0 && sinceHands < 0.4) {
      this.setState(STATE.PLAY);
      return;
    }
    if (this.stateTime > 2.6) this.setState(STATE.ATTRACT);
  }

  /**
   * 副手：观众只用一只手时，皮影不能一条胳膊忙死、另一条死垂着——真人执签两只手都在动。
   * 做法很克制：
   *   · 主手抬高，副手那条胳膊就跟着抬一点（目标高度取主手高度再压低一截，权重 0.3）
   *   · 横向只在身子边上小幅偏一点，绝不横穿身体（那是"胳膊拧到身前"的来源）
   *   · 每隔 7~11 秒自己活动一下：一个 1.4 秒的小抬臂再落回，权重临时加到 0.55
   * 全是往 setHandTarget 喂一个软目标，所以仍然走 IK + 阻尼，动作是连续自然的。
   */
  driveSecondaryArm(puppet, presentSide, handState, missingSide, dt = 1 / 60) {
    if (!puppet || !handState) {
      if (puppet) puppet._freeArm = null;
      return;
    }
    const armSide = this.armSideFor(puppet, missingSide);
    const pt = handState.hand ? handState.hand.pinchPoint || handState.hand.palm : null;
    const base = handState.stage || (pt ? this.handToStage({ palm: pt }) : null);
    if (!base) return;
    // 偶尔自己活动：7~11 秒一次，1.4 秒的小动作（sin 包络 0→1→0）
    // 状态按皮影分开存：一人两角时两只皮影各有一条"闲着的胳膊"，不能共用一个计时器
    if (!puppet._freeArm || puppet._freeArm.side !== armSide) {
      puppet._freeArm = { side: armSide, idle: 0, next: 7 + Math.random() * 4, burst: 0 };
    }
    const f = puppet._freeArm;
    f.idle += dt;
    if (f.idle > f.next) {
      const p = (f.idle - f.next) / 1.4;
      if (p >= 1) {
        f.idle = 0;
        f.next = 7 + Math.random() * 4;
        f.burst = 0;
      } else {
        f.burst = Math.sin(Math.PI * p);
      }
    } else {
      f.burst = 0;
    }
    const burst = f.burst || 0;
    // 高度：从"自然下垂"（stage y≈-205）起算，只按主手高度抬一小截（最多 95）。
    // 这台皮影是侧面剪影，两条胳膊在画面上几乎叠在一处，抬到肩线以上就会从脸前
    // 横过去，所以副手永远压在肩下；IK 在 y≈-40 附近还会翻解，-60 是安全上界。
    const lift = clamp((base.y + 20) * 0.18, 0, 95);
    const restY = clamp(-205 + lift, -215, -110);
    // 偶尔"自己活动一下"：把目标临时抬到胸前，权重也加大，形成一个看得见的小抬手
    const y = restY + (-85 - restY) * burst;
    const x = puppet.x + (base.x - puppet.x) * -0.12;
    const aim = this.stage.clampToScreen
      ? this.stage.clampToScreen(x, y)
      : { x, y };
    puppet.setHeld(armSide, false);
    puppet.setHandTarget(armSide, aim, { weight: 0.45 + 0.35 * burst });
  }

  /** 一只手指一个皮影：同侧手臂跟手 + 手掌横移带动走位。返回该皮影的迈步意图 */
  drivePuppetWithHand(puppet, hand, screenSide, dt = 1 / 60) {
    const armSide = this.armSideFor(puppet, screenSide);
    const other = armSide === 'left' ? 'right' : 'left';
    // 手的目标点也夹在影幕内：手移到画框外时，皮影的手停在框边，不会伸到画卷外面
    const aim = this.stage.clampToScreen ? this.stage.clampToScreen(hand.stage.x, hand.stage.y) : hand.stage;
    // 这只手管这个皮影的同侧手臂；另一条胳膊交给"副手回显"轻轻跟着动。
    // 一人两角时每只皮影只有一只手在管，另一条胳膊要是死垂着，看着就不像活人。
    if (hand && !hand.fist && !hand.stale) {
      // 注意传的是「屏幕侧」：driveSecondaryArm 内部会再用 armSideFor 换算成手臂
      // 的左右，直接把 armSide 传进去会二次换算，结果反而叠到主手那条胳膊上
      const otherScreen = screenSide === 'left' ? 'right' : 'left';
      this.driveSecondaryArm(puppet, screenSide, hand, otherScreen, dt);
    } else {
      puppet.setHeld(other, false);
      puppet.clearHandTarget(other);
      puppet._freeArm = null;
    }

    if (this.fingerMode) {
      // 握拳 = 定住这只手（和手掌模式一样）；否则捏住跟手、松开垂落
      const wasHeld = !!(puppet.armTargets && puppet.armTargets[armSide] && puppet.armTargets[armSide].held);
      puppet.setHeld(armSide, !!hand.fist);
      if (hand.fist) {
        if (!wasHeld) this.audio?.cueSfx?.('hold');
      } else if (hand.open) {
        puppet.setHandTarget(armSide, aim, { weight: 1 });
      } else {
        puppet.clearHandTarget(armSide);
      }
      // 转腕只在"捏着签、且没在定住、也不在亮相"时生效
      const applying = hand.open && !hand.fist && this.posture !== 'flourish';
      const r = applying ? (hand.roll || 0) * this.rollScale : null;
      if (armSide === 'left') puppet.rollL = r;
      else puppet.rollR = r;
    } else {
      const wasHeld = !!(puppet.armTargets && puppet.armTargets[armSide] && puppet.armTargets[armSide].held);
      puppet.setHeld(armSide, !!hand.fist);
      if (hand.fist) {
        if (!wasHeld) this.audio?.cueSfx?.('hold');
      } else if (hand.open) {
        puppet.setHandTarget(armSide, aim, { weight: 1 });
      } else {
        // 半开不合：软跟，别让手臂僵在上一帧（见 updatePuppets 里同一处说明）
        puppet.setHandTarget(armSide, aim, { weight: 0.55 });
      }
    }

    // 手掌左右移动 → 这个皮影跟着走（握拳定住 / 松手时站住）
    if (hand.fist && !hand.stale) { puppet.followX = null; return 0; } // 握拳＝定住（手已丢失时不算）
    if (this.fingerMode && !hand.open && !hand.stale) { puppet.followX = null; return 0; } // 手指模式：松开签就不走
    return this.followMove(hand, puppet, dt);
  }

  /**
   * 手掌横向位置 → 皮影该站的位置（线性全幅映射）。
   * 旧算法是 stage.x * walkGain，而 stage.x 已经放大 1.9 倍再夹到 ±0.55 幅宽：
   * 手掌离开画面中线一点点，目标就顶满上下限，手再挪目标也不变、皮影只能一路小跑，
   * 观感就是"跟不上、慢半拍，停下时还差半个身位"。这里直接用手掌归一化坐标线性映射，
   * 手扫满画面 ↔ 走满整幅画卷，中间没有失效区。
   */
  followTargetX(hand, puppet) {
    const limit = puppet.walkLimit ?? 430;
    const raw = hand && hand.hand;
    const pt = raw ? raw.pinchPoint || raw.palm : null;
    const px = pt ? pt.x : null;
    if (px == null) {
      // 键鼠兜底 / 合成手没有掌点：退回旧的 stage 投影
      return clamp((hand?.stage?.x ?? 0) * this.walkGain, -limit, limit);
    }
    // 手掌行程映射：0.5 居中，handSpan 越小＝手挪一点点皮影就走很远（越"急"）。
    // 0.36 ⇒ 手掌走到 0.14/0.86 就顶到画卷两端：手不用伸到画框最外侧也能把皮影带到最边上，
    // 中部仍留一点余量，手的小抖动不会被放大成大幅走位。
    return clamp((0.5 - px) / 0.36, -1, 1) * limit;
  }

  /**
   * 跟随手掌的行走意图：按"离目标还有多远"给速度，近处自然减速、几乎到点就停。
   *
   * 手感基调（2026-11-28 用户："动的太快了，跟手慢一点"）：上一版为了"贴手"把
   * 追手提到 900px/s、平滑压到 33ms，结果皮影像被手拽着弹射，反而更像游戏不像皮影。
   * 这一版往回收成"有重量的慢步"：
   *   · 满速 400px/s、偏差 64px 才走满（原来 900 / 44）
   *   · 目标平滑约 50ms（20/s），手抖不会被放大成抽筋
   *   · 死区 6px，停手时只差一点点就站住，不会原地磨
   * 半幅 374px 现在约 0.9s 走完（原来 0.42s）——和真人挪一步皮影的节奏接近。
   */
  followMove(hand, puppet, dt = 1 / 60) {
    const target = this.followTargetX(hand, puppet);
    puppet.followX = puppet.followX == null
      ? target
      : lerp(puppet.followX, target, 1 - Math.exp(-20 * dt));
    const dx = puppet.followX - puppet.x;
    if (Math.abs(dx) < 6) return 0;
    puppet.walkSpeed = 400;
    return clamp(dx / 64, -1, 1);
  }

  /**
   * 比耶（食指 + 中指伸出）＝ 让这只手管的皮影转个身。
   * 朝向平时不会再自动变，所以观众想让它朝另一边时只有这一个手势；
   * 用上升沿 + 900ms 冷却，免得一直比着就来回翻。
   */
  applyTurnGesture(hand, side) {
    const on = !!(hand && hand.hand && hand.hand.gesture === 'Victory' && (hand.hand.gestureScore || 0) > 0.55);
    const was = this.turnLatch[side];
    this.turnLatch[side] = on;
    if (!on || was) return;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (now - (this.turnCool[side] || 0) < 900) return;
    const target = this.puppetForHand(hand);
    if (!target) return;
    this.turnCool[side] = now;
    target.setFacing(-target.facing);
    this.ui?.toast?.(target.facing > 0 ? '转身 · 朝右' : '转身 · 朝左', 1200);
    this.audio?.clack?.(0.35);
  }

  /** 这只手当下该管哪个皮影：左右分开时按手在画面哪半边，否则管主角 */
  puppetForHand(hand) {
    if (!hand) return this.lead;
    if (this.splitHands && this.support) {
      const pups = [this.lead, this.support].filter(Boolean).sort((p, q) => p.x - q.x);
      if (pups.length === 2) return hand.stage.x < 0 ? pups[0] : pups[1];
    }
    return this.lead;
  }

  /**
   * 主控手是谁：一个人只有一只"主控手"带路，另一只手在旁边配合。
   * 规则尽量迟钝——先抬起的那只手当主控手，一直在就不换；它被遮住/放下
   * 超过 0.6 秒才把主控权交给另一只。这样皮影的走位只认一只手的意图，
   * 不会在两手之间来回蹭（以前两手平分权重，手一抖皮影就左右摇摆）。
   */
  primarySide(pair, key, dt = 1 / 60) {
    const has = { left: !!(pair && pair.left), right: !!(pair && pair.right) };
    if (!has.left && !has.right) return null;
    let cur = this.mainSides.get(key) || null;
    if (cur && has[cur]) {
      this.mainSideTimer.set(key, 0);
      return cur;
    }
    if (cur && !has[cur]) {
      const t = (this.mainSideTimer.get(key) || 0) + dt;
      this.mainSideTimer.set(key, t);
      if (t < 0.6) return cur; // 只是被遮了一下，还是它
    }
    // 需要（重新）认主：只按"先抬起来"——同时出现时，抬得更高的那只算主控手
    let next = null;
    if (has.left && !has.right) next = 'left';
    else if (has.right && !has.left) next = 'right';
    else {
      const yOf = (h) => (h && h.hand && h.hand.palm ? h.hand.palm.y : 0.5);
      next = yOf(pair.left) <= yOf(pair.right) ? 'left' : 'right';
    }
    this.mainSides.set(key, next);
    this.mainSideTimer.set(key, 0);
    return next;
  }

  updatePuppets(dt, input) {
    const lead = this.lead;
    if (!lead) return;
    // 窗口比例变化（16:9 / 4:3 / 全屏切换）时重算走位边界，保证皮影始终在画卷内
    if (this._lastViewW !== this.stage.viewWidth) {
      this._lastViewW = this.stage.viewWidth;
      for (const p of [lead, this.support]) {
        if (p && this.stage.walkLimitFor) {
          p.walkLimit = this.stage.walkLimitFor(p.rig.bounds, p.rootPose.scale);
        }
      }
    }
    const playing =
      this.state === STATE.PLAY || this.state === STATE.FREEZE || this.state === STATE.TUTORIAL;
    const idle = this.state === STATE.ATTRACT || this.state === STATE.ENDING;
    const a = input.a;
    const b = input.b;
    // 观众 B 也在画面里 → 双人对戏
    const duo = !!(b && (b.left || b.right));

    // 姿态 → 皮影的“演法”
    let bow = this.posture === 'bow' ? 1 : 0;
    let flourish = this.posture === 'flourish' ? 1 : 0;
    const swing = this.posture === 'swing' ? 1 : 0;

    let move = 0;
    const auto = this.state === STATE.AUTOPLAY;
    if (!auto && !idle) {
      this.applyTurnGesture(a.left, 'left');
      this.applyTurnGesture(a.right, 'right');
    }
    if (auto) {
      // 自动演绎：程序派活，完全不听手势
      const plan = this.autoPlan;
      bow = plan.bow || 0;
      flourish = plan.flourish || 0;
      move = this.driveAutoPose(lead, plan.lx, plan);
      if (this.support) {
        this.driveAutoPose(this.support, plan.sx, plan);
      }
    } else if (this.splitHands && this.support && !duo && !idle) {
      // ---- 左手管左边那个皮影，右手管右边那个皮影
      const hands = [];
      if (a.left) hands.push({ side: 'left', h: a.left });
      if (a.right) hands.push({ side: 'right', h: a.right });
      hands.sort((p, q) => p.h.stage.x - q.h.stage.x);
      // ---- 谁管哪只皮影：按"这只手认领过的皮影"来，不每帧重排
      // 原来每帧把皮影按当前 x 排序、再按手掌落在哪半边分配：手一丢再抬起就可能被派给
      // 另一只皮影；两只在路上互相超过时也会当场换人。表现就是正在带的那只突然站住、
      // 另一只从屏幕另一头横穿到手掌位置，看着像"手一丢皮影自己跑回中间"。
      const puppets = [lead, this.support].filter(Boolean);
      const taken = new Set();
      const claimFor = (h) => {
        const key = h.h.label || h.side;
        const want = this.claimSticky ? this.handClaims.get(key) : null;
        if (want && puppets.includes(want) && !taken.has(want)) return want;
        const tgt = this.followTargetX(h.h, lead);
        let best = null;
        let bestD = Infinity;
        for (const p of puppets) {
          if (taken.has(p)) continue;
          const d = Math.abs(p.x - tgt);
          if (d < bestD) {
            bestD = d;
            best = p;
          }
        }
        return best;
      };
      // 先全部复位，没手的那只就自然垂着
      for (const p of [lead, this.support]) {
        p.clearHandTarget('left');
        p.clearHandTarget('right');
        p.setHeld('left', false);
        p.setHeld('right', false);
        p.rollL = null;
        p.rollR = null;
      }
      this.leadMove = 0;
      this.supportMove = 0;
      // ---- 认领保鲜：手离开画面超过 claimHoldSec，就作废它原来的认领。
      // 否则"手从左半屏走到右半屏""手离开很久再回来"都会让那只皮影从远处横穿过来
      // 找手；作废之后它会按"离哪只皮影最近"重新认领，就近接管。
      const presentKeys = new Set(hands.map((h) => h.h.label || h.side));
      for (const key of [...this.handClaims.keys()]) {
        if (presentKeys.has(key)) continue;
        const seen = this.handClaimSeen.get(key);
        if (seen == null || this.clock - seen > this.claimHoldSec) {
          this.handClaims.delete(key);
          this.handClaimSeen.delete(key);
        }
      }
      const moves = new Map();
      for (const h of hands) {
        const target = claimFor(h);
        if (!target || taken.has(target)) continue;
        taken.add(target);
        const key = h.h.label || h.side;
        this.handClaims.set(key, target);
        this.handClaimSeen.set(key, this.clock);
        moves.set(target, this.drivePuppetWithHand(target, h.h, h.side, dt));
      }
      this.leadMove = moves.get(lead) || 0;
      this.supportMove = moves.get(this.support) || 0;
      move = this.leadMove;
    } else {
      let rollL = null;
      let rollR = null;
      const missingSides = [];
      for (const side of ['left', 'right']) {
        const h = a[side];
        const armSide = this.armSideFor(lead, side);
        if (!h) {
          // 这只手不在画面里：松开执签，让皮影手自然垂落
          // （下面还会让这条胳膊轻轻跟着主手动一点，见 driveSecondaryArm）
          lead.setHeld(armSide, false);
          lead.clearHandTarget(armSide);
          missingSides.push(side);
          continue;
        }
        if (this.fingerMode) {
          // 方案一：捏住 → 跟握点走 + 转腕；握拳 → 定住；松开 → 放签下垂
          const wasHeld = !!(lead.armTargets && lead.armTargets[armSide] && lead.armTargets[armSide].held);
          lead.setHeld(armSide, !!h.fist);
          if (h.fist) {
            if (!wasHeld) this.audio?.cueSfx?.('hold');
          } else if (h.open) {
            lead.setHandTarget(armSide, h.stage, { weight: 1 });
          } else {
            lead.clearHandTarget(armSide);
          }
          const applying = h.open && !h.fist && this.posture !== 'flourish';
          const r = applying ? (h.roll || 0) * this.rollScale : null;
          if (armSide === 'left') rollL = r;
          else rollR = r;
          continue;
        }
        // 握拳 = 执签：定住（puppet 内部会记住当前姿势，既不跟手也不下垂）
        const wasHeld = !!(lead.armTargets && lead.armTargets[armSide] && lead.armTargets[armSide].held);
        lead.setHeld(armSide, !!h.fist);
        if (h.fist) {
          if (!wasHeld) this.audio?.cueSfx?.('hold');
          continue;
        }
        if (h.open) lead.setHandTarget(armSide, h.stage, { weight: 1 });
        // 半开不合（既不是拳也不是掌，识别抖动时最常见）：别把手臂冻在上一帧。
        // 以前这里什么都不做，目标点停在原处，手已经挪开了手臂还僵在那儿——
        // 观感就是"胳膊卡着"。现在用较小权重继续软跟，手臂会慢慢走过去。
        else lead.setHandTarget(armSide, h.stage, { weight: 0.55 });
      }
      lead.rollL = rollL;
      lead.rollR = rollR;

      // ---- 副手：另一只手不在画面里时，让那条胳膊"稍微跟着动一下、偶尔自己活动"
      // 主手握着拳（定格）时不做，否则"定格"就定不住
      const presentHand = missingSides.length === 1 ? a[missingSides[0] === 'left' ? 'right' : 'left'] : null;
      if (!idle && presentHand && !presentHand.fist) {
        const missing = missingSides[0];
        const present = missing === 'left' ? 'right' : 'left';
        this.driveSecondaryArm(lead, present, presentHand, missing, dt);
      } else {
        lead._freeArm = null;
      }

      // ---- 水平移动：皮影跟着“双手的中心”走，手往右挪它就往右走
      if (!idle) {
        const L = a.left;
        const R = a.right;
        const main = this.primarySide({ left: L, right: R }, 'A', dt);
        const mainHand = main === 'left' ? L : R;
        // 只有主控手握拳才定住。以前任一只手（含不在带路的那只）握拳，整只皮影都站住不动
        const anyFist = !!(mainHand && mainHand.fist);
        const pointOf = (h) => {
          const raw = h && h.hand;
          const pt = raw ? raw.pinchPoint || raw.palm : null;
          return pt ? pt.x : null;
        };
        const pxs = [pointOf(L), pointOf(R)].filter((v) => v != null);
        if (pxs.length && !anyFist) {
          // 主控手带路、副手配合：主控手占七成，另一只手只把皮影"带一点点"。
          // 只有一只手时它自然就是主控手，全权带路。
          // 主控手全权带路：副手的横向位置不再分走行程
          // （原来主控 0.7 / 副手 0.3 加权，另一只手只要入画，皮影最多只走到七成）
          const mainPx = main ? pointOf(mainHand) : null;
          const cx = mainPx != null ? mainPx : pxs.reduce((s, v) => s + v, 0) / pxs.length;
          move = this.followMove({ hand: { palm: { x: cx } } }, lead, dt);
        }
      }

      if (idle) {
        lead.clearHandTarget('left');
        lead.clearHandTarget('right');
        lead.setHeld('left', false);
        lead.setHeld('right', false);
        lead.followX = null; // 手都离开了：清掉跟随记忆，下次抬手重新对齐
      }
    }

    // 手在带路时用 15/s（约 67ms 起速），比自动演绎快，但不再是"手一动就弹出去"；
    // 自动演绎/剧情仍用 8/s，保留原来那种慢悠悠的韵味。
    const handDriven = !auto && !idle && (!!a.left || !!a.right || !!(b && (b.left || b.right)));
    this.moveIntent = lerp(
      this.moveIntent,
      idle ? 0 : move,
      1 - Math.exp(-(handDriven ? 15 : 8) * dt),
    );

    // 这里原来"走到画卷边上就回身"。现在取消：朝向只在开戏时按 cast 定好（主角朝右、配角朝左），
    // 不再根据位置翻面——否则同一出戏里"什么时候同向"是随机的，手势语义就含糊了。

    lead.update(dt, {
      idle,
      still: this.still,
      move: this.moveIntent,      lean: clamp(-this.moveIntent * 0.4, -0.5, 0.5),
      bow,
      flourish,
      swing,
      rollL: lead.rollL,
      rollR: lead.rollR,
      rods: this.state === STATE.PLAY || this.state === STATE.TUTORIAL || auto,
    });

    if (this.support) {
      const mirrorDuet = !!this.scene?.duet && playing && !duo;
      const split = this.splitHands && !duo && !idle && !auto;
      if (auto) {
        // 自动演绎：走位由 driveAutoPose 已经写过，这里只负责把 move 交给 update
      } else if (split) {
        // 左右手各管一个：手臂目标已经在 drivePuppetWithHand 里设好
      } else if (duo) {
        // 双人：观众 B 直接控配角
        for (const side of ['left', 'right']) {
          const h = b[side];
          const armSide = this.armSideFor(this.support, side);
          this.support.setHeld(armSide, !!(h && h.fist));
          if (h && h.open) {
            this.support.setHandTarget(armSide, h.stage, { weight: 1 });
          } else {
            this.support.clearHandTarget(armSide);
          }
        }
      } else if (mirrorDuet) {
        // 单人对戏：对手“反着来”，像在接招
        for (const side of ['left', 'right']) {
          const h = a[side];
          const armSide = this.armSideFor(this.support, side);
          if (h && h.open) {
            this.support.setHandTarget(armSide, { x: 2 * this.support.x - h.stage.x, y: h.stage.y }, { weight: 0.85 });
          } else {
            this.support.clearHandTarget(armSide);
          }
        }
      }

      this.support.update(dt, {
        idle: auto ? false : split ? false : !duo,
        still: this.still,
        move: auto
          ? clamp((this.autoPlan.sx - this.support.x) / 90, -1, 1)
          : split
            ? this.supportMove
            : idle || duo
              ? 0
              : clamp(-this.moveIntent * 0.5, -0.4, 0.4),
        lean: this.support.x > lead.x ? -0.06 : 0.06,
        headTilt: this.still ? 0 : Math.sin(this.clock * 0.4) * 0.018,
        // 一人两角：两个人一起作揖 / 一起亮相（各自只手在管各自的胳膊，
        // 这个"合"就由两个人同时做同一个身段来表达）
        bow: auto ? this.autoPlan.bow || 0 : split ? bow : 0,
        flourish: auto ? this.autoPlan.flourish || 0 : split ? flourish : 0,
        rollL: this.support.rollL,
        rollR: this.support.rollR,
        rods: auto || (duo && this.state === STATE.PLAY) || (split && this.state === STATE.PLAY),
      });

      // 单人不演戏时，配角偶尔向主角“搭话”
      if (!auto && !split && !duo && !mirrorDuet && playing && input.count) {
        const side = this.support.x > lead.x ? 'right' : 'left';
        const h = a[side];
        const armSide = this.armSideFor(this.support, side) === 'left' ? 'right' : 'left';
        if (h && h.open) {
          this.support.setHandTarget(armSide, {
            x: this.support.x + (this.support.x > lead.x ? -130 : 130),
            y: this.stage.floorY + 260 + Math.sin(this.clock * 1.7) * 26,
          }, { weight: 0.8 });
        } else {
          this.support.clearHandTarget(armSide);
        }
      }
    }

    // 双人时也不动朝向（想改就比耶），这里只负责别出界（出界夹在 walkLimit 里）
  }

  capturePhoto() {
    try {
      this.stage.render();
      return this.stage.renderer.domElement.toDataURL('image/png');
    } catch (err) {
      console.warn('[show] 截图失败', err);
      return null;
    }
  }
}
