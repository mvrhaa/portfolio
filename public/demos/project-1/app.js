// Conway's Game of Life: an example of a web demo, a static page in
// public/demos/<slug>/ that the site runs in a sandboxed iframe.
;(function () {
  'use strict'

  var CELL = 8
  var canvas = document.getElementById('board')
  var context = canvas.getContext('2d')
  var generationLabel = document.getElementById('generation')
  var toggle = document.getElementById('toggle')
  var columns = 0
  var rows = 0
  var cells = new Uint8Array(0)
  var born = new Uint8Array(0)
  var generation = 0
  var running = true
  var reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  function resize() {
    var ratio = window.devicePixelRatio || 1
    var width = canvas.clientWidth
    var height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    var nextColumns = Math.max(1, Math.floor(width / CELL))
    var nextRows = Math.max(1, Math.floor(height / CELL))
    if (nextColumns !== columns || nextRows !== rows) {
      columns = nextColumns
      rows = nextRows
      seed()
    }
    draw()
  }

  function seed() {
    cells = new Uint8Array(columns * rows)
    born = new Uint8Array(columns * rows)
    for (var i = 0; i < cells.length; i++) cells[i] = Math.random() < 0.22 ? 1 : 0
    generation = 0
  }

  function neighbours(x, y) {
    var count = 0
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        var nx = (x + dx + columns) % columns
        var ny = (y + dy + rows) % rows
        count += cells[ny * columns + nx]
      }
    }
    return count
  }

  function step() {
    var next = new Uint8Array(cells.length)
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < columns; x++) {
        var i = y * columns + x
        var n = neighbours(x, y)
        next[i] = n === 3 || (n === 2 && cells[i]) ? 1 : 0
        born[i] = next[i] && !cells[i] ? 1 : 0
      }
    }
    cells = next
    generation++
  }

  function draw() {
    context.fillStyle = '#0a0a0a'
    context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    for (var i = 0; i < cells.length; i++) {
      if (!cells[i]) continue
      // newly born cells in the accent red, the rest in white
      context.fillStyle = born[i] ? '#c8362c' : '#ece9e2'
      context.fillRect((i % columns) * CELL + 1, Math.floor(i / columns) * CELL + 1, CELL - 2, CELL - 2)
    }
    generationLabel.textContent = 'gen ' + generation
  }

  function setRunning(value) {
    running = value
    toggle.textContent = running ? '[pause]' : '[play]'
  }

  var last = 0
  function frame(time) {
    if (running && time - last > 110) {
      last = time
      step()
      draw()
    }
    window.requestAnimationFrame(frame)
  }

  canvas.addEventListener('click', function (event) {
    var box = canvas.getBoundingClientRect()
    var x = Math.floor((event.clientX - box.left) / CELL)
    var y = Math.floor((event.clientY - box.top) / CELL)
    if (x < 0 || y < 0 || x >= columns || y >= rows) return
    cells[y * columns + x] ^= 1
    draw()
  })
  toggle.addEventListener('click', function () {
    setRunning(!running)
  })
  document.getElementById('step').addEventListener('click', function () {
    setRunning(false)
    step()
    draw()
  })
  document.getElementById('seed').addEventListener('click', function () {
    seed()
    draw()
  })

  new ResizeObserver(resize).observe(canvas)
  setRunning(!reducedMotion)
  window.requestAnimationFrame(frame)
})()
