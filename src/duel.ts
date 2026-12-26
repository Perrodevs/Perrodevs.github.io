// Arena units are independent of the canvas pixel density.
export const maxHP = 84
export const phaseOf = (hp: number) =>
  hp > (maxHP * 2) / 3 ? 1 : hp > maxHP / 3 ? 2 : 3
type Shot = { x: number; y: number; vx: number; vy: number }
export type Cue =
  | 'summon'
  | 'shoot'
  | 'hit'
  | 'hurt'
  | 'alarm'
  | 'shield'
  | 'phase'
  | 'win'
  | 'lose'
  | 'block'
export function createDuel(mode = 'boss') {
  const variant =
    mode === 'boss'
      ? 0
      : Array.from(mode).reduce(
          (acc, c) => (acc * 31 + c.charCodeAt(0)) % 101,
          1,
        ) + 1
  return {
    mode,
    variant,
    time: 0,
    hp: maxHP,
    lives: 5,
    boss: 300,
    x: 300,
    target: 300,
    grace: 0,
    glow: 0,
    shield: 0,
    recharge: 0,
    fire: 0,
    volley: 0.85,
    laser: 4,
    beam: 0,
    charge: 0,
    wave: 0,
    shots: [] as Shot[],
    eggs: [] as Shot[],
    sparks: [] as (Shot & { life: number; color: string })[],
  }
}
export type Duel = ReturnType<typeof createDuel>
export function advance(
  g: Duel,
  dt: number,
  dir: number,
  block: boolean,
  cue: (id: Cue) => void,
) {
  const phase = phaseOf(g.hp)
  g.time += dt
  g.boss =
    300 + Math.sin(g.time * (0.89 + g.variant * 0.001)) * (144 + phase * 14)
  if (dir) g.target = g.x + dir * 380 * dt
  g.target = Math.min(578, Math.max(22, g.target))
  g.x += Math.max(-440 * dt, Math.min(440 * dt, g.target - g.x))
  for (const key of [
    'grace',
    'glow',
    'shield',
    'recharge',
    'fire',
    'volley',
    'laser',
  ] as const)
    g[key] = Math.max(0, g[key] - dt)
  if (block && !g.recharge) {
    g.shield = 1.2
    g.recharge = 4
    cue('shield')
  }
  const burst = (x: number, y: number, color: string) => {
    for (let i = 0; i < 10; i++)
      g.sparks.push({
        x,
        y,
        vx: Math.cos(i * 2.4) * 105,
        vy: Math.sin(i * 2.4) * 105,
        life: 0.24,
        color,
      })
  }
  const hurt = () => {
    if (g.grace) return
    if (g.shield) {
      burst(g.x, 425, '#67ffee')
      cue('block')
      return
    }
    g.grace = 1.35
    g.lives--
    burst(g.x, 425, '#ff5887')
    cue(g.lives ? 'hurt' : 'lose')
  }
  if (!g.fire) {
    g.shots.push({ x: g.x, y: 399, vx: 0, vy: -670 })
    g.fire = g.mode === 'kernel' ? 0.3 : 0.16
    cue('shoot')
  }
  if (!g.volley) {
    const aim = Math.min(135, Math.max(-135, (g.x - g.boss) * 0.52))
    const count = phase === 3 || g.mode === 'mutant' ? 2 : 1
    const spread = 83 + (g.variant % 34)
    for (let i = -count; i <= count; i++)
      g.eggs.push({
        x: g.boss,
        y: 158,
        vx: aim + i * spread,
        vy: 144 + phase * 25 + (g.variant % 28),
      })
    if (phase > 1 || g.mode === 'kernel')
      for (let i = 0; i < 6; i++)
        if (i !== g.wave % 6)
          g.eggs.push({ x: 50 + i * 100, y: -22, vx: 0, vy: 130 + phase * 12 })
    if (g.variant && g.wave % 2 === 1) {
      const left = g.variant % 2 === 0
      g.eggs.push({ x: left ? 0 : 600, y: 185, vx: left ? 218 : -218, vy: 135 })
    }
    g.wave++
    g.volley = phase === 1 ? 1.35 : phase === 2 ? 1.25 : 1.05
  }
  if ((phase >= 2 || g.mode === 'mutant') && !g.laser) {
    g.charge = 1
    g.beam = g.x
    g.laser = phase === 2 ? 4 : 3
    cue('alarm')
  }
  g.charge = Math.max(0, g.charge - dt)
  if (g.beam && !g.charge) {
    if (Math.abs(g.x - g.beam) < 48) hurt()
    burst(g.beam, 427, '#ffbc5e')
    g.beam = 0
  }
  for (const s of [...g.eggs, ...g.shots, ...g.sparks]) {
    s.x += dt * s.vx
    s.y += dt * s.vy
  }
  g.sparks = g.sparks.filter((s) => (s.life -= dt) > 0)
  g.eggs = g.eggs.filter((s) => {
    if (Math.abs(s.y - 425) < 22 && Math.abs(s.x - g.x) < 21) {
      hurt()
      return false
    }
    return s.y < 495 && s.x > -20 && s.x < 620
  })
  if (g.lives === 0) return
  g.shots = g.shots.filter((s) => {
    if (s.y < 163 && s.y > 38 && Math.abs(s.x - g.boss) < 82) {
      g.hp = Math.max(0, g.hp - (g.mode === 'kernel' ? 3 : 1))
      if (phaseOf(g.hp) !== phase) g.lives = Math.min(5, g.lives + 1)
      g.glow = 0.07
      burst(s.x, s.y, '#ffde70')
      cue(!g.hp ? 'win' : phaseOf(g.hp) !== phase ? 'phase' : 'hit')
      return false
    }
    return s.y > 0
  })
}
export function soundBank(volume: number) {
  const ac = window.AudioContext && volume ? new AudioContext() : null
  if (ac) void ac.resume()
  // Short pitch sweeps for game events, routed through a single volume control.
  const master = ac?.createGain()
  if (ac && master) {
    master.gain.value = volume / 100
    master.connect(ac.destination)
  }
  const sounds: Record<Cue, [number, number, number, number, OscillatorType]> =
    {
      summon: [55, 830, 1.25, 0.36, 'sawtooth'],
      shoot: [980, 280, 0.075, 0.075, 'square'],
      hit: [260, 80, 0.07, 0.18, 'triangle'],
      hurt: [240, 39, 0.36, 0.36, 'sawtooth'],
      alarm: [380, 970, 0.5, 0.14, 'square'],
      shield: [170, 1600, 0.26, 0.22, 'sine'],
      phase: [72, 360, 0.42, 0.23, 'sawtooth'],
      win: [340, 2100, 0.7, 0.38, 'triangle'],
      lose: [320, 28, 1, 0.35, 'triangle'],
      block: [1240, 560, 0.13, 0.25, 'sine'],
    }
  return {
    enabled: !!ac,
    cue(id: Cue) {
      if (!ac || !master) return
      const [from, to, length, level, type] = sounds[id],
        t = ac.currentTime
      const osc = ac.createOscillator(),
        envelope = ac.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(from, t)
      osc.frequency.exponentialRampToValueAtTime(to, t + length)
      envelope.gain.setValueAtTime(0.0001, t)
      envelope.gain.linearRampToValueAtTime(level, t + 0.008)
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + length)
      osc.connect(envelope).connect(master)
      osc.start(t)
      osc.stop(t + length)
    },
    mute(muted: boolean) {
      if (ac && master)
        master.gain.setTargetAtTime(
          muted ? 0 : volume / 100,
          ac.currentTime,
          0.01,
        )
    },
    close() {
      void ac?.close()
    },
  }
}
