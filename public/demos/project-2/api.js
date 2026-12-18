// The one client the app sends every request through. The real build talks
// to the API; the demo build (VITE_DEMO=1 in a Vite project) swaps it for
// JSON fixtures next to the page, so the demo needs no server, no keys and
// no network, and shows the same data every time.
;(function () {
  'use strict'

  var DEMO = true
  var API = 'https://api.example.com/v1'

  // what the demo remembers instead of the server, until the page reloads
  var acknowledged = {}

  function get(path) {
    var url = DEMO ? './fixtures' + path + '.json' : API + path
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error(response.status + ' ' + url)
      return response.json()
    })
  }

  function post(path, body) {
    if (DEMO) {
      var match = /^\/alerts\/(\d+)\/ack$/.exec(path)
      if (match) acknowledged[match[1]] = true
      return Promise.resolve({ ok: true, demo: true })
    }
    return fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    }).then(function (response) {
      return response.json()
    })
  }

  window.api = {
    demo: DEMO,
    summary: function () {
      return get('/summary')
    },
    alerts: function () {
      return get('/alerts').then(function (alerts) {
        return alerts.map(function (alert) {
          return Object.assign({}, alert, { done: Boolean(acknowledged[alert.id]) })
        })
      })
    },
    acknowledge: function (id) {
      return post('/alerts/' + id + '/ack')
    },
  }
})()
