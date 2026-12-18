// A small alerts dashboard: an example of a frontend demo whose requests go
// through api.js, which reads JSON fixtures instead of the API.
;(function () {
  'use strict'

  var list = document.getElementById('alerts')
  var summary = document.getElementById('summary')
  var filter = 'all'

  function time(iso) {
    return iso.slice(11, 16)
  }

  function render(alerts) {
    list.textContent = ''
    alerts
      .filter(function (alert) {
        return filter === 'all' || alert.severity === filter
      })
      .forEach(function (alert) {
        var item = document.createElement('li')
        if (alert.done) item.dataset.done = ''
        var cells = [
          ['dim', time(alert.at)],
          [alert.severity === 'high' ? 'high' : '', alert.severity],
          ['', alert.rule + ' · ' + alert.host],
        ]
        cells.forEach(function (cell) {
          var span = document.createElement('span')
          span.className = cell[0]
          span.textContent = cell[1]
          item.appendChild(span)
        })
        var button = document.createElement('button')
        button.type = 'button'
        button.textContent = alert.done ? '[done]' : '[ack]'
        button.disabled = alert.done
        button.addEventListener('click', function () {
          window.api.acknowledge(alert.id).then(load)
        })
        item.appendChild(button)
        list.appendChild(item)
      })
  }

  function load() {
    return window.api.alerts().then(render)
  }

  document.querySelectorAll('[data-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      filter = button.dataset.filter
      document.querySelectorAll('[data-filter]').forEach(function (other) {
        other.setAttribute('aria-pressed', String(other === button))
      })
      load()
    })
  })

  window.api
    .summary()
    .then(function (data) {
      summary.textContent =
        data.open + ' open · ' + data.high + ' high · ' + data.hosts + ' hosts'
    })
    .catch(function () {
      summary.textContent = 'summary unavailable'
    })
  load().catch(function (error) {
    list.textContent = 'could not load alerts: ' + error.message
  })
})()
