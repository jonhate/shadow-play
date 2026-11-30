import test from 'node:test';
import assert from 'node:assert/strict';
import { Show, STATE, SCENES } from '../app/show.js';

function fixture() {
  const seen = { captions: [], cues: [], states: [] };
  const ui = {
    setState: (value) => seen.states.push(value),
    setCaption: (value) => seen.captions.push(value),
    setCue: (value) => seen.cues.push(value),
    setProgress() {},
    setLesson() {},
    setScene() {},
    setGestureHint() {},
    toast() {},
  };
  const audio = {
    sayLine() {},
    gong() {},
    startBgm() {},
    stopVoice() {},
  };
  const show = new Show({ stage: { clear() {} }, ui, audio, catalog: {}, assets: {} });
  show.scene = SCENES[0];
  show.sceneIndex = 0;
  return { show, seen };
}

test('继续剧情：待客时可以直接启幕，自动进入首句', () => {
  const { show, seen } = fixture();
  assert.equal(show.state, STATE.ATTRACT);
  assert.equal(show.advanceStory(), 'started');
  assert.equal(show.state, STATE.PLAY);
  assert.equal(show.beatIndex, 0);
  assert.ok(seen.captions.length >= 1);
});

test('继续剧情：跳过当前动作门槛，只推进一句', () => {
  const { show } = fixture();
  show.setState(STATE.PLAY);
  const original = show.beatIndex;
  assert.equal(show.advanceStory(), 'beat');
  assert.equal(show.beatIndex, original + 1);
  assert.equal(show.beatHold, 0);
  assert.equal(show.cueLatch, true);
});

test('最后一句继续剧情，转为下一出而不超出节拍数组', () => {
  const { show } = fixture();
  show.setState(STATE.PLAY);
  show.beatIndex = show.scene.beats.length - 1;
  let calls = 0;
  show.nextScene = () => { calls += 1; return Promise.resolve(true); };
  assert.equal(show.advanceStory(), 'scene');
  assert.equal(calls, 1);
});

test('切幕过程中连续点击，不会并行加载两次', async () => {
  const { show } = fixture();
  let finish;
  let calls = 0;
  show.loadScene = () => {
    calls += 1;
    return new Promise((resolve) => { finish = resolve; });
  };
  const first = show.nextScene();
  assert.equal(await show.nextScene(), false);
  assert.equal(show.advanceStory(), 'loading');
  // 首次换出在微任务中实际开始；它只会调用一次 loadScene。
  await Promise.resolve();
  assert.equal(calls, 1);
  finish();
  assert.equal(await first, true);
  assert.equal(show.sceneChanging, false);
});

test('加载失败也必须释放切幕锁，允许重试', async () => {
  const { show } = fixture();
  show.loadScene = async () => { throw new Error('asset unavailable'); };
  await assert.rejects(show.nextScene(), /asset unavailable/);
  assert.equal(show.sceneChanging, false);
});

test('最后一出切幕进入谢幕，不回绕为第一出', async () => {
  const { show } = fixture();
  show.sceneIndex = SCENES.length - 1;
  assert.equal(await show.nextScene(), true);
  assert.equal(show.state, STATE.AUTOPLAY);
  assert.equal(await show.nextScene(), false);
});

test('切幕时重置上出遗留的亮相/定格累计进度', async () => {
  const { show } = fixture();
  show.raiseTimer = 2.45;
  show.fistTimer = 1;
  show.cueLatch = true;
  show.cueHideUntil = 999;
  await show.loadScene(1);
  assert.equal(show.sceneIndex, 1);
  assert.equal(show.raiseTimer, 0);
  assert.equal(show.fistTimer, 0);
  assert.equal(show.cueLatch, false);
  assert.equal(show.cueHideUntil, 0);
});
