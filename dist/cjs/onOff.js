"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.__resetCustomEventsForTests = __resetCustomEventsForTests;
exports.off = off;
exports.on = on;
var _is = require("./is.js");
var _traversal = require("./traversal.js");
var _array = require("./array.js");
var _Mouse = _interopRequireDefault(require("./Mouse.js"));
var _dom = _interopRequireDefault(require("./dom.js"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var LISTENERS = new Map();
var CUSTOM_EVENTS = ['longtap', 'dbltap'];
var LONGTAP_DEFAULTS = {
  delay: 800,
  moveTolerance: 40
};
var LONGTAP_BINDING = Symbol('longtapBinding');
var ENABLED_EVENTS = new Set();
var _teardownLongTap = null;
var _teardownDblTap = null;
var supplyEvent = function supplyEvent(event) {
  if (ENABLED_EVENTS !== null && ENABLED_EVENTS !== void 0 && ENABLED_EVENTS.has(event)) return;
  if (event === 'longtap') enableLongTap();
  if (event === 'dbltap') enableDblTap();
  ENABLED_EVENTS.add(event);
};
var enableLongTap = function enableLongTap() {
  var pending = new Set();
  var cancel = function cancel(entry) {
    clearTimeout(entry.timer);
    pending["delete"](entry);
  };
  var start = function start(ev) {
    if (!ev.isPrimary || ev.button !== 0) return;
    var pos = _Mouse["default"].getViewportPosition(ev);
    var _iterator = _createForOfIteratorHelper(ev.composedPath()),
      _step;
    try {
      var _loop = function _loop() {
        var el = _step.value;
        var bindings = LISTENERS.get(el);
        if (!bindings) return 1; // continue
        var tree = buildTree(ev.target, el);
        var _iterator2 = _createForOfIteratorHelper(bindings),
          _step2;
        try {
          var _loop2 = function _loop2() {
            var _bind$options;
            var bind = _step2.value;
            if (bind.event !== 'longtap') return 1; // continue
            var config = _objectSpread(_objectSpread({}, LONGTAP_DEFAULTS), (_bind$options = bind.options) === null || _bind$options === void 0 ? void 0 : _bind$options.longtap);
            var _iterator3 = _createForOfIteratorHelper(tree),
              _step3;
            try {
              var _loop3 = function _loop3() {
                  var node = _step3.value;
                  if (bind.selector) {
                    var _node$matches;
                    if (!((_node$matches = node.matches) !== null && _node$matches !== void 0 && _node$matches.call(node, bind.selector))) return 0; // continue
                  } else if (node !== el) {
                    return 0; // continue
                  }
                  var entry = {
                    pointerId: ev.pointerId,
                    startX: pos.x,
                    startY: pos.y,
                    moveTolerance: config.moveTolerance,
                    timer: null
                  };
                  entry.timer = setTimeout(function () {
                    var _LISTENERS$get;
                    pending["delete"](entry);
                    if (!((_LISTENERS$get = LISTENERS.get(el)) !== null && _LISTENERS$get !== void 0 && _LISTENERS$get.includes(bind))) return;
                    ev.target.dispatchEvent(new CustomEvent('longtap', {
                      bubbles: true,
                      cancelable: true,
                      detail: _defineProperty({
                        originalEvent: ev
                      }, LONGTAP_BINDING, {
                        bind: bind,
                        node: node
                      })
                    }));
                  }, config.delay);
                  pending.add(entry);
                },
                _ret;
              for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
                _ret = _loop3();
                if (_ret === 0) continue;
              }
            } catch (err) {
              _iterator3.e(err);
            } finally {
              _iterator3.f();
            }
          };
          for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
            if (_loop2()) continue;
          }
        } catch (err) {
          _iterator2.e(err);
        } finally {
          _iterator2.f();
        }
      };
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        if (_loop()) continue;
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
  };
  var move = function move(ev) {
    var pos = _Mouse["default"].getViewportPosition(ev);
    var _iterator4 = _createForOfIteratorHelper(pending),
      _step4;
    try {
      for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
        var entry = _step4.value;
        if (entry.pointerId !== ev.pointerId) continue;
        var distance = Math.hypot(pos.x - entry.startX, pos.y - entry.startY);
        if (distance > entry.moveTolerance) {
          cancel(entry);
        }
      }
    } catch (err) {
      _iterator4.e(err);
    } finally {
      _iterator4.f();
    }
  };
  var end = function end(ev) {
    var _iterator5 = _createForOfIteratorHelper(pending),
      _step5;
    try {
      for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
        var entry = _step5.value;
        if (entry.pointerId === ev.pointerId) {
          cancel(entry);
        }
      }
    } catch (err) {
      _iterator5.e(err);
    } finally {
      _iterator5.f();
    }
  };
  document.addEventListener('pointerdown', start, true);
  document.addEventListener('pointermove', move, true);
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  _teardownLongTap = function teardownLongTap() {
    var _iterator6 = _createForOfIteratorHelper(pending),
      _step6;
    try {
      for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
        var entry = _step6.value;
        cancel(entry);
      }
    } catch (err) {
      _iterator6.e(err);
    } finally {
      _iterator6.f();
    }
    document.removeEventListener('pointerdown', start, true);
    document.removeEventListener('pointermove', move, true);
    document.removeEventListener('pointerup', end, true);
    document.removeEventListener('pointercancel', end, true);
    _teardownLongTap = null;
  };
};
var enableDblTap = function enableDblTap() {
  var DBLTAP_DELAY = 300;
  var MOVE_TOLERANCE = 40;
  var lastTapTime = 0;
  var lastPos = null;

  // if (isTouchDevice()) {
  //     document.addEventListener(
  //         'dblclick',
  //         (ev) => {
  //             ev.preventDefault()
  //             ev.stopPropagation()
  //             ev.stopImmediatePropagation()
  //         },
  //         { capture: true },
  //     )
  // }

  var start = function start(ev) {
    var target = ev.target;
    if (Date.now() - lastTapTime > DBLTAP_DELAY) {
      lastTapTime = Date.now();
      lastPos = _Mouse["default"].getViewportPosition(ev);
    } else {
      var pos = _Mouse["default"].getViewportPosition(ev);
      if (Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y) <= MOVE_TOLERANCE) {
        ev.preventDefault();
        target.dispatchEvent(new CustomEvent('dbltap', {
          bubbles: true,
          cancelable: true,
          detail: {
            originalEvent: ev
          }
        }));
      }
      lastTapTime = Date.now();
      lastPos = pos;
    }
  };
  document.addEventListener('touchstart', start, {
    passive: false
  });
  _teardownDblTap = function teardownDblTap() {
    document.removeEventListener('touchstart', start);
    _teardownDblTap = null;
  };
};

/**
 * @param {Element} target
 * @param {Element} el
 * @returns {Element[]}
 */
function buildTree(target, el) {
  var path = [];
  var node = target.nodeType === 3 ? target.parentNode : target;
  while (node) {
    path.push(node);
    if (node === el) break;
    node = node.parentNode;
  }
  return path;
}
function createWrappedEvent(ev, currentTarget) {
  var wrappedEv = {
    _immediateStopped: false,
    _propagationStopped: false,
    originalEvent: ev,
    currentTarget: currentTarget,
    stopPropagation: function stopPropagation() {
      wrappedEv._propagationStopped = true;
      ev.stopPropagation.apply(ev, arguments);
    },
    stopImmediatePropagation: function stopImmediatePropagation() {
      wrappedEv._immediateStopped = true;
      wrappedEv._propagationStopped = true;
      ev.stopImmediatePropagation.apply(ev, arguments);
    }
  };
  return new Proxy(wrappedEv, {
    get: function get(target, prop, receiver) {
      if (prop in target) {
        return Reflect.get(target, prop, receiver);
      }
      var value = ev[prop];
      return (0, _is.isFunction)(value) ? value.bind(ev) : value;
    }
  });
}

/**
 * @param {Element|Document|Window|string} el
 * @param {string} events
 * @param {string|Element|function} selector
 * @param {function|AddEventListenerOptions|boolean} [handler]
 * @param {AddEventListenerOptions|boolean} [options]
 * @returns {Element|Document|Window|string}
 */
function on(el, events, selector, handler, options) {
  if ((0, _is.isString)(el)) {
    (0, _traversal.foreach)(_dom["default"].find(el), function (node) {
      on(node, events, selector, handler, options);
    });
    return el;
  }
  if ((0, _is.isFunction)(selector)) {
    options = handler;
    handler = selector;
    selector = null;
  }
  (0, _traversal.foreach)(events.split(' '), function (rawEvent) {
    var _rawEvent$split = rawEvent.split('.'),
      _rawEvent$split2 = _slicedToArray(_rawEvent$split, 2),
      event = _rawEvent$split2[0],
      namespace = _rawEvent$split2[1];
    var listener = function listener(ev) {
      if (ev.cancelBubble) return;
      var tree = buildTree(ev.target, el);
      var binds = _toConsumableArray(LISTENERS.get(el));
      var _iterator7 = _createForOfIteratorHelper(tree),
        _step7;
      try {
        for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
          var node = _step7.value;
          var propagationStoppedOnThisNode = false;
          var _iterator8 = _createForOfIteratorHelper(binds),
            _step8;
          try {
            for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
              var _ev$detail;
              var bind = _step8.value;
              if (bind.event !== ev.type) continue;
              var destination = (_ev$detail = ev.detail) === null || _ev$detail === void 0 ? void 0 : _ev$detail[LONGTAP_BINDING];
              if (destination) {
                if (destination.bind !== bind) continue;
                if (destination.node !== node) continue;
              }
              if (bind.selector) {
                if (!node.matches(bind.selector)) continue;
              } else {
                if (node !== el) continue;
              }
              var wrappedEv = createWrappedEvent(ev, node);
              bind.handler.call(node, wrappedEv);
              if (wrappedEv._immediateStopped) return;
              if (wrappedEv._propagationStopped) {
                propagationStoppedOnThisNode = true;
              }
            }
          } catch (err) {
            _iterator8.e(err);
          } finally {
            _iterator8.f();
          }
          if (propagationStoppedOnThisNode) return;
        }
      } catch (err) {
        _iterator7.e(err);
      } finally {
        _iterator7.f();
      }
    };
    var store = LISTENERS.get(el);
    if (!store) {
      store = [];
      LISTENERS.set(el, store);
    }
    if ((0, _array.inArray)(event, CUSTOM_EVENTS)) {
      supplyEvent(event);
    }
    var events = (0, _traversal.map)(store, function (_, entry) {
      return entry.event;
    });
    if (!(0, _array.inArray)(event, events)) {
      el.addEventListener(event, listener, options);
    }
    store.push({
      event: event,
      handler: handler,
      selector: selector,
      listener: listener,
      namespace: namespace,
      options: options
    });
  });
  return el;
}

/**
 * @param {Element|Document|Window|string} el
 * @param {string} [events]
 * @param {string|Element|function} [selector]
 * @param {function|AddEventListenerOptions|boolean} [handler]
 * @param {AddEventListenerOptions|boolean} [options]
 * @returns {Element|Document|Window|string}
 */
function off(el, events, selector, handler, options) {
  if ((0, _is.isString)(el)) {
    (0, _traversal.foreach)(_dom["default"].find(el), function (node) {
      off(node, events, selector, handler, options);
    });
    return el;
  }
  if ((0, _is.isFunction)(selector)) {
    options = handler;
    handler = selector;
    selector = null;
  }
  var store = LISTENERS.get(el);
  if (!store) return el;
  var evts = events ? events.split(' ') : [undefined];
  (0, _traversal.foreach)(evts, function (rawEvent) {
    var _ref = undefined === rawEvent ? [undefined, undefined] : rawEvent.split('.'),
      _ref2 = _slicedToArray(_ref, 2),
      event = _ref2[0],
      namespace = _ref2[1];
    event = !event ? undefined : event;
    var hasEvent = undefined !== event;
    var hasNs = undefined !== namespace;
    (0, _traversal.foreach)(_toConsumableArray(store).reverse(), function (l) {
      var match = !hasEvent && !hasNs || hasEvent && !hasNs && l.event === event || !hasEvent && hasNs && l.namespace === namespace || hasEvent && hasNs && l.event === event && l.namespace === namespace;
      if (match && (undefined === event || l.event === event) && (undefined === handler || l.handler === handler) && (undefined === selector || l.selector === selector) && (undefined === namespace || l.namespace === namespace) && (undefined === options || l.options === options)) {
        var index = store.indexOf(l);
        index !== -1 && store.splice(index, 1);
        if (!(0, _traversal.map)(store, function (_, entry) {
          return entry.event === event ? entry : null;
        })[0]) el.removeEventListener(l.event, l.listener, l.options);
      }
    });
  });
  return el;
}
function __resetCustomEventsForTests() {
  var _teardownLongTap2, _teardownDblTap2;
  ENABLED_EVENTS.clear();
  (_teardownLongTap2 = _teardownLongTap) === null || _teardownLongTap2 === void 0 || _teardownLongTap2();
  (_teardownDblTap2 = _teardownDblTap) === null || _teardownDblTap2 === void 0 || _teardownDblTap2();
}