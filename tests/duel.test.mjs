import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, createDuel, maxHP, phaseOf } from '../src/duel.ts'

test('a moving pilot can win through all three phases', () => {
  const g = createDuel(),
    phases = new Set(),
    sounds = new Set()
  for (let i = 0; i < 60 * 45 && g.hp && g.lives; i++) {
    phases.add(phaseOf(g.hp))
    g.target = g.boss
    const danger = g.eggs.some(
      (e) => Math.abs(e.x - g.x) < 35 && e.y > 354 && e.y < 415,
    )
    advance(g, 1 / 60, 0, danger, (id) => sounds.add(id))
  }
  assert.equal(g.hp, 0)
  assert.ok(g.lives > 0)
  assert.deepEqual([...phases], [1, 2, 3])
  for (const cue of ['win', 'alarm', 'shield', 'shoot', 'hit', 'phase'])
    assert.ok(sounds.has(cue), cue)
})
test('idle pilot loses and a fresh run resets lives', () => {
  const g = createDuel()
  for (let n = 0; n < 3600 && g.lives; n++)
    advance(g, 1 / 60, 0, false, () => {})
  assert.equal(g.lives, 0)
  assert.equal(createDuel().lives, 5)
})
test('shield blocks a collision but must recharge', () => {
  const g = createDuel()
  const egg = () => g.eggs.push({ x: g.x, y: 425, vx: 0, vy: 0 })
  egg()
  advance(g, 0.01, 0, true, () => {})
  assert.equal(g.lives, 5)
  for (let i = 0; i < 130; i++) advance(g, 0.01, 0, false, () => {})
  egg()
  advance(g, 0.01, 0, true, () => {})
  assert.equal(g.lives, 4)
})

test('a phase change restores one heart without exceeding five', () => {
  for (const lives of [3, 5]) {
    const g = createDuel()
    g.hp = (2 * maxHP) / 3 + 1
    g.lives = lives
    g.shots.push({ x: g.boss, y: 152, vx: 0, vy: -670 })
    advance(g, 0.01, 0, false, () => {})
    assert.equal(phaseOf(g.hp), 2)
    assert.equal(g.lives, Math.min(5, lives + 1))
  }
})
for (const mode of ['kernel', 'mutant', 'guardian:editor']) {
  test(mode + ' can be beaten and spawns additional attacks', () => {
    const g = createDuel(mode)
    const cues = new Set()
    for (let i = 0; i < 1800 && g.hp && g.lives; i++) {
      g.target = g.boss
      advance(g, 1 / 30, 0, true, (cue) => cues.add(cue))
    }
    assert.ok(g.variant > 0)
    assert.equal(g.hp, 0)
    assert.ok(cues.has('alarm'))
    assert.ok(cues.has('win'))
  })
}
