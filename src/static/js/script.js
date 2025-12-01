if ('serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		const url = '/service-worker.js'
		navigator.serviceWorker.register(url).catch((err) => {
			console.debug('SW registration skipped:', err?.message || err)
		})
		if (/\/index\.html$/i.test(location.pathname)) {
			const pretty = location.pathname.replace(/\/index\.html$/i, '/') + location.search + location.hash;
			history.replaceState({}, '', pretty);
		}
	})
}

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from "gsap/SplitText"
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin.js'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin.js'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin.js'
import { TextPlugin } from 'gsap/TextPlugin.js'
import { odometer } from "odometer"
import { Chart, DoughnutController, ArcElement } from 'chart.js';

gsap.config({ nullTargetWarn: false })
gsap.registerPlugin(ScrollTrigger, SplitText, TextPlugin, ScrollSmoother, MorphSVGPlugin, MotionPathPlugin, DrawSVGPlugin)
Chart.register(DoughnutController, ArcElement);

// Globals
let body,
	pageLang = document.querySelector('html').getAttribute('lang'),
	header,
	pageID,
	lastWindowWidth = 0,
	headerTL,
	Flickity,
	FlickityTransformer,
	isFullScreen,
	vh,
	vh2,
	isTouch,
	menuTL,
	smoother;


window.addEventListener('load', onWindowLoad)
window.addEventListener('resize', onWindowResize)

// Window Load
function onWindowLoad() {

	body = document.querySelector('body')

	header = document.querySelector('header')

	pageID = body.id

	Flickity = require('flickity')
	// FlickityTransformer = require('./ft.js')
	FlickityTransformer = require('flickity-transformer')

	if( (('ontouchstart' in window) || (navigator.msMaxTouchPoints > 0)) ) {
		isTouch = true
		body.classList.add('isTouch')
	}

	body.classList.add('progress')

	onWindowResize()

	init()

}

function flickityFix($carousel){

	$carousel.on('dragStart', function(){ $carousel.slider.childNodes.forEach(slide => slide.style.pointerEvents = "none") })

	$carousel.on('dragEnd', function(){ $carousel.slider.childNodes.forEach(slide => slide.style.pointerEvents = "all") })

}

// Init
function init(){

	pagesLoader()

	createSmooth()

	globals()

}

// Window Resize
function onWindowResize(){

	vh = window.innerHeight * 0.01
	vh2 = window.innerHeight * 0.01

	if(isTouch) {

		if(window.innerWidth != lastWindowWidth) { run() }

	} else {

		run()

	}

	function run(){

		body.classList.add('progress')

		setH()

	}

	document.documentElement.style.setProperty('--vh2', `${vh2}px`)

	function setH(){

		document.documentElement.style.setProperty('--vh', `${vh}px`)

		clearTimeout(window.resizedFinished)

		window.resizedFinished = setTimeout(function(){

			body.classList.remove('progress')

		}, 250)

	}

	lastWindowWidth = window.innerWidth

}

// Pages Loader
function pagesLoader(){

	let loader = document.getElementById('loader'),
		tl = gsap.timeline()

	tl

	.to(loader, 0.5, { autoAlpha: 0, ease: 'power3.out', onStart: function(){

		pageScroll()

		disableScroll(false)

	} }, 0.5)

	.fromTo('.hero_set ._ele', 1, { y: window.innerHeight * 0.02, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out', stagger: 0.2 })

	.call(function(){

		loader.remove()

	})

}

// GSAP Smoother
function createSmooth(){

	gsap.set(smoother, { scrollTop: 0 })

	window.scroll(0, 0)

	smoother = ScrollSmoother.create({
		smooth: true,
		ignoreMobileResize: true,
		effects: true,
		smoothTouch: false,
		// normalizeScroll: true
	})

	ScrollTrigger.create({
		onUpdate: pageScroll,
		start: 0,
		end: "max",
	})

	disableScroll(true)

}

// Page Scroll Interactions
function pageScroll(){

	let eleWrap = document.querySelectorAll('._eleWrap')
	let splitWrap = document.querySelectorAll('._splitWrap')

	eleWrap.forEach(function(e, i){

		let $this = e,
			eleY = $this.querySelectorAll('._eleY'),
			eleX = $this.querySelectorAll('._eleX')

		if( ScrollTrigger.isInViewport(e) ) {
			animateEle($this, eleY, eleX)
		}

	})

	splitWrap.forEach(function(e, i){

		let $this = e,
			getWords = $this.querySelectorAll('._splitWords'),
			getLines = $this.querySelectorAll('._splitLines');


		if( ScrollTrigger.isInViewport(e) ) {
			getWords.forEach(function(e, i){
				split($this, e, null, i)
			})
			getLines.forEach(function(e, i){
				split($this, null, e, i)
			})
		}

	})

}

function animateEle($this, eleY, eleX) {

	if( !$this.classList.contains('inview') ) {

		$this.classList.add('inview')

		gsap.set($this, {autoAlpha: 1}, 0)

		if(eleY.length != 0) {
			gsap.set(eleY, { y: window.innerHeight * 0.1, autoAlpha: 0})
			gsap.to(eleY, 1, { y: 0, autoAlpha: 1, ease: 'power3.out', delay: 0.25, stagger: 0.2 })
		}

		if(eleX.length != 0) {
			gsap.set(eleX, { x: window.innerWidth * 0.01, autoAlpha: 0})
			gsap.to(eleX, 1, { x: 0, autoAlpha: 1, ease: 'power3.out', delay: 0.25, stagger: 0.1 })
		}

	}

}

function split($this, getWords, getLines, i) {

	if(getWords && getWords.length != 0) {

		if( !getWords.classList.contains('inview') ) {

			getWords.classList.add('inview')

			gsap.set(getWords, {autoAlpha: 1}, 0)

			let splitWords = new SplitText(getWords, {type:"words", wordsClass:"SplitClass"});

			if(getWords.classList.contains('dirX')) {

				gsap.set(splitWords.words, { x: 30, autoAlpha: 0})
				gsap.to(splitWords.words, 1, { x: 0, autoAlpha: 1, ease: 'power3.out', stagger: 0.1, delay: 0.25, onComplete: function(){
					window.addEventListener('resize', function(){
						if(!getWords.classList.contains('no_revert')) { splitWords.revert() }	
					})
				} })

			} else {
				gsap.set(splitWords.words, { y: '100%', autoAlpha: 0})
				gsap.to(splitWords.words, 1, { y: 0, autoAlpha: 1, ease: 'power3.out', stagger: 0.1, delay: 0.25, onComplete: function(){
					window.addEventListener('resize', function(){
						if(!getWords.classList.contains('no_revert')) { splitWords.revert() }	
					})
				} })
			}

		}

	}

	if(getLines && getLines.length != 0) {

		if( !getLines.classList.contains('inview') ) {

			getLines.classList.add('inview')

			if(getLines && getLines.length != 0) {

				gsap.set(getLines, {autoAlpha: 1})
				let splitLines1 = new SplitText(getLines, {type:"lines", linesClass:"SplitClass"});
				let splitLines2 = new SplitText(getLines, {type:"lines", linesClass:"SplitWrap"});
				gsap.set(splitLines1.lines, { y: '100%'})
				gsap.to(splitLines1.lines, 1, { y: 0, autoAlpha: 1, ease: 'power3.out', stagger: 0.2, delay: 0.25, onComplete: function(){
					if(!$this.classList.contains('no_revert')) {
						window.addEventListener('resize', function(){
							splitLines1.revert()
						})
					}
				} })

			}

		}

	}

}

// Disable / Enable Page Scroll
function disableScroll(val){

	body.style.overflow = val == true ? 'hidden' : 'auto'

	if(smoother) { smoother.paused(val) }

}

// Global Functions
function globals(){

	// Srcoll to
	let scrollEle = document.querySelectorAll('.scrollTo')
	let facts = document.querySelectorAll('.odometer')

	facts.forEach(function(e){

		if(!e.classList.contains('paused')) {

			ScrollTrigger.create({
				id: 'animation-',
				invalidateOnRefresh: true,
				trigger: e,
				start: '0% 100%',
				onEnter: function(){
					e.innerHTML = e.dataset.counter
				},
				scrub: 1,
				defaults: { ease: 'none' },
			})

		}

	})

	scrollEle.forEach(e => {
		e.addEventListener('click', () => {
			let id = e.dataset.scroll,
				speed = 2,
				offset = id === 'end' 
				? document.body.scrollHeight - window.innerHeight
				: id 
				? document.getElementById(id).getBoundingClientRect().top + window.pageYOffset 
				: 0;

			if(e.dataset.direct) {

				gsap.set(smoother, { scrollTop: offset + 2 });

			} else {

				gsap.to(smoother, {
					scrollTop: offset + 2,
					duration: speed,
					ease: 'power3.inOut'
				});

			}
		});
	});

	// Sticky Content
	let sticky = document.querySelectorAll('._sticky_wrap')

	ScrollTrigger.matchMedia({

		"(min-width: 601px)": function() {

			sticky.forEach(function(e, i){

				let stickyTarget = e.querySelector('._sticky');

				ScrollTrigger.create({
					id: 't-' + i,
					invalidateOnRefresh: true,
					trigger: stickyTarget,
					start: '0% 0%',
					end: () => `+=${ e.offsetHeight - stickyTarget.offsetHeight }`,
					pin: true,
					pinSpacing: false,
				})

			})

		},

		"(max-width: 600px)": function() {

			sticky.forEach(function(e, i){

				if( ScrollTrigger.getById("t-"+i) ) { ScrollTrigger.getById("t-"+i).kill(true) }

			})

		}

	})
	// Magnet
	const magnetElements = document.querySelectorAll('.magnet')
	new MagnetClass(magnetElements)

	// Interactive Labels
	const interactiveLabels = document.querySelectorAll('.interactive_label')
	new InteractiveLabelsClass(interactiveLabels)

	appendImgs()

	heroRails()

	hero()

	charts()

	score()

	dashboard()

	yara()

	revenue()

	performance()

	human()

	steps()

	lines()

	usecases()

	customerInsights()

	footer()

}

// Footer
function footer() {

	const svg = document.getElementById("footerSvg");
	const canvas = document.getElementById("footerCanvas");
	if (!svg || !canvas) return;

	const ctx = canvas.getContext("2d");

	const TRAILS_PER_PATH = 1;
	const MIN_SPEED = 90;
	const MAX_SPEED = 120;
	const TRAIL_LENGTH = 80;
	const LINE_WIDTH = 1;
	const SAMPLE_STEP = 4;

	let trails = [];
	let lastTime = null;
	let frameId = null;
	let isActive = false;

	const pathDataMap = new Map();

	function initCanvasSize() {
		const vb = svg.viewBox.baseVal;
		canvas.width = vb.width;
		canvas.height = vb.height;
		const bbox = svg.getBoundingClientRect();
		canvas.style.width = bbox.width + "px";
		canvas.style.height = bbox.height + "px";
	}

	function samplePath(path) {
		if (pathDataMap.has(path)) return pathDataMap.get(path);
		const length = path.getTotalLength();
		const sampleCount = Math.max(Math.round(length / SAMPLE_STEP), 50);
		const samples = [];
		for (let i = 0; i < sampleCount; i++) {
			const ratio = i / (sampleCount - 1);
			const pt = path.getPointAtLength(ratio * length);
			samples.push({ x: pt.x, y: pt.y });
		}
		const data = { length, samples };
		pathDataMap.set(path, data);
		return data;
	}

	function getPointAt(data, d) {
		const { length, samples } = data;
		const t = (d / length) * (samples.length - 1);
		const i0 = Math.floor(t);
		const i1 = Math.min(samples.length - 1, i0 + 1);
		const f = t - i0;
		const p0 = samples[i0];
		const p1 = samples[i1];
		return {
			x: p0.x + (p1.x - p0.x) * f,
			y: p0.y + (p1.y - p0.y) * f
		};
	}

	function createTrails() {
		const pathEls = Array.from(svg.querySelectorAll("path.trail-path"));
		trails = [];
		pathEls.forEach((path) => {
			const data = samplePath(path);
			const length = data.length;
			for (let i = 0; i < TRAILS_PER_PATH; i++) {
				trails.push({
					path,
					data,
					length,
					head: (length * i) / TRAILS_PER_PATH,
					speed: MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED)
				});
			}
		});
	}

	function drawTrail(trail) {
		const { data, length, head } = trail;
		const tailLength = TRAIL_LENGTH;
		const steps = 30;
		const stepDist = tailLength / steps;

		ctx.lineWidth = LINE_WIDTH;
		ctx.lineJoin = "round";
		ctx.lineCap = "round";

		for (let i = steps; i >= 0; i--) {
			const alpha = 0.5 * (1 - i / steps);
			if (alpha <= 0) continue;
			ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
			const d1 = (head - i * stepDist + length) % length;
			const d2 = (head - (i + 1) * stepDist + length) % length;
			const p1 = getPointAt(data, d1);
			const p2 = getPointAt(data, d2);
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
		}
	}

	function render(timestamp) {
		if (!isActive) {
			frameId = null;
			return;
		}
		if (!lastTime) lastTime = timestamp;
		const dt = (timestamp - lastTime) / 1000;
		lastTime = timestamp;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		trails.forEach((trail) => {
			trail.head = (trail.head + trail.speed * dt) % trail.length;
			drawTrail(trail);
		});
		frameId = requestAnimationFrame(render);
	}

	function start() {
		if (isActive) return;
		isActive = true;
		lastTime = null;
		if (!frameId) frameId = requestAnimationFrame(render);
	}

	function stop() {
		isActive = false;
		if (frameId) {
			cancelAnimationFrame(frameId);
			frameId = null;
		}
	}

	function setupObserver() {
		const target = svg.parentElement || svg;
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.target === target) {
						if (entry.isIntersecting) start();
						else stop();
					}
				});
			},
			{ threshold: 0.1 }
		);
		observer.observe(target);
	}

	function init() {
		initCanvasSize();
		createTrails();
		setupObserver();
	}

	if (
		document.readyState === "complete" ||
		document.readyState === "interactive"
	) {
		init();
	} else {
		document.addEventListener("DOMContentLoaded", init);
	}

	window.addEventListener("resize", () => {
		initCanvasSize();
	});

}

// Landing
function heroRails(){

	const BLOCK_BASE_DURATION = 2;
	const BLOCK_MAX_TRAIL = 20;

	class BlockBorderTrail {

		constructor(wrapper) {
			this.wrapper = wrapper;
			this.parent = wrapper.closest('.hero_block') || wrapper.parentElement;

			if (!this.parent) {
				console.warn('BlockBorderTrail: no valid parent found for', wrapper);
				return;
			}

			this.color = wrapper.dataset.color || '#ffffff';
			this.duration = BLOCK_BASE_DURATION;
			this.speed = 0;

			this.canvas = document.createElement('canvas');
			this.canvas.className = 'block-border-canvas';
			this.wrapper.appendChild(this.canvas);
			this.ctx = this.canvas.getContext('2d');

			this.path2d = null;
			this.svgPath = null;
			this.totalLength = 0;
			this.halfLength = 0;
			this.headDist = 0;
			this.trail = [];
			this.scale = 1;

			this.isVisible = false;
			this.resize = this.resize.bind(this);

			this.resize();

			if (this.parent && window.ResizeObserver) {
				this.ro = new ResizeObserver(() => this.resize());
				this.ro.observe(this.parent);
			}
		}

		buildPath(width, height, radius) {

			const inset = 0.5;
			const r = Math.max(0, Math.min(radius, width / 2, height / 2));

			const w = width - inset * 2;
			const h = height - inset * 2;
			const x0 = inset;
			const y0 = inset;

			const x1 = x0 + w;
			const y1 = y0 + h;

			const rX = Math.min(r, w / 2);
			const rY = Math.min(r, h / 2);

			const d = [
				`M ${x0 + rX} ${y0}`,
				`H ${x1 - rX}`,
				`A ${rX} ${rY} 0 0 1 ${x1} ${y0 + rY}`,
				`V ${y1 - rY}`,
				`A ${rX} ${rY} 0 0 1 ${x1 - rX} ${y1}`,
				`H ${x0 + rX}`,
				`A ${rX} ${rY} 0 0 1 ${x0} ${y1 - rY}`,
				`V ${y0 + rY}`,
				`A ${rX} ${rY} 0 0 1 ${x0 + rX} ${y0}`,
				`Z`
			].join(' ');

			this.path2d = new Path2D(d);

			this.svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
			this.svgPath.setAttribute('d', d);
			this.totalLength = this.svgPath.getTotalLength();
			this.halfLength = this.totalLength * 0.5;

			this.speed = this.totalLength / this.duration;

			this.headDist = 0;
			this.trail.length = 0;
		}

		resize() {
			const dpr = window.devicePixelRatio || 1;

			const cssWidth = this.wrapper.clientWidth || this.parent.clientWidth || 200;
			const cssHeight = this.wrapper.clientHeight || this.parent.clientHeight || 100;

			this.canvas.width = cssWidth * dpr;
			this.canvas.height = cssHeight * dpr;
			this.canvas.style.width = cssWidth + 'px';
			this.canvas.style.height = cssHeight + 'px';

			this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			const style = getComputedStyle(this.parent);
			const brStr = style.borderTopLeftRadius || '0px';
			const radius = parseFloat(brStr) || 0;

			this.buildPath(cssWidth, cssHeight, radius);
		}

		drawBaseLine() {
			const ctx = this.ctx;
			if (!this.path2d) return;

			ctx.lineWidth = 1;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.strokeStyle = 'rgba(255, 255, 255, 0)';
			ctx.globalAlpha = 1;
			ctx.stroke(this.path2d);
		}

		drawTrail() {
			const ctx = this.ctx;
			const trail = this.trail;
			const n = trail.length;
			if (n < 2) return;

			ctx.lineWidth = 1;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.strokeStyle = this.color;

			for (let i = 0; i < n - 1; i++) {
				const p1 = trail[i];
				const p2 = trail[i + 1];

				const delta = Math.abs(p2.d - p1.d);
				if (delta > this.halfLength) continue;

				const t = i / (n - 1);
				const alpha = t;

				ctx.globalAlpha = alpha;
				ctx.beginPath();
				ctx.moveTo(p1.x, p1.y);
				ctx.lineTo(p2.x, p2.y);
				ctx.stroke();
			}

			ctx.globalAlpha = 1;
		}

		draw(dt) {
			if (!this.isVisible || !this.path2d) return;

			const prev = this.headDist;

			const step = this.speed * dt;
			let next = prev + step;

			// wrap
			if (next < 0) {
				next += this.totalLength;
			} else if (next >= this.totalLength) {
				next -= this.totalLength;
			}

			const absStep = Math.abs(step);
			const baseStep = Math.max(0.0001, this.speed / 60);

			let segments = Math.round(absStep / baseStep) + 1;
			if (segments < 2) segments = 2;
			if (segments > 3) segments = 3;

			for (let i = 1; i <= segments; i++) {
				const t = i / segments;
				let d = prev + step * t;

				if (d < 0) d += this.totalLength;
				else if (d >= this.totalLength) d -= this.totalLength;

				const pt = this.svgPath.getPointAtLength(d);

				this.trail.push({
					x: pt.x,
					y: pt.y,
					d: d
				});
			}

			const overflow = this.trail.length - BLOCK_MAX_TRAIL;
			if (overflow > 0) {
				this.trail.splice(0, overflow);
			}

			this.headDist = next;

			const ctx = this.ctx;
			ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

			ctx.save();
			this.drawBaseLine();
			this.drawTrail();
			ctx.restore();
		}
	}

	const blockInstances = [];
	const blockMap = new Map();

	document.querySelectorAll('.block_canvas').forEach(wrapper => {
		const inst = new BlockBorderTrail(wrapper);
		blockInstances.push(inst);
		blockMap.set(wrapper, inst);
	});

	function onBlockResize() {
		blockInstances.forEach(inst => inst.resize());
	}
	window.addEventListener('resize', onBlockResize);

	let blockRafId = null;
	let blockLastTime = null;
	let blockActiveCount = 0;

	function blockLoop(time) {
		blockRafId = requestAnimationFrame(blockLoop);

		if (blockLastTime == null) {
			blockLastTime = time;
			return;
		}

		const dt = (time - blockLastTime) / 1000;
		blockLastTime = time;

		blockInstances.forEach(inst => inst.draw(dt));
	}

	function startBlockLoop() {
		if (blockRafId == null) {
			blockLastTime = null;
			blockRafId = requestAnimationFrame(blockLoop);
		}
	}

	function stopBlockLoop() {
		if (blockRafId != null) {
			cancelAnimationFrame(blockRafId);
			blockRafId = null;
		}
		blockLastTime = null;
	}

	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver((entries) => {
			entries.forEach(entry => {
				const inst = blockMap.get(entry.target);
				if (!inst) return;

				if (entry.isIntersecting) {
					if (!inst.isVisible) {
						inst.isVisible = true;
						blockActiveCount++;
					}
				} else {
					if (inst.isVisible) {
						inst.isVisible = false;
						blockActiveCount--;
					}
				}

				if (blockActiveCount > 0) {
					startBlockLoop();
				} else {
					stopBlockLoop();
				}
			});
		}, {
			root: null,
			threshold: 0
		});

		document.querySelectorAll('.block_canvas').forEach(w => observer.observe(w));

	} else {

		requestAnimationFrame(blockLoop);

	}

}

function hero(){

	let tl1,
		tl2,
		tl3,
		tl4,
		tl5,
		statsUpdate,
		getLastWindowWidth = window.innerWidth,
		messages = document.querySelectorAll('.hero_chat_box .resp_msg_set'),
		textBox = document.querySelector('.hc_bottom .msg_box > span'),
		chatBox = document.querySelector('.hero_chat_set'),
		canvas = document.querySelector('.hero_canvas_set')

	function build(){

		if(tl1) {tl1.kill()}
		if(tl2) {tl2.kill()}
		if(tl3) {tl3.kill()}
		if(tl4) {tl4.kill()}
		if(tl5) {tl5.kill()}

		tl1 = new gsap.timeline({ paused: true })
		tl2 = new gsap.timeline({ paused: true })
		tl3 = new gsap.timeline({ paused: true })
		tl4 = new gsap.timeline({ paused: true })
		tl5 = new gsap.timeline({ paused: true })

		tl1

		.set(textBox, { text: ' ' }, 0)

		.to(textBox, 1, { text : messages[0].querySelector('span').innerHTML }, 0)

		.set(textBox, { text: textBox.dataset.default }, 1.5)

		.fromTo(messages[0], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 1.5)

		.set('#hero-yara-1 .typing_set', { autoAlpha: 1 }, 2)

		.call(function(){

			animateBox('customer-status', function() {

				animateBox('api-call', function() {

					updateBox(getStrategy.dataset.default, getApplying.dataset.default, function() {

						tl2.restart()

						resetCanvas()

					})

				})

			})

		})

		.fromTo('#hero-yara-1', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 2)


		tl2

		.to('#hero-yara-1 .typing_set', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 0)

		.fromTo('#hero-yara-1 .msg_b', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 0)

		.to(textBox, 1, { text : messages[2].querySelector('span').innerHTML }, 1)

		.set(textBox, { text: ' ' })

		.fromTo(messages[2], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })

		.to(textBox, 1, { text : messages[3].querySelector('span').innerHTML })

		.set(textBox, { text: ' ' })

		.fromTo(messages[3], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })

		.to(textBox, 1, { text : messages[4].querySelector('span').innerHTML })

		.set(textBox, { text: textBox.dataset.default })

		.fromTo(messages[4], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })

		.set('#hero-yara-2 .typing_set', { autoAlpha: 1 }, '+=0.5')

		.call(function(){

			animateBox('customer-personality', function() {

				animateBox('pain-point', function() {

					updateBox(getStrategy.dataset.a, getApplying.dataset.a, function() {

						tl3.restart()

						resetCanvas()

					})

				})

			})

		})

		.fromTo('#hero-yara-2', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })


		tl3

		.to('.hero_chat_box', 0.5, { y: function(){ return window.innerWidth > 600 ? 0 : '-45%' }, ease: 'power3.out' }, 0)

		.to('#hero-yara-2 .typing_set', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 0)

		.fromTo('#hero-yara-2 .msg_b', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 0)

		.to('.hero_chat_box', 0.5, { y: function(){ return window.innerWidth > 600 ? '-32%' : '-69%' }, ease: 'power3.out' }, 0)

		.to(textBox, 1, { text : messages[6].querySelector('span').innerHTML }, 1)

		.set(textBox, { text: textBox.dataset.default })

		.fromTo(messages[6], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 2)

		.call(function(){

			animateBox('lead-qualification', function() {

				animateBox('upsell-opportunity', function() {

					updateBox(getStrategy.dataset.b, getApplying.dataset.b, function() {

						tl4.restart()

						resetCanvas()

					})

				})

			})

		})

		.set('#hero-yara-3 .typing_set', { autoAlpha: 1 }, 2.5)

		.fromTo('#hero-yara-3', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' }, 2.5)


		tl4

		.to('#hero-yara-3 .typing_set', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 0)

		.fromTo('#hero-yara-3 .msg_b', 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })

		.to(textBox, 1, { text : messages[8].querySelector('span').innerHTML }, 1)

		.set(textBox, { text: textBox.dataset.default })

		.fromTo(messages[8], 0.5, { y: function(){ return window.innerHeight * 0.01 } , autoAlpha: 0 }, { y: '0%', autoAlpha: 1, ease: 'power3.out' })

		.call(function(){

			animateBox('feedback-system', function() {

				tl5.restart()

			})

		})


		tl5

		.to('.hero_chat_box', 1, { autoAlpha: 0, ease: 'power3.out' })

		.set(messages, { autoAlpha: 0 })

		.set('.hero_chat_box .typing_set', { autoAlpha: 1 })

		.set('.hero_chat_box', { y: 0, autoAlpha: 1 })

		.call(function(){

			resetCanvas()

		})

		.to({}, { duration: 2 })

		.call(function(){

			build()

			tl1.restart()

		})

	}


	function resetCanvas(isCSS) {

		if(isCSS) {

			gsap.set('.hero_canvas', { scale: function(){ return window.innerWidth > 600 ? 1 : 0.45 }, x: 0, y: 0 })
			gsap.set('.hero_set .section_wrap', { y: 0 })

		} else {

			gsap.to('.hero_canvas', 1, { scale: function(){ return window.innerWidth > 600 ? 1 : 0.45 }, x: 0, y: 0, ease: 'power3.out' })
			gsap.to('.hero_set .section_wrap', 1, { y: 0, ease: 'power3.inOut' })

		}

	}

	function updateBox(strategy, applying, onKill) {

		gsap.set([getStrategy, getApplying], { text: '...' })
		gsap.to(getStrategy, 1, { text : strategy, ease: 'none' })
		gsap.to(getApplying, 1, { text : applying, ease: 'none', delay: 1, onComplete: function(){

			if (typeof onKill === 'function') {
				onKill()
			}

		} })

		animateBox('psychology-engine')

	}

	function animateBox(id, onKill) {

		let target = document.getElementById(id),
			ele = target.querySelectorAll('._txt')

		gsap.set(chatBox, { height: chatBox.offsetHeight })

		ele.forEach(function(e, i){

			let txt = e.innerHTML

			gsap.set(e, { text: txt })

			let tl = gsap.timeline()

			tl

			.set(e, { height: e.offsetHeight })

			.set(e, { text: '...' })

			.to(e, {
				duration: 1.5,
				text: txt,
				delay: i * 0.05,
				ease: 'none'
			})

			.set(e, { height: 'auto' })

			.call(function(){


				if(i == ele.length - 1 ) {

					kill(target, onKill)

				}

			})

		})

		target.classList.add('active')

		gsap.to('.hero_set .section_wrap', 1, { y: function(){ return window.innerWidth > 600 ? 0 : '-28%' }, ease: 'power3.out' })

		if(id == 'feedback-system' || id == 'customer-status' || id == 'psychology-engine' || id == 'upsell-opportunity') {

			gsap.to('.hero_canvas', 1, { scale: function(){ return window.innerWidth > 600 ? 1 : 0.7 }, x: function(){ return window.innerWidth > 600 ? 0 : '24%' }, ease: 'power3.out' })

		} else {

			gsap.to('.hero_canvas', 1, { scale: function(){ return window.innerWidth > 600 ? 1 : 0.7 }, x: function(){ return window.innerWidth > 600 ? 0 : '-24%' }, ease: 'power3.out' })

		}

		if(id == 'feedback-system') {

			animateGraph(target, onKill)

		} else {

			if(ele.length == 0 ) {
				let timeout = setTimeout(function(){
					if(timeout) { clearTimeout(timeout) }
					kill(target, onKill)
				}, 2000)
			}

		}

	}

	function kill(target, onKill) {

		target.classList.remove('active')

		gsap.set(chatBox, { height: '100%' })

		if (typeof onKill === 'function') {
			onKill()
		}

	}

	function animateGraph(target, onKill){

		let graphs = document.querySelectorAll('.graph')

		graphs.forEach(function(graph, i){


			let paths = splitPaths(graph);
			let duration = 3,
			distance = 0,

			tl = gsap.timeline();

			paths.forEach(segment => distance += segment.getTotalLength());

			paths.forEach(segment => {
				tl.from(segment, {
					drawSVG: 0,
					delay: i * 0.1,
					ease: "power3.inOut",
					duration: duration * (segment.getTotalLength() / distance)
				})
				.call(function(){

					kill(target, onKill)

				})

			})

			function splitPaths(paths) {
				let toSplit = gsap.utils.toArray(paths),
				newPaths = [];
				if (toSplit.length > 1) {
					toSplit.forEach(path => newPaths.push(...splitPaths(path)));
				} else {
					let path = toSplit[0],
						rawPath = MotionPathPlugin.getRawPath(path),
						parent = path.parentNode,
						attributes = [].slice.call(path.attributes);

					newPaths = rawPath.map(segment => {
					
						let newPath = document.createElementNS("http://www.w3.org/2000/svg", "path"),

						i = attributes.length;

						while (i--) {
							newPath.setAttributeNS(null, attributes[i].nodeName, attributes[i].nodeValue);
						}

						newPath.setAttributeNS(null, "d", "M" + segment[0] + "," + segment[1] + "C" + segment.slice(2).join(",") + (segment.closed ? "z" : ""));

						parent.insertBefore(newPath, path);

						return newPath;

					});

					parent.removeChild(path);

				}

				return newPaths;
			}


		})

	}

	window.addEventListener('resize', function(){

		if(window.innerWidth != getLastWindowWidth) {

			gsap.set(chatBox, { height: '100%' })

			resetCanvas(true)

		}

		getLastWindowWidth = window.innerWidth

	})

	ScrollTrigger.create({
		onUpdate: function(){
			if(!statsUpdate) {
				if(window.pageYOffset > 40) {
					tl1.play()
					statsUpdate = true
				}
			}
		},
		start: 0,
		end: "max",
	})

	build()

}

function usecases(){

	let wrapper = document.getElementById('usecases'),
		shapes = document.querySelectorAll('.usecases_shape_set'),
		tl = new gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1 }),
		values = { a: 0, b: 0, c: 0, d: 0, e: 0 }
	tl

	.call(function(){

		shapes.forEach(function(e) { e.classList.remove('active') })

	}, 0)

	.fromTo(values, 1.8, { a: 0 }, { a: 1, ease: 'linear', onStart: function(){ lineGroups[12].play() } }, 0) 
	.call(function(){
		shapes[2].classList.add('active')
	})

	.fromTo(values, 1.6, { b: 0 }, { b: 1, ease: 'linear', onStart: function(){ lineGroups[11].play() } }, 1) 
	.fromTo(values, 1.6, { c: 0 }, { c: 1, ease: 'linear', onStart: function(){ lineGroups[13].play() } }, 1) 
	.call(function(){
		shapes[1].classList.add('active')
		shapes[3].classList.add('active')
	})

	.fromTo(values, 1.6, { d: 0 }, { d: 1, ease: 'linear', onStart: function(){ lineGroups[10].play() } }, 2) 
	.fromTo(values, 1.6, { e: 0 }, { e: 1, ease: 'linear', onStart: function(){ lineGroups[14].play() } }, 2) 
	.call(function(){
		shapes[0].classList.add('active')
		shapes[4].classList.add('active')
	})

	const observer = new InViewportObserver(wrapper, (inView, entry) => {
		if (inView) {
			tl.restart()
		} else {
			tl.pause()
		}
	})

}

function steps(){

	let stepsPin = document.querySelector('.steps_pin'),
		stepsWrap = document.querySelector('.steps_wrap'),
		cards = document.querySelectorAll('.step_plan_card'),
		listItems = document.querySelectorAll('.steps_list li'),
		clickTL,
		typeClick,
		canClick,
		tlA,
		tlB,
		tlC

	function build() {

		if( ScrollTrigger.getById("stepsPin") ) { ScrollTrigger.getById("stepsPin").kill(true) }
		if( ScrollTrigger.getById("t-a") ) { ScrollTrigger.getById("t-a").kill(true) }
		if( ScrollTrigger.getById("t-b") ) { ScrollTrigger.getById("t-b").kill(true) }
		if( ScrollTrigger.getById("t-c") ) { ScrollTrigger.getById("t-c").kill(true) }
		if(tlA) { tlA.kill() }
		if(tlB) { tlB.kill() }
		if(tlC) { tlC.kill() }

		if(window.innerWidth > 600) {

			typeClick = false

			listItems.forEach(li => li.classList.remove('active') )

			tlA = new gsap.timeline({ paused: true })
			tlB = new gsap.timeline({ paused: true })
			tlC = new gsap.timeline({ paused: true })

			tlA

			.fromTo('.step_plan_line span', 0.5, { scaleX: 0 }, { scaleX: 1, stagger: 0.05, delay: 0.5, ease: 'power3.out' })


			tlB

			.fromTo('.step_plan_set', 0.5, { y: 0, autoAlpha: 1 }, { y: window.innerHeight * -0.1, autoAlpha: 0, ease: 'power3.in' }, 0)

			.fromTo('.onboarding_set', 0.5, { y: window.innerHeight * 0.1, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 0.5)

			.fromTo('.onboarding_set ._ele', 0.5, { y: window.innerHeight * 0.025, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.025, ease: 'power3.out' }, 0.5)


			tlC

			.fromTo('.onboarding_card', 0.5, { y: 0, autoAlpha: 1 }, { y: window.innerHeight * -0.1, autoAlpha: 0, ease: 'power3.in' }, 0)

			.fromTo('.chat_card_set', 0.5, { y: window.innerHeight * 0.1, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 0.5)

			gsap.timeline({
				scrollTrigger: {
					id: 'stepsPin',
					trigger: stepsWrap,
					start: '0% 0%',
					end: () => `+=${stepsWrap.offsetHeight * 3}`,
					scrub: 1,
					pin: true,
					pinSpacing: true,
					invalidateOnRefresh: true
				},
				defaults:{ ease:'none' }
			})

			.fromTo('.steps_progress', { y: '-100%' }, { y: 0 }, 0)

			gsap.timeline({
				scrollTrigger: {
					invalidateOnRefresh: true,
					id: 't-a',
					trigger: '#triggerA',
					start: '0% 50%',
					end: '100% 0%',
					onEnter: function(){
						tlA.restart()
						listItems.forEach(li => li.classList.remove('active') )
						listItems[0].classList.add('active')
					},
					scrub: 1,
				},
				defaults:{ ease:'none' }
			})

			.to(cards[1], 1, { x: '-40%', scale: 0.8, zIndex: 99 }, 0)

			.to(cards[0], 1, { x: '40%', scale: 0.8, zIndex: 99 }, 0)

			.to(cards[2], 1, { x: '0%', scale: 1, zIndex: 199 }, 0)


			.to(cards[2], 1, { x: '-40%', scale: 0.8, zIndex: 99 }, 1.5)

			.to(cards[1], 1, { x: '40%', scale: 0.8, zIndex: 99 }, 1.5)

			.to(cards[0], 1, { x: '0%', scale: 1, zIndex: 199 }, 1.5)


			ScrollTrigger.create({
				invalidateOnRefresh: true,
				id: 't-b',
				trigger: '#triggerB',
				start: '0% 0%',
				end: '100% 100%',
				onEnter: function(){
					tlB.play()
					listItems.forEach(li => li.classList.remove('active') )
					listItems[1].classList.add('active')
				},
				onLeaveBack: function(){
					tlB.reverse()
					listItems.forEach(li => li.classList.remove('active') )
					listItems[0].classList.add('active')
				},
				scrub: 1,
			})

			ScrollTrigger.create({
				invalidateOnRefresh: true,
				id: 't-c',
				trigger: '#triggerC',
				start: '0% 0%',
				end: '100% 100%',
				onEnter: function(){
					tlC.play()
					gsap.fromTo('.chat_card_line i', 0.5, { scaleX: 0 }, { scaleX: 1, stagger: 0.05, delay: 0.5, overwrite: true, ease: 'power3.out' })
					listItems.forEach(li => li.classList.remove('active') )
					listItems[2].classList.add('active')
				},
				onLeaveBack: function(){
					tlC.reverse()
					listItems.forEach(li => li.classList.remove('active') )
					listItems[1].classList.add('active')
				},
				scrub: 1,
			})

		} else {

			canClick = true
			typeClick = true

			gsap.set('.step_plan_line span', { scaleX: 1 })

			gsap.set('.onboarding_set ._ele', { y: 0 })

			gsap.set('.steps_progress', { y: '-80%' }, 0)

			listItems.forEach(function(list){

				list.addEventListener('click', function(){

					if(typeClick) {

						if(!list.classList.contains('active') && canClick) {

							let id = list.dataset.id

							listItems.forEach(li => li.classList.remove('active') )

							list.classList.add('active')

							canClick = false

							if(clickTL) { clickTL.kill() }

							clickTL = new gsap.timeline()

							.fromTo('.steps_motion', 0.5, { y: 0, autoAlpha: 1 }, { y: window.innerHeight * -0.1, autoAlpha: 0, ease: 'power3.in' }, 0)

							.call(function(){

								gsap.set('.step_panel', { autoAlpha: 0 })

								gsap.set('#' + id, { y: 0, autoAlpha: 1 })

								if(id == 'steps-a') {

									gsap.fromTo('.step_plan_line span', 0.5, { scaleX: 0 }, { scaleX: 1, stagger: 0.05, delay: 0.25, ease: 'power3.out' })

									gsap.to('.steps_progress', 0.5, { y: '-80%', ease: 'power3.out' }, 0)

								} else if(id == 'steps-b') {

									gsap.set('.onboarding_card', { autoAlpha: 1 })
									gsap.fromTo('.onboarding_set ._ele', 0.5, { y: window.innerHeight * 0.025, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.025, ease: 'power3.out', delay: 0.25 })
									gsap.to('.steps_progress', 0.5, { y: '-50%', ease: 'power3.out' }, 0)

								} else if(id == 'steps-c') {

									gsap.fromTo('.chat_card_line i', 0.5, { scaleX: 0 }, { scaleX: 1, stagger: 0.05, delay: 0.25, ease: 'power3.out' })
									gsap.to('.steps_progress', 0.5, { y: '0%', ease: 'power3.out' }, 0)

								}

							})

							.set('.steps_motion', { y: window.innerHeight * 0.1, autoAlpha: 0 })

							.to('.steps_motion', 0.5, { y: 0, autoAlpha: 1, ease: 'power3.out' })

							.call(function(){

								canClick = true

							})

						}

					}

				})


			})

			listItems[0].click()

		}

	}

	window.addEventListener('resize', build)

	build()

}

function yara() {

	const headDur = 0.5
	const txtDur = 0.5
	const headToTextDelay = 1.5; 
	const holdAfterText   = 0
	const heads = gsap.utils.toArray('[id^="yara_head_"]');
	const wrapper = document.querySelector('.yara_wrap');

	if (!heads.length || !wrapper) return;

	const paths = [];
	const txts  = [];
	const slideCount = heads.length;

	let currentIndex = 0;
	let stepTl;
	let delayedNext;
	let isInView = false;

	heads.forEach(headEl => {
		const idx = headEl.id.match(/\d+$/)[0]
		paths.push(document.querySelector(`#yara_path_${idx}`));
		txts.push(document.querySelector(`#yara_txt_${idx}`));
	});

	gsap.set(heads, { yPercent: 100, autoAlpha: 0 });
	gsap.set(txts,  { yPercent: 100, autoAlpha: 0 });
	gsap.set(paths, { autoAlpha: 0 });

	gsap.set(heads[0], { yPercent: 0, autoAlpha: 1 });
	gsap.set(paths[0], { autoAlpha: 1 });
	gsap.set(txts[0],  { yPercent: 0, autoAlpha: 1 });

	function goToNextSlide() {

		if (!isInView) return;

		const from = currentIndex;
		const to   = (currentIndex + 1) % slideCount;
		currentIndex = to;

		if (delayedNext) delayedNext.kill();
		if (stepTl) stepTl.kill();

		const currentHead = heads[from];
		const nextHead    = heads[to];
		const currentPath = paths[from];
		const nextPath    = paths[to];
		const currentTxt  = txts[from];
		const nextTxt     = txts[to];

		stepTl = gsap.timeline({
			defaults: { ease: "power3.inOut" },
			onComplete() {
				if (isInView) {
					delayedNext = gsap.delayedCall(holdAfterText, goToNextSlide);
				}
			}
		});

		stepTl
			.to(currentHead, { yPercent: -100, autoAlpha: 0, duration: headDur, ease: "power3.in" }, 0)
			.to(currentPath, { autoAlpha: 0, duration: headDur, ease: "power3.in" }, 0)

			.fromTo(nextHead, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: headDur, ease: "power3.out" }, ">")
			.fromTo(nextPath, { autoAlpha: 0 }, { autoAlpha: 1, duration: headDur, ease: "power3.out" }, "<")

			.call(() => {
				lineGroups[0].play();
			}, null, ">")

			.to({}, { duration: 2 })

			.fromTo('#yaraHallow', { autoAlpha: 0.1 }, { autoAlpha: 1, duration: 0.5, ease: "linear" }, ">")
			.to('#yaraHallow', { autoAlpha: 0.1, duration: 0.5, ease: "linear" }, ">")

			.to({}, { duration: 0.5 })

			.to(currentTxt, { yPercent: -100, autoAlpha: 0, duration: txtDur, ease: "power3.in" }, ">")
			.fromTo(nextTxt, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: txtDur, ease: "power3.out" }, ">");
	}

	const observer = new InViewportObserver(wrapper, (inView, entry) => {
		isInView = inView;

		if (inView) {
			if (!stepTl) {
				goToNextSlide();
			} else {
				stepTl.play();
				if (delayedNext) delayedNext.play();
			}
		} else {
			if (stepTl) stepTl.pause();
			if (delayedNext) delayedNext.pause();
		}
	});

}

function performance(){

	let wrapper = document.getElementById('performance'),
		boltA = document.getElementById('boltA'),
		boltB = document.getElementById('boltB'),
		sides = document.querySelectorAll('.smart_motion_side'),
		txtA = wrapper.querySelector('.txtA'),
		txtB = wrapper.querySelector('.txtB'),
		txtC = wrapper.querySelector('.txtC'),
		scan = wrapper.querySelector('.scan_set > span'),
		tl = new gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.5 })
	tl

	.set([txtA, txtB, txtC], { text: '', opacity: 1, autoAlpha: 1 }, 0)

	.call(function(){

		lineGroups[6].pause()
		lineGroups[7].pause()
		lineGroups[8].pause()
		lineGroups[9].pause()

	}, 0)

	.fromTo(boltA, 0.5, { autoAlpha: 0.1 }, { autoAlpha: 1, ease: "power3.out" }, 0)

	.call(function(){

		lineGroups[6].play();

	})

	.to(boltA, 1, { autoAlpha: 0.1, ease: "power3.out" }, 1.5)

	.to([sides[0], '.smart_card_inner'], 1, { autoAlpha: 1, ease: 'power3.out' }, 0.5) 

	.to(txtA, 1, { text: txtA.dataset.text }, 2)

	.fromTo(scan, 2, { y: '101%' }, { y: '-2%', ease: 'power3.out' }, 2) 

	.to(scan, 0.5, { autoAlpha: 0, ease: 'power3.out', onStart: function(){ lineGroups[5].play(); } }, 3) 

	.fromTo(boltA, 0.5, { autoAlpha: 0.1 }, { autoAlpha: 1, ease: "power3.out" }, 4.5)

	.to(boltA, 1, { autoAlpha: 0.1, ease: "power3.out" }, 6)

	.to(sides[1], 1, { autoAlpha: 1, ease: 'power3.out', onStart: function(){ lineGroups[8].play(); } }, 5.5) 

	.to([sides[0], '.smart_card_inner', txtA], 1, { autoAlpha: 0.2, ease: 'power3.out' }, 5.5) 

	.to('.smart_radar_cover', 1, { autoAlpha: 0, ease: 'power3.out' }, 7.5) 

	.fromTo('.ring', 1, { scale: 1, opacity: 1 }, { scale: 2, opacity: 0, ease: 'linear', stagger: 0.3, immediateRender: false }, 7.5) 

	.to(txtB, 1, { text: txtB.dataset.text }, 7.5)

	.call(function(){

		lineGroups[7].play();

	})

	.fromTo(boltA, 0.5, { autoAlpha: 0.1 }, { autoAlpha: 1, ease: "power3.out" }, 11)

	.to(boltA, 1, { autoAlpha: 0.1, ease: "power3.out" }, 12.5)

	.to('.smart_motion_middle', 1, { autoAlpha: 1, ease: 'power3.out', onStart: function(){ lineGroups[9].restart(); } }, 11.5)

	.to(txtC, 1, { text: txtC.dataset.text }, 11.5)


	.to([sides[1], txtB], 1, { autoAlpha: 0.2, ease: 'power3.out' }, 11.5)

	.to('.smart_radar_cover', 1, { autoAlpha: 0.8, ease: 'power3.out' }, 11.5)

	.to(['.smart_motion_middle', txtA, txtB], 1, { autoAlpha: 0, ease: 'power3.out' }, 15)


	const observer = new InViewportObserver(wrapper, (inView, entry) => {
		if (inView) {
			tl.restart()
		} else {
			tl.pause()
		}
	})

}

function revenue() {

	let wrapper = document.getElementById('revenue'),
		activate = document.getElementById('activate'),
		tl = new gsap.timeline({ paused: true })

	tl.fromTo(activate, 0.5, { opacity: 0 }, { opacity: 1, ease: 'power3.out' }) 

	tl.to(activate, 0.5, { opacity: 0, ease: 'power3.out' }) 

	window.glow = function (group) {

		tl.restart()

	}

}

function customerInsights(){

	let wrapper = document.getElementById('insights'),
		scan = wrapper.querySelector('.scan_set > span'),
		tl = new gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2 })

	tl.fromTo(scan, 0.5, { y: '101%' }, { y: 0, ease: 'linear' }) 

	.call(function(){

		lineGroups[2].play();

	})

	.to(scan, 0.5, { y: '-101%', ease: 'linear' }) 

	const observer = new InViewportObserver(wrapper, (inView, entry) => {
		if (inView) {
			tl.restart()
		} else {
			tl.pause()
		}
	})

}

function human(){

	let menuList = document.querySelectorAll('.human_menu li'),
		cols = document.querySelectorAll('.hum_col'),
		tl,
		chatTL,
		canClick = true,
		timeout

	menuList.forEach(function($this){

		$this.addEventListener('click', function(){

			if( !$this.classList.contains('active') && canClick ) {

				if(timeout){ clearTimeout(timeout) }

				let id = $this.dataset.id

				canClick = false

				menuList.forEach(li => li.classList.remove('active') )

				$this.classList.add('active')

				cols.forEach(col => col.classList.remove('active') )

				if(tl){ tl.kill() }

				tl = new gsap.timeline()

				tl

				.to('.human_motion:not(#'+id+')', 0.25, { autoAlpha: 0, ease: 'power3.in' })

				.call(function(){

					if(id == 'culture') {

						cultureFunc()

					} else if( id == 'response' ){

						responseFunc()

					} else if( id == 'listening' ){

						lisFunc()

					} else if( id == 'multimodal' ){

						multimodalFunc()

					}

				})

				.to('#' + id, 0.25, { autoAlpha: 1, ease: 'power3.out', onStart: function(){

					if(id == 'culture') {

						cols[0].classList.add('active')

					} else if( id == 'response' ){

						cols[1].classList.add('active')

					} else if( id == 'listening' ){

						cols[2].classList.add('active')

					} else if( id == 'multimodal' ){

						cols[3].classList.add('active')

					}

				} }, 0.5)

				.call(function(){

					canClick = true

				})

			}

		})

	})

	function formatNumber(value) {

		return Math.floor(value).toLocaleString();

	}

	function cultureFunc(){

	}

	function lisFunc(){

		let textBox = document.querySelector('#listening .msg_box > .label_plus')


		if(chatTL){ chatTL.kill() }

		chatTL = new gsap.timeline({ repeat: -1 })

		chatTL

		.set('#listening .resp_msgs', { y: '60%', autoAlpha: 0 })

		.set('#listening .resp_msg', { autoAlpha: 0 })

		.to(textBox, 1, { text : textBox.dataset.a }, 0)

		.set(textBox, { text: ' ' }, 1)

		.set('#listening .resp_msgs', { autoAlpha: 1 }, 1)

		.fromTo('#user_msg_a', 0.5, { y: '100%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 1)

		.to(textBox, 2, { text : textBox.dataset.b }, 1.25)

		.set(textBox, { text: textBox.dataset.default }, 3.25)

		.fromTo('#user_msg_b', 0.5, { y: '100%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 3.25)

		.to('#listening .resp_msgs', 0.5, { y: '50%', ease: 'power3.out' }, 3.25)


		.to('#listening .resp_msgs', 0.5, { y: '30%', ease: 'power3.out' }, 4)

		.fromTo('#yara_msg_a .typing_set', 0.5, { y: '100%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 4.25)

		.to('#yara_msg_a .typing_set', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 6)

		.to('#listening .resp_msgs', 0.5, { y: '0', ease: 'power3.out' }, 6)

		.to('#yara_msg_a .msg_b', 0.5, { autoAlpha: 1, ease: 'power3.out' }, 6.25)

		.to('#listening .resp_msgs_wrap', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 8)


	}

	function multimodalFunc(){

		let dis = document.querySelectorAll('.mul_disabled'),
			counterObject = { value: 1 },
			endValue = 28,
			displayElement = document.getElementById("getSeconds")

		if(chatTL){ chatTL.kill() }

		if(chatTL){ chatTL.kill() }

		chatTL = new gsap.timeline({ repeat: -1 })

		chatTL

		.to(counterObject, {
			value: endValue,
			ease: "linear",
			onUpdate: function () {
				const formattedValue = Math.floor(counterObject.value).toString().padStart(2, '0');
				displayElement.textContent = formattedValue;
			},
		}, 1)

		.set('.mul_play', { autoAlpha: 0 }, 1)

		.set('.mul_pause', { autoAlpha: 1 }, 1)

		.set('.mul_filled', { width: '0%' }, 1)

		.to('.mul_filled', 1, { width: '100%', ease: 'linear' }, 1)

		.set('.mul_pause', { autoAlpha: 0 }, 2)

		.set('.mul_play', { autoAlpha: 1 }, 2)

		.to({}, { duration: 0.5 })

		.call(function(){

			lineGroups[4].play();

		})

		.fromTo(dis[0], 1, { autoAlpha: 0.8 }, { autoAlpha: 0, ease: 'power3.out' }, 3.5)

		.fromTo(dis[1], 1, { autoAlpha: 0.8 }, { autoAlpha: 0, ease: 'power3.out' }, 5)

		.to(dis, 1, { autoAlpha: 0.8, ease: 'power3.out' })


	}

	function responseFunc(){

		let textBox = document.querySelector('#response .msg_box > .label_plus')

		if(chatTL){ chatTL.kill() }

		chatTL = new gsap.timeline({ repeat: -1 })

		chatTL

		.set('#response .resp_msgs', { y: '60%', autoAlpha: 0 })

		.set('#response .resp_msg', { autoAlpha: 0 })

		.to(textBox, 1, { text : textBox.dataset.message }, 0)

		.set(textBox, { text: textBox.dataset.default }, 1)

		.set('#response .resp_msgs', { autoAlpha: 1 }, 1)

		.fromTo('#response .msg_a', 0.5, { y: '100%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 1)

		.set('#response .resp_msgs', { autoAlpha: 1 }, 1)

		.to('#response .resp_msgs', 0.5, { y: '40%', ease: 'power3.out' }, 1)

		.fromTo('#response .typing_set', 0.5, { y: '100%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out' }, 1.5)

		.to('#response .typing_set', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 4)

		.to('#response .resp_msgs', 0.75, { y: 0, ease: 'power3.out' }, 4.25)

		.to('#response .msg_b', 0.5, { autoAlpha: 1, ease: 'power3.out' }, 4.25)

		.to('#response .resp_msgs_wrap', 0.5, { autoAlpha: 0, ease: 'power3.out' }, 6)


	}

	menuList[0].click()

}

function dashboard(){

	let tl,
		getLastWindowWidth = window.innerWidth,
		containerHead = document.querySelector('.dashboard_wrap .section_head'),
		containerDiv = document.querySelector('.dashboard_target'),
		contentDiv = document.querySelector('.dashboard_scale'),
		dashboardC = document.querySelector('.dashboard_container'),
		dashboardPin = document.querySelector('.dashboard_pin')


	function build() {

		if( ScrollTrigger.getById("dashboardPinA") ) { ScrollTrigger.getById("dashboardPinA").kill(true) }
		if( ScrollTrigger.getById("dashboardPinB") ) { ScrollTrigger.getById("dashboardPinB").kill(true) }
		if( ScrollTrigger.getById("colsTrigger") ) { ScrollTrigger.getById("colsTrigger").kill(true) }
		if( tl ) { tl.kill(true) }

		if(window.innerWidth > 600) {

			tl = new gsap.timeline({ paused: true })

			tl

			.fromTo( '.dashboard_wrap .cols_col', 1, { y: '50%', autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out', stagger: 0.1 }, 0)

			gsap.timeline({
				scrollTrigger: {
					id: 'dashboardPinA',
					trigger: '.dashboard_wrap',
					endTrigger: '.dashboard_container',
					start: '0% 80%',
					end: '0% 0%',
					scrub: 1,
					invalidateOnRefresh: true
				},
				defaults:{ ease:'none' }
			})

			.fromTo( '.dashboard_scale img', 1, { autoAlpha: 0 }, { autoAlpha: 1 }, 0)

			gsap.timeline({
				scrollTrigger: {
					id: 'dashboardPinB',
					trigger: '.dashboard_wrap',
					start: '0% 0%',
					end: () => `+=${document.querySelector(".dashboard_wrap").offsetHeight}`,
					scrub: 1,
					pin: true,
					pinSpacing: true,
					invalidateOnRefresh: true
				},
				defaults:{ ease:'none' }
			})

			.fromTo('.dashboard_y', 1, { y: 0 }, {
				y: function(){

					const h = containerDiv.offsetHeight
					const posY = containerDiv.offsetTop

					return posY - (h/2)

				}

			}, 0)

			.fromTo('.dashboard_scale', 1, { scale: 1, y: 0 }, {

				scale: function(){

					const containerWidth = containerDiv.offsetWidth;
					const containerHeight = containerDiv.offsetHeight;

					const contentWidth = contentDiv.offsetWidth;
					const contentHeight = contentDiv.offsetHeight;

					const scaleX = containerWidth / contentWidth;
					const scaleY = containerHeight / contentHeight;
					const scaleFactor = Math.min(scaleX, scaleY);

					return scaleFactor

				}

			}, 0)

			.fromTo( containerHead, 0.2, { autoAlpha: 0 }, { autoAlpha: 1 }, 0.8)

			ScrollTrigger.create({
				invalidateOnRefresh: true,
				id: 'colsTrigger',
				trigger: '#steps',
				start: '0% 100%',
				end: '100% 100%',
				onEnter: function(){
					tl.play()
				},
				onLeaveBack: function(){
					tl.reverse()
				},
				scrub: 1,
			})

		} else {

			gsap.set( containerHead, { autoAlpha: 1 }, 1)

		}

	}

	window.addEventListener('resize', function(){

		if(window.innerWidth != getLastWindowWidth) {

			build()

		}

		getLastWindowWidth = window.innerWidth

	})

	build()

}

function score(){

	let spacing = 0.1,
		snap = gsap.utils.snap(spacing),
		cardsWrap = document.querySelector('.score_cards'),
		cards = gsap.utils.toArray('.score_box'),
		iteration = 0


	const seamlessLoop = buildSeamlessLoop(cards, spacing);
	const loopDuration = spacing * cards.length;

	let scrub = gsap.to(seamlessLoop, {
		totalTime: 0,
		duration: 0.5,
		ease: "power3",
		paused: true,
		onUpdate: updateActive
	});

	let autoplay = gsap.delayedCall(1.5, autoNext, null, true);

	function autoNext() {
		scrubTo(scrub.vars.totalTime + spacing)
		autoplay.restart(true)
	}

	cardsWrap.addEventListener("mouseenter", () => autoplay.pause())
	cardsWrap.addEventListener("mouseleave", () => autoplay.resume())


	function scrubTo(totalTime) {
		scrub.vars.totalTime = snap(totalTime);
		scrub.invalidate().restart();
	}

	function updateActive() {
		let maxScale = 0.5;
		let activeCard = null;

		cards.forEach(card => {
			const s = gsap.getProperty(card, "scaleX")
			if (s > maxScale) {
				maxScale = s;
				activeCard = card;
			}
		})

		cards.forEach(c => c.classList.remove('active'));
		if (activeCard) activeCard.classList.add('active');
	}

	updateActive();

	function buildSeamlessLoop(items, spacing) {

		let rawSequence = gsap.timeline({ paused: true }),
			seamlessLoop = gsap.timeline({
				paused: true,
				repeat: -1,
				onRepeat() {
				this._time === this._dur && (this._tTime += this._dur - 0.01);
			}
		});

		gsap.set(items, { xPercent: 450, scale: 0.25 });

		items.concat(items).concat(items).concat(items).forEach((item, i) => {

			let tl = gsap.timeline();

			tl.fromTo( item, { scale: 0.25 }, { scale: 1, duration: 0.5, repeat: 1, yoyo: true, ease: "power3.in", immediateRender: false } )

			.fromTo( item, { xPercent: 450 }, { xPercent: -450, duration: 1, ease: "none", immediateRender: false }, 0 );

			rawSequence.add(tl, i * spacing);

		})

		seamlessLoop.fromTo( rawSequence, { time: spacing * items.length }, { time: "+=" + spacing * items.length, duration: spacing * items.length, ease: "none" } )

		return seamlessLoop

	}

}

function lines(){

	const defaultWidth = 200;
	const defaultHeight = 200;

	class AnimatedLine {

		constructor(wrapper) {

			this.wrapper = wrapper;
			this.pathData = wrapper.dataset.d;
			if (!this.pathData) return;

			this.baseWidth = parseFloat(wrapper.dataset.w) || defaultWidth;
			this.baseHeight = parseFloat(wrapper.dataset.h) || defaultHeight;
			this.aspect = this.baseWidth / this.baseHeight;

			this.color = wrapper.dataset.color || '#ffffff';
			this.useGradient = (wrapper.dataset.gradient || 'false').toLowerCase() === 'true';
			this.useWidth = (wrapper.dataset.width || 'false').toLowerCase() === 'true';

			this.duration = parseFloat(wrapper.dataset.duration) || 2;

			this.tailLength = parseFloat(wrapper.dataset.trail) || 50;

			this.respStroke = parseFloat(wrapper.dataset.stroke) || 3;
			this.direction = parseInt(wrapper.dataset.direction || '1', 10) === -1 ? -1 : 1;

			this.startDelay = parseFloat(wrapper.dataset.startdelay || '0') || 0;
			this.delayRemaining = this.startDelay;

			this.canvas = document.createElement('canvas');
			this.canvas.className = 'line-canvas';
			this.wrapper.appendChild(this.canvas);
			this.ctx = this.canvas.getContext('2d');

			this.path2d = new Path2D(this.pathData);
			this.svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
			this.svgPath.setAttribute('d', this.pathData);
			this.totalLength = this.svgPath.getTotalLength();
			this.halfLength = this.totalLength * 0.5;

			this.scale = 1;

			this.headDist = 0;
			this.travel = 0;
			this.trail = [];

			this.speed = this.totalLength / this.duration;

			this.resize = this.resize.bind(this);
			this.resize();
			this.reset();
		}

		resize() {

			const dpr = window.devicePixelRatio || 1;

			let cssWidth, cssHeight;

			if (this.useWidth) {
				cssWidth = this.wrapper.clientWidth || this.baseWidth;
				cssHeight = cssWidth / this.aspect;
				this.scale = cssWidth / this.baseWidth;
			} else {
				cssHeight = this.wrapper.clientHeight || this.baseHeight;
				cssWidth = cssHeight * this.aspect;
				this.scale = cssHeight / this.baseHeight;
			}

			this.canvas.width = cssWidth * dpr;
			this.canvas.height = cssHeight * dpr;
			this.canvas.style.width = cssWidth + 'px';
			this.canvas.style.height = cssHeight + 'px';

			this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			this.reset();
		}

		reset() {

			this.headDist = (this.direction > 0 ? 0 : this.totalLength);

			this.travel = 0;
			this.trail = [];

			this.delayRemaining = this.startDelay;

			const ctx = this.ctx;
			ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

			ctx.save();
			ctx.scale(this.scale, this.scale);
			this.drawBaseLine();
			ctx.restore();
		}

		drawBaseLine() {

			const ctx = this.ctx;
			ctx.lineWidth = window.innerWidth > 600 ? 1 : this.respStroke;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.strokeStyle = '#3f3f46';
			ctx.globalAlpha = 1;
			ctx.stroke(this.path2d);
		}

		drawTrail() {

			const ctx = this.ctx;
			const trail = this.trail;
			const n = trail.length;

			if (n < 2) return;

			ctx.lineWidth = 1;
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			ctx.strokeStyle = this.color;

			for (let i = 0; i < n - 1; i++) {

				const p1 = trail[i];
				const p2 = trail[i + 1];

				const deltaD = Math.abs(p2.d - p1.d);
				if (deltaD > this.halfLength) continue;

				let alpha;
				if (this.useGradient) {
					const t = i / (n - 1);
					alpha = t;
				} else {
					alpha = 1;
				}

				ctx.globalAlpha = alpha;
				ctx.beginPath();
				ctx.moveTo(p1.x, p1.y);
				ctx.lineTo(p2.x, p2.y);
				ctx.stroke();
			}

			ctx.globalAlpha = 1;
		}

		draw(dt, loop) {

			if (this.delayRemaining > 0) {
				this.delayRemaining -= dt;
				if (this.delayRemaining > 0) {
					const ctx = this.ctx;
					ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
					ctx.save();
					ctx.scale(this.scale, this.scale);
					this.drawBaseLine();
					ctx.restore();
					return { wrapped: false, finished: false };
				}
				this.delayRemaining = 0;
			}

			const prev = this.headDist;

			const step = this.speed * this.direction * dt;
			let rawNext = prev + step;
			let wrapped = false;
			let finished = false;

			if (loop) {
				if (rawNext < 0 || rawNext >= this.totalLength) {
					wrapped = true;
				}
				let next = rawNext % this.totalLength;
				if (next < 0) next += this.totalLength;
				this.headDist = next;
			} else {
				this.headDist = rawNext;
			}

			const absStep = Math.abs(step);
			const idealSegLength = this.totalLength / 200;
			let segments = Math.max(1, Math.round(absStep / idealSegLength));
			if (segments < 2) segments = 2;
			if (segments > 6) segments = 6;

			const segStep = step / segments;
			const segDist = Math.abs(segStep);
			let travel = this.travel;

			for (let i = 1; i <= segments; i++) {

				let d = prev + segStep * i;

				if (loop) {
					d = d % this.totalLength;
					if (d < 0) d += this.totalLength;
				} else {
					if (d < 0 || d > this.totalLength) {
						travel += segDist;
						continue;
					}
				}

				const pt = this.svgPath.getPointAtLength(d);
				travel += segDist;

				this.trail.push({
					x: pt.x,
					y: pt.y,
					d: d,
					travel: travel
				});
			}

			this.travel = travel;

			const trail = this.trail;
			const maxTravel = this.travel;
			while (trail.length && (maxTravel - trail[0].travel) > this.tailLength) {
				trail.shift();
			}

			const ctx = this.ctx;
			ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

			ctx.save();
			ctx.scale(this.scale, this.scale);

			this.drawBaseLine();
			this.drawTrail();

			ctx.restore();

			if (!loop) {
				if (
					trail.length === 0 &&
					(
						(this.direction > 0 && this.headDist > this.totalLength) ||
						(this.direction < 0 && this.headDist < 0)
					)
				) {
					finished = true;
				}
			}

			return { wrapped, finished };
		}

	}

	class LineGroup {
		constructor(groupEl) {
			this.el = groupEl;
			this.lines = [];
			this.isPlaying = false;
			this.shouldLoop = true;

			this.autoplay = (groupEl.dataset.autoplay || 'true').toLowerCase() !== 'false';

			const onStartName = groupEl.dataset.onstart;
			const onCompleteName = groupEl.dataset.oncomplete;

			this.onStart =
				(onStartName && typeof window[onStartName] === 'function')
					? (group) => window[onStartName](group)
					: null;

			this.onComplete =
				(onCompleteName && typeof window[onCompleteName] === 'function')
					? (group) => window[onCompleteName](group)
					: null;
		}

		addLine(wrapper) {
			const line = new AnimatedLine(wrapper);
			if (line.pathData) this.lines.push(line);
		}

		play() {
			this.pause();
			this.lines.forEach((l) => l.reset());
			this.shouldLoop = false;
			this.isPlaying = true;
		}

		restart() {
			this.pause();
			this.lines.forEach((l) => l.reset());
			this.shouldLoop = true;
			this.isPlaying = true;
			if (this.onStart) this.onStart(this);
		}

		pause() {
			this.isPlaying = false;
		}

		resize() {
			this.lines.forEach((l) => l.resize());
		}

		draw(dt) {
			if (!this.isPlaying) return;

			if (this.shouldLoop) {
				let anyWrapped = false;

				this.lines.forEach((l) => {
					const { wrapped } = l.draw(dt, true);
					if (wrapped) anyWrapped = true;
				});

				if (anyWrapped) {
					if (this.onComplete) this.onComplete(this);
					if (this.onStart) this.onStart(this);
				}
			} else {
				let allFinished = true;

				this.lines.forEach((l) => {
					const { finished } = l.draw(dt, false);
					if (!finished) allFinished = false;
				});

				if (allFinished) {
					this.pause();
					if (this.onComplete) this.onComplete(this);
				}
			}
		}
	}


	const groups = [];
	const groupMap = new Map();

	document.querySelectorAll('.line_group').forEach((groupEl) => {

		const group = new LineGroup(groupEl);
		groups.push(group);
		groupMap.set(groupEl, group);

		const wrappers = groupEl.querySelectorAll('.line_wrapper[data-d]');
		wrappers.forEach((wrapper) => {
			group.addLine(wrapper);
		});

	});

	window.lineGroups = groups;

	function onResize() {
		groups.forEach((g) => g.resize());
	}
	window.addEventListener('resize', onResize);

	let lastTime = null;

	function loop(time) {

		requestAnimationFrame(loop);

		if (lastTime == null) {
			lastTime = time;
			return;
		}

		const dt = (time - lastTime) / 1000;
		lastTime = time;

		groups.forEach((g) => g.draw(dt));
	}

	requestAnimationFrame(loop);

	if ('IntersectionObserver' in window) {

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					const group = groupMap.get(entry.target);
					if (!group) return;

					if (entry.isIntersecting) {
						if (group.autoplay) group.restart();
					} else {
						if (group.autoplay) group.pause();
					}
				});
			},
			{
				root: null,
				threshold: 0
			}
		);

		groupMap.forEach((_, el) => observer.observe(el));

	} else {
		groups.forEach((g) => {
			if (g.autoplay) g.restart();
		});
	}

}

function charts(){

	let doughnutCTX = document.getElementById('doughnutChart'),
		chartLines = document.querySelectorAll('.chart_lines svg')

	let doughnutData = {
		labels: [
			'Warmth',
			'Sincere',
			'Active',
			'Smart',
			'Care',
		],
		datasets: [{
			data: [
				10,
				10,
				10,
				10,
				10,
			],
			borderColor: 'transparent',
			backgroundColor: [
				'#0E9384',
				'#15B79E',
				'#2ED3B7',
				'#5FE9D0',
				'#99F6E0',
			],
			animation: {
				duration: 2500,
			},
			hoverOffset: 0,
			borderWidth: 0,
			cutout: '75%'
		}]
	}

	ScrollTrigger.create({
		onUpdate: scroll,
		start: 0,
		end: "max",
	})

	function scroll(){

		chartLines.forEach(function($this){

			if( ScrollTrigger.isInViewport($this) ) {

				if( !$this.classList.contains('inview') ) {

					$this.classList.add('inview')

					const path = $this.querySelector('path')
					const end = path.dataset.end

					gsap.to(path, 2, { morphSVG: end, ease: 'power3.inOut' }, 0)

				}

			}

		})

		if( ScrollTrigger.isInViewport(doughnutCTX) ) {

			if( !doughnutCTX.classList.contains('inview') ) {

				doughnutCTX.classList.add('inview')

				new Chart(doughnutCTX, {
					type: 'doughnut',
					data: doughnutData,
				});

			}

		}

	}

}

// Direct Load Media
function appendImgs(){

	let appendBGs = document.querySelectorAll('.load_bg'),
		iMGs = document.querySelectorAll('.load_img'),
		loadVideos = document.querySelectorAll('.load_video')

	loadVideos.forEach((wrap) => {

		const src = wrap.dataset.src;
		const v = document.createElement('video');

		v.muted = true;
		v.setAttribute('muted', '')
		v.playsInline = true
		v.setAttribute('playsinline', '')
		v.setAttribute('webkit-playsinline', '')
		v.autoplay = true
		v.setAttribute('autoplay', '')
		v.loop = true
		v.controls = false
		v.preload = 'auto'

		v.src = src

		wrap.appendChild(v)

		v.load()

		const tryPlay = () => v.play().catch(() => {/* swallow */})

		v.addEventListener('loadedmetadata', tryPlay, { once: true })

		tryPlay()

		const resumeOnGesture = () => {
			v.play().finally(() => {
				window.removeEventListener('touchstart', resumeOnGesture, true)
				window.removeEventListener('click', resumeOnGesture, true)
			})
		}
		window.addEventListener('touchstart', resumeOnGesture, true)
		window.addEventListener('click', resumeOnGesture, true)

	})

	iMGs.forEach(function(el, i){

		let s = el.dataset.src

		// el.removeAttribute('data-src')
		el.setAttribute("src", s)
		el.classList.remove('load_img')

		let newImg = new Image

		newImg.onload = function() {

			if(i == iMGs.length - 1) {

				ScrollTrigger.refresh()

			}

		}

		newImg.src = s

	})

	appendBGs.forEach(function(el){

		let s = el.dataset.src

		if(s) {

			el.style.backgroundImage = 'url('+ s +')'
			// el.removeAttribute('data-src')
			el.classList.remove('load_img')

		}

	})

}

// Magnet
class MagnetClass {

	constructor(selector) {

		this.selector = selector

		this.init()

	}

	init() {

		if (!isTouch) 

		this.selector.forEach((el) => {

			document.addEventListener('mousemove', (e) => {

				this.magnetize(el, e)

			})

		})

	}

	magnetize(el, e) {
		const getx = e.pageX
		const getY = e.pageY - window.pageYOffset
		const item = el
		const customDist = item.dataset.dist * 20 || 120
		const bounding = item.getBoundingClientRect()
		const centerX = bounding.left + bounding.width / 2
		const centerY = bounding.top + bounding.height / 2
		let deltaX = Math.floor((centerX - getx)) * -0.6
		let deltaY = Math.floor((centerY - getY)) * -0.6
		const distance = this.calculateDistance(item, getx, getY)

		if (customDist === 0) {
			deltaX = 0
			deltaY = 0
		}

		if (distance < customDist) {

			if (item.classList.contains('magnet')) {
				gsap.to(item, 0.5, { y: deltaY, x: deltaX, ease: 'none' })
				item.classList.add('mg')
			}

		} else {
			gsap.to(item, 0.5, { y: 0, x: 0, ease: 'none' })
			item.classList.remove('mg')
		}
	}

	calculateDistance(elem, mouseX, mouseY) {
		const bounding = elem.getBoundingClientRect()
		return Math.floor(
			Math.sqrt(
				Math.pow(mouseX - (bounding.left + bounding.width / 2), 2) + Math.pow(mouseY - (bounding.top + bounding.height / 2), 2)
			)
		)
	}

	lerp(a, b, n) {
		return (1 - n) * a + n * b
	}

}

// Interactive Labels
class InteractiveLabelsClass {

	constructor(selector) {

		this.selector = selector

		if (!isTouch) { this.init() }

	}

	init() {

		this.selector.forEach((element) => {

			const tl = gsap.timeline({ paused: true })
			const ele = element.querySelector('._txt')
			const ele2 = element.querySelector('._shape')

			let staggerVal, split1, split2

			if(ele && ele.length != 0) {

				if (!ele.classList.contains('words') ) {

					if(pageLang == 'en') {
						split1 = new SplitText(ele, { type: 'chars', charsClass: 'SplitClass' })
						split2 = split1.chars
						staggerVal = 0.01
					} else {
						split1 = new SplitText(ele, { type: 'words', wordsClass: 'SplitClass' })
						split2 = split1.words
						staggerVal = 0.1
					}

				} else {

					split1 = new SplitText(ele, { type: 'words', wordsClass: 'SplitClass' })
					split2 = split1.words
					staggerVal = 0.1

				}

				tl.to([split2, ele2], 0.25, { y: '-50%', autoAlpha: 0, ease: 'power3.in', stagger: staggerVal }, 0)

				.set([split2, ele2], { y: '50%' })

				.to([split2, ele2], 0.25, { y: '0%', autoAlpha: 1, ease: 'power3.out', stagger: staggerVal })

			} else {

				tl.to(ele2, 0.25, { y: '-50%', autoAlpha: 0, ease: 'power3.in', stagger: staggerVal }, 0)

				.set(ele2, { y: '50%' })

				.to(ele2, 0.25, { y: '0%', autoAlpha: 1, ease: 'power3.out', stagger: staggerVal })

			}

			if(ele || ele2) {

				element.animation = tl

				element.addEventListener('mouseenter', () => {

					if (!element.animation.isActive()) {

						element.animation.restart()

					}

				})

			}

		})

	}

}

class InViewportObserver {

	constructor(element, callback, options = {}) {

		if (!element) {
			console.error('InViewportObserver: No element provided.');
			return;
		}

		if (typeof callback !== 'function') {
			console.error('InViewportObserver: Callback must be a function.');
			return;
		}

		const defaultOptions = {
			root: null,
			rootMargin: '0px',
			threshold: 0.1
		};

		this.element = element;
		this.callback = callback;
		this.options = { ...defaultOptions, ...options };

		this.observer = new IntersectionObserver(this.handleIntersect.bind(this), this.options);
		this.observer.observe(this.element);

	}

	handleIntersect(entries) {
		entries.forEach(entry => {
			this.callback(entry.isIntersecting, entry);
		});
	}

	disconnect() {
		this.observer.unobserve(this.element);
		this.observer.disconnect();
	}

}

