import { Controller } from "@hotwired/stimulus"
import { clampSize, keyboardSize } from "./resize_bar_utils.mjs"

let resizeEventTimer = null;

function getPathTo(element) {
  if (element.tagName == 'HTML')
      return '/HTML[1]';
  if (element===document.body)
      return '/HTML[1]/BODY[1]';

  var ix= 0;
  var siblings= element.parentNode.childNodes;
  for (var i= 0; i<siblings.length; i++) {
      var sibling= siblings[i];
      if (sibling===element)
          return getPathTo(element.parentNode)+'/'+element.tagName+'['+(ix+1)+']';
      if (sibling.nodeType===1 && sibling.tagName===element.tagName)
          ix++;
  }
}

export default class extends Controller {
  static targets = ['bar', 'target']
  static classes = ['dragging']
  static values = {
    'maxSize': { type: Number, default: 600 },
    'minSize': { type: Number, default: 120 },
    'key': String,
    'remember': { type: Boolean, default: false },
    'direction': { type: String, default: 'right' }, // 'right' or 'left'
    'cssVar': String,
    'cssVarOnly': { type: Boolean, default: false }
  }

  initialize(){
    this.startDrag = this.startDrag.bind(this)
    this.drag = this.drag.bind(this)
    this.dragEnd = this.dragEnd.bind(this)
    this.keydown = this.keydown.bind(this)
  }

  connect() {
    this.barTarget.addEventListener('pointerdown', this.startDrag)
    this.barTarget.addEventListener('keydown', this.keydown)
  }

  disconnect(){
    this.barTarget.removeEventListener('pointerdown', this.startDrag)
    this.barTarget.removeEventListener('keydown', this.keydown)
    document.removeEventListener('pointermove', this.drag)
    document.removeEventListener('pointerup', this.dragEnd)
    document.removeEventListener('pointercancel', this.dragEnd)
  }

  targetTargetConnected(target){
    setTimeout(() => {
      let rawSize = null;
      if(this.cachedSize) {
        rawSize = Number(this.cachedSize);
      }else{
        rawSize = target.getBoundingClientRect().width;
      }

      if(!Number.isFinite(rawSize)) return;

      const clamped = clampSize(rawSize, this.minSize, this.maxSize);
      this.size = clamped
    }, 1);
  }

  get minSize(){
    return this.minSizeValue
  }

  get maxSize(){
    return this.maxSizeValue
  }

  get size(){
    return Math.round(this.targetTarget.getBoundingClientRect().width)
  }

  set size(v){
    const size = clampSize(v, this.minSize, this.maxSize)
    this.cachedSize = size
    if (!this.cssVarOnlyValue) {
      this.targetTarget.style.flex = `0 0 ${size}px`
      this.targetTarget.style.width = `${size}px`
      this.targetTarget.style.minWidth = `${size}px`
    }

    if (this.hasCssVarValue) {
      document.documentElement.style.setProperty(this.cssVarValue, `${size}px`);
    }
    this.updateAria(size)

    clearTimeout(resizeEventTimer);
    resizeEventTimer = setTimeout(() => {
      this.emitResize(size)
    }, 16);
  }

  emitResize(size) {
    this.dispatch("resize", {
      detail: {
        key: this.cacheKey,
        size,
        width: `${size}px`,
        minSize: this.minSize,
        maxSize: this.maxSize,
      }
    })
  }

  setWidth(width) {
    if (!Number.isFinite(width)) return
    this.size = width
  }

  toggleWidth() {
    this.setWidth(this.size >= this.maxSize ? this.minSize : this.maxSize)
  }

  get cacheKey(){
    return `resize-bar[${this.keyValue || getPathTo(this.targetTarget)}]width`
  }

  get cachedSize(){
    if(!this.rememberValue) return null
    try {
      return localStorage.getItem(this.cacheKey)
    } catch (error) {
      console.error("Could not read the saved panel width", error)
      return null
    }
  }

  set cachedSize(v){
    if(!this.rememberValue) return
    try {
      localStorage.setItem(this.cacheKey, v)
    } catch (error) {
      console.error("Could not save the resized panel width", error)
    }
  }

  startDrag(event){
    if (event.button !== 0) return
    event.preventDefault()
    this.pointerId = event.pointerId
    this.startPos = event.clientX;
    this.currentStartSize = this.size;
    this.barTarget.classList.add(...this.draggingClasses)
    document.body.style.userSelect = 'none'
    this.barTarget.setPointerCapture(event.pointerId)
    document.addEventListener('pointermove', this.drag)
    document.addEventListener('pointerup', this.dragEnd)
    document.addEventListener('pointercancel', this.dragEnd)
    document.body.classList.add('resize-bar-dragging')
  }

  dragEnd(event){
    if (event.pointerId !== this.pointerId) return
    event.preventDefault()
    this.pointerId = null
    document.removeEventListener('pointermove', this.drag)
    document.removeEventListener('pointerup', this.dragEnd)
    document.removeEventListener('pointercancel', this.dragEnd)
    this.barTarget.classList.remove(...this.draggingClasses)
    document.body.classList.remove('resize-bar-dragging')
    document.body.style.userSelect = ''
  }

  drag(event){
    if (event.pointerId !== this.pointerId) return
    let moved = event.clientX - this.startPos;
    let newSize = this.currentStartSize + (this.directionValue === 'left' ? -moved : moved);
    this.size = clampSize(newSize, this.minSize, this.maxSize)
  }

  keydown(event) {
    const size = keyboardSize(this.size, event.key, this.minSize, this.maxSize)
    if (size === null) return
    event.preventDefault()
    this.setWidth(size)
  }

  updateAria(size) {
    if (!this.hasBarTarget || this.barTarget.getAttribute("role") !== "separator") return
    this.barTarget.setAttribute("aria-valuemin", String(this.minSize))
    this.barTarget.setAttribute("aria-valuemax", String(this.maxSize))
    this.barTarget.setAttribute("aria-valuenow", String(size))
  }
}
