// Audio routing for poshoDEV's original RetroOS player.
let graph
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
export function audio() {
  if (!window.AudioContext) return null
  if (!graph) {
    const ctx = new AudioContext(),
      analyser = ctx.createAnalyser(),
      gain = ctx.createGain()
    analyser.fftSize = 512
    analyser.connect(gain).connect(ctx.destination)
    graph = { ctx, analyser, gain }
  }
  if (graph.ctx.state === 'suspended') void graph.ctx.resume()
  return graph
}
export function volume(percent) {
  if (graph) graph.gain.gain.value = percent / 100
}
