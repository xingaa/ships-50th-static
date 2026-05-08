// グローバルに１回だけマウス位置を記録（そのまま使う）
const mouseClient = { x: 0, y: 0 };
let hasMouse = false;
let loadingCount = 0;
document.addEventListener('mousemove', e => {
  mouseClient.x = e.clientX;
  mouseClient.y = e.clientY;
  hasMouse = true;
});

// 同時実行を管理するマップ（selector -> controller）
const activeDrawings = new Map();

// 汎用コンテナ取得・生成関数（デフォルトは 'connectorContainer'）
function ensureConnectorContainer(containerId = 'connectorContainer') {
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    Object.assign(container.style, {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 9999,
    });
    document.body.appendChild(container);
  }
  return container;
}


function initConnectorSet(selector) {
  const shapes = document.querySelectorAll(`${selector} path, ${selector} polyline`);
  Array.from(shapes).forEach(s => {
    const len = s.getTotalLength();
    s.style.strokeDasharray  = len;
    s.style.strokeDashoffset = len;
  });
}

/**
 * initConnectorDrawing を呼ぶとき、同じ selector で既存の実行中があれば止めてから開始する。
 * @returns controller with stop()
 */
/**
 * initConnectorDrawing を呼ぶとき、同じ selector で既存の実行中があれば止めてから開始する。
 * @param {string} selector 
 * @param {number} drawSpeed 
 * @param {string|false|number} startOption - falseならマウス起点, numberならX座標指定
 * @param {string} strokeColor 
 * @param {number} strokeWidth 
 * @returns controller with stop()
 */
function initConnectorDrawing(selector, drawSpeed = 8150, startOption = false, strokeColor = '#26466d', strokeWidth = 2, loading = false) {
	
  if (activeDrawings.has(selector)) {
    activeDrawings.get(selector).stop();
  }

  const shapes = document.querySelectorAll(`${selector} path, ${selector} polyline`);
  if (!shapes.length) return { stop: () => {} };

  const svg = shapes[0].ownerSVGElement || document.querySelector(`${selector} svg`);
  if (!svg) return { stop: () => {} };

  const containerId = selector === '#svgMask-loading'
    ? 'loadingContainer'
    : 'connectorContainer';
  const container = ensureConnectorContainer(containerId);

  const connectorDiv = document.createElement('div');
  connectorDiv.classList.add('connector-div');
  Object.assign(connectorDiv.style, {
    position: 'absolute',
    width: '0px',
    height: `${strokeWidth}px`,
    background: strokeColor,
    transformOrigin: '0 0',
    pointerEvents: 'none',
  });
  container.appendChild(connectorDiv);

  const lengths = Array.from(shapes).map(s => {
    const len = s.getTotalLength();
    s.style.strokeDasharray  = len;
    s.style.strokeDashoffset = len;
    return len;
  });

  let startSvgLocal = { x: 0, y: 0 };
  let mouseSvg = { x: 0, y: 0 };
  let started = false;

const cElmsView = document.querySelectorAll('.partsSp .js--loading--write1');
const cElmsView2 = document.querySelectorAll('.partsSp .js--loading--write2');
const loadArraySp = [
		[1000, window.innerWidth],
		[1500, 0],
		[1500, window.innerWidth],
		[1500, 0],
		[1000, window.innerWidth],
		[1000, 0],
		[2000, window.innerWidth],
		[1500, 0],
		[1500, window.innerWidth],
		[1500, 0],
		[1500, window.innerWidth],
	]

  const tl = gsap.timeline({
    onComplete() {
      playSnapAnimation(startSvgLocal, mouseSvg);
	  console.log("end", selector, isTop, loading)
	 
	  if(selector === '#svgMask-conceptPc-8' || selector === '#svgMask-conceptSp-12') {
		if(isTop) {
			setTimeout(() => {
				A50.loadingOut();
			}, 1000);
		}
	  }

	  if(loading) {
		if(isStop) return false;
		loadingCount++
		if(loadingCount === loadArraySp.length) {
			console.log("loading end");
			const el3 = '#' + cElmsView2[0].id;
			initConnectorDrawing(el3, 1000, false)
		} else {
			console.log("ad")
			const el2 = '#' + cElmsView[loadingCount].id;
			initConnectorDrawing(el2, loadArraySp[loadingCount][0], loadArraySp[loadingCount][1], '#26466d', 2, true);
		}
		
	  }
    }
  });

  function start() {
    if (started) return;
    started = true;

    let startX, startY;

    if (startOption === false) {
      // マウスから開始
      startX = hasMouse ? mouseClient.x : window.innerWidth / 2;
      startY = hasMouse ? mouseClient.y : window.innerHeight;
    } else if (typeof startOption === 'number') {
       // 指定X座標から開始
		startX = startOption;

		// Y座標は #svgMask-loading の top に揃える
		const targetEl = document.querySelector(selector);
		if (targetEl) {
			const rect = targetEl.getBoundingClientRect();
			startY = rect.top; // 要素の画面上Y位置
		} else {
			startY = window.innerHeight; // fallback
		}
    }
	
    // spFlg の特例
    if (typeof spFlg !== 'undefined' && spFlg) {
		
      startX = window.innerWidth / 2;
      startY = 0;
    }

    connectorDiv.style.left = `${startX}px`;
    connectorDiv.style.top  = `${startY}px`;

    const pt = svg.createSVGPoint();
    pt.x = startX;
    pt.y = startY;
    mouseSvg = pt.matrixTransform(svg.getScreenCTM().inverse());

    shapes.forEach((shape, i) => {
      tl.to(shape, {
        strokeDashoffset: 0,
        duration: lengths[i] / drawSpeed,
        ease: 'none',
        onStart() {
          const p0 = shape.getPointAtLength(0);
          startSvgLocal = { x: p0.x, y: p0.y };
        },
        onUpdate() {
          let sx, sy;
          if (startOption === false) {
            sx = hasMouse ? mouseClient.x : window.innerWidth / 2;
            sy = hasMouse ? mouseClient.y : window.innerHeight;
          } else if (typeof startOption === 'number') {
            sx = startOption;
			const targetEl = document.querySelector(selector);
			if (targetEl) {
				const rect = targetEl.getBoundingClientRect();
				sy = rect.top;
			} else {
				sy = window.innerHeight; // fallback
			}
          }
          if (typeof spFlg !== 'undefined' && spFlg && startOption === false) {
            sx = window.innerWidth / 2;
            sy = 0;
          }

          connectorDiv.style.left = `${sx}px`;
          connectorDiv.style.top  = `${sy}px`;

          const offset = parseFloat(shape.style.strokeDashoffset);
          const drawn  = lengths[i] - offset;
          const pt2    = shape.getPointAtLength(drawn);

          const svgRect = svg.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const scaleX = svgRect.width  / vb.width;
          const scaleY = svgRect.height / vb.height;

          const clientPt = {
            x: svgRect.left + (pt2.x - vb.x) * scaleX,
            y: svgRect.top  + (pt2.y - vb.y) * scaleY
          };

          const dx  = clientPt.x - sx;
          const dy  = clientPt.y - sy;
          const len = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx) * 180 / Math.PI;

          connectorDiv.style.width     = `${len}px`;
          connectorDiv.style.transform = `rotate(${ang}deg)`;
        }
      });
    });
  }

  function playSnapAnimation(startSvg, endSvg) {
    connectorDiv.remove();
  }

  function stop() {
    if (tl) tl.kill();
    if (connectorDiv && connectorDiv.parentNode) connectorDiv.remove();
    activeDrawings.delete(selector);
  }

  start();

  const controller = { stop };
  activeDrawings.set(selector, controller);
  return controller;
}

// セレクタ単位で停止
function stopConnector(selector) {
  if (activeDrawings.has(selector)) {
    activeDrawings.get(selector).stop();
  }
}

// 全て止める
function stopAllConnectors() {
	
  Array.from(activeDrawings.values()).forEach(c => c.stop());
}
