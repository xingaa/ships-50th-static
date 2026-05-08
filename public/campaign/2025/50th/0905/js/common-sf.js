function navigation(slider) {
  let wrapper, dots, arrowLeft, arrowRight

  function markup(remove) {
    wrapperMarkup(remove)
    dotMarkup(remove)
    arrowMarkup(remove)
  }

  function removeElement(elment) {
    elment.parentNode.removeChild(elment)
  }
  function createDiv(className) {
    var div = document.createElement("div")
    var classNames = className.split(" ")
    classNames.forEach((name) => div.classList.add(name))
    return div
  }

  function arrowMarkup(remove) {
    if (remove) {
      removeElement(arrowLeft)
      removeElement(arrowRight)
      return
    }
    arrowLeft = createDiv("keenArrow keenArrow--prev")
    arrowLeftInner = createDiv("mask keenArrow__icon")
    arrowLeft.addEventListener("click", () => slider.prev())

    arrowRight = createDiv("keenArrow keenArrow--next")
    arrowRightInner = createDiv("mask keenArrow__icon")
    arrowRight.addEventListener("click", () => slider.next())

    wrapper.appendChild(arrowLeft).appendChild(arrowLeftInner)
    wrapper.appendChild(arrowRight).appendChild(arrowRightInner)
  }

  function wrapperMarkup(remove) {
    if (remove) {
      var parent = wrapper.parentNode
      while (wrapper.firstChild)
        parent.insertBefore(wrapper.firstChild, wrapper)
      removeElement(wrapper)
      return
    }
    wrapper = createDiv("navigation-wrapper")
    slider.container.parentNode.appendChild(wrapper)
    wrapper.appendChild(slider.container)
  }

  function dotMarkup(remove) {
    if (remove) {
      removeElement(dots)
      return
    }
    dots = createDiv("keenDots")
    slider.track.details.slides.forEach((_e, idx) => {
      var dot = createDiv("keenDot")
      dot.addEventListener("click", () => slider.moveToIdx(idx))
      dots.appendChild(dot)
    })
    wrapper.appendChild(dots)
  }

  function updateClasses() {
    var slide = slider.track.details.rel
    slide === 0
      ? arrowLeft.classList.add("arrow--disabled")
      : arrowLeft.classList.remove("arrow--disabled")
    slide === slider.track.details.slides.length - 1
      ? arrowRight.classList.add("arrow--disabled")
      : arrowRight.classList.remove("arrow--disabled")
    Array.from(dots.children).forEach(function (dot, idx) {
      idx === slide
        ? dot.classList.add("dot--active")
        : dot.classList.remove("dot--active")
    })
  }

  slider.on("created", () => {
    markup()
    updateClasses()
  })
  slider.on("optionsChanged", () => {
    console.log(2)
    markup(true)
    markup()
    updateClasses()
  })
  slider.on("slideChanged", () => {
    updateClasses()
  })
  slider.on("destroyed", () => {
    markup(true)
  })
}
if(!window.console){
	window.console = {};
}
var methods = [
"log", "debug", "warn", "info"
];
for(var i=0; i<methods.length; i++){
	console[methods[i]] = function(){};
}
 // js--height
let jsHeight = document.querySelectorAll('.js--height');
let spFlg = false;
function resize() {
	const winW = window.innerWidth;
	const winH = window.innerHeight; //document.documentElement.clientHeight;
	jsHeight.forEach(el => {
		el.style.height = `${winH}px`;
	});
	if(winW <= 768) {
		spFlg = true;
	} else {
		spFlg = false;
	}

	let wh = 350 / 1366;
	const jsElms = document.querySelectorAll('.js--write image');
	// jsElms.forEach(el => {
	// 	el.style.width = `${winW}px`;
	//   	el.style.height = `${winW * wh}px`;
	// });

	let mainEl = document.getElementById('svgMask');
	let wh2 = winW / 1366;
	
	if(spFlg) {
		wh2 = winW / 375;
	}
	gsap.set(mainEl, {scale: wh2});

	
	gsap.set(document.getElementById('svgMask-pageTitle-mw'), {scale: wh2});

	const path = location.pathname.replace(/\/$/, "");
	console.log(isTop)
	if (isTop) {
		// const subElms = document.querySelectorAll('.js--write--copy');
		// const subW = document.querySelector('.A50__ibCopy--inner').clientWidth;
		// let wh3 = subW / 426;
		// if(spFlg) wh3 = winW / 375;
		// gsap.set(subElms, {scale: wh3});

		const subElms = document.querySelectorAll('.js--top--write');
		const subW = winW / 2;
		let wh3 = subW / 683;
		if(spFlg) wh3 = winW / 375;
		console.log(wh3)
		gsap.set(subElms, {scale: wh3});

		let wh = 800 / 1366;
		const wh2 = winH / winW;
		let sc;
		if(spFlg) {
			wh = 650 / 375
		}
		if(wh < wh2) {
			sc = winW / 1366;
			if(spFlg) {
				sc = winW / 375;
			}
		} else {
			sc = winH / 800;
			if(spFlg) {
				sc = winH / 650;
			}
		}
		gsap.set('.A50concept__innerList', {scale: sc});
		
	} else {
		if(pageContents === 2) {
			let sc = winW / 1366;
			if(spFlg) {
				sc = winW / 375;
			}
			gsap.set('.A50concept__innerList', {scale: sc});
		} else {
			const subElms = document.querySelectorAll('.js--write--copy');
			let wh3 = winW / 1366;
			if(spFlg) wh3 = winW / 375;
			console.log("wh3" + wh3)
			gsap.set(subElms, {scale: wh3});
		}
		
	}
	let wh4 = winW / 1366;
	if(spFlg) wh4 = winW / 375;
	gsap.set('.js--footer--write', {scale: wh4});
	
	if(spFlg != afterFlg) {
		window.location.reload();
	}
}

let afterFlg = false;
	if(window.innerWidth <= 768) {
		spFlg = true;
	} else {
		spFlg = false;
	}
	afterFlg = spFlg;


window.addEventListener("resize", resize, { passive: true });


(function () {
  const sections = document.querySelectorAll('.js--itemBlock--num');

  sections.forEach((section) => {
    const itemBlocks = section.querySelectorAll('.A50__itemBlock');

    itemBlocks.forEach((el, i) => {
      // 各セクション内で番号を振る
      el.classList.add(`A50__itemBlock--${i + 1}`);

    });
  });


 

  //resize();

  // A50modal keen slider
//   document.querySelectorAll('#A50modal--slider--1, #A50modal--slider--2').forEach((el) => {
//     new KeenSlider(el, {
//       loop: false,
//       breakpoints: {
//         "(min-width: 768px)": {
//           slides: { perView: 1, spacing: 0 },
//         },
//         "(max-width: 767px)": {
//           slides: { perView: 1, spacing: 0 },
//         },
//       },
//       slides: { perView: 1 },
//     }, [navigation]);
//   });

  // A50modal show
  document.querySelectorAll('.A50__itemBlock').forEach(function (target) {
    target.addEventListener('click', function (e) {
      document.body.classList.add('A50modal--show');
      e.preventDefault();
    });
  });
 


  	//page top
	const pagetop = document.querySelectorAll('.A50__pageTop');
	for (let n = 0; n < pagetop.length; n++) {
		pagetop[n].addEventListener('click',function(e){
			gsap.to(window, .8, {scrollTo: 0, ease: Power4.easeInOut})
		});
	}

  // menu open
	document.querySelector('.menuBtn').addEventListener('click',function(e){
		document.body.classList.toggle('menu--open');
		e.preventDefault();
	});

	// const lenis = new Lenis({
		
	// })
	// lenis.on('scroll', (e) => {
		
	// })
	
	// function raf(time) {
	//   lenis.raf(time)
	//   requestAnimationFrame(raf)
	// }
	
	// requestAnimationFrame(raf)

	// let lenis2;
	// function menuFar() {
	// 	//menu lenis
	// 	lenis2 = new Lenis({
	// 		content: document.querySelector('.simplebar-content-wrapper')
	// 	})
	// 	lenis2.on('scroll', (e) => {
	// 	})
		
	// 	function raf2(time) {
	// 	lenis2.raf(time)
	// 	requestAnimationFrame(raf2)
	// 	}
		
	// 	requestAnimationFrame(raf2)
	// }

})();