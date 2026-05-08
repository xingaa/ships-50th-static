let isStop = false;
var isYoutube = false;
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
let modalInterval = [];
let modalSpInterval = [];
let spSlider1;
// 再生が可能になると呼び出されます。
function onPlayerReady(event) {
	event.target.playVideo();

}
function onPlayerStateChange(event) {
	console.log(event.data)
	if (event.data == 1) {
		isYoutube = true;
    } else if (event.data == 0) {
		
	}
	if (event.data === YT.PlayerState.ENDED) {
		document.body.classList.remove('movieModal--show');
		if(player) {
			player.stopVideo();
		}
	}
}

(function (g) {
	const fileName = '.aspx'; //公開時変更必須
	let getItemArray = [];
	let itemArray = [];
	let hash = location.hash ? location.hash.split("#")[1].split("?")[0] : '';
	let saveHash = hash;
	
	let beforeHash;
	let url = '/campaign/2025/50th/0905/json/ships-items.json';
	const itemPath = '/campaign/2025/50th/0905/img/contents/item/'; // 画像のパス
	const itemDetailPath = '/campaign/2025/50th/0905/img/contents/item/detail/'; // 画像のパス
	const pageDetailUrl = '/pages/sp_50th_anniversary_itemlist' + fileName; //詳細ページのURL !!!書き換え必須
	const itemTarget = document.getElementById('itemTarget'); // 一覧の出力先ID
	const nameTarget = document.getElementById('nameTarget'); // ページラベル
	const modalTarget = document.getElementById('modal'); // モーダル
	const modalItemTarget = document.querySelector('.A50modal__inner'); // モーダル出力先
	const key = '50th2';
	let textNumArray = [
		1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23
	]
	function arrayShuffle(array) {  
		for(let i = (array.length - 1); 0 < i; i--){
			let r = Math.floor(Math.random() * (i + 1));
			let tmp = array[i];
			array[i] = array[r];
			array[r] = tmp;  
		}  return array;
	}
	const path = location.pathname.replace(/\/$/, "");
	
	console.log(isTop)
	
	let pageName = hash.toUpperCase();
	let firstFlg = true;
	let getCategoryItemArray = [];
	let footerCategoryBtn;
	const categoryArray = ['men', 'women', 'kids'];
	const categoryArray2 = ['', 'wear', 'goods'];
	let categoryID = categoryArray.indexOf(hash);
	const pageID = 0;
	let isLoading = true;
	let pageTitleID = 0;
	if(pageID != 0) {
		footerCategoryBtn = document.querySelectorAll('.footer__nav li a');
		footerCategoryBtn[0].setAttribute('href', '#' + categoryArray[categoryID])
	} else {
		footerCategoryBtn = null;
	}
	let closeFlg = false;
	const categoryBtn = document.querySelectorAll('.A50sliderNav__list a');
	
	
	const priceStatus = [
		'<span class="ffjp-yugo-b sale">販売中</span>',
		'<span class="ffjp-yugo-b sale">入荷予定</span>'
	];
	// ショップに問い合わせ, タータンバナー（適時書き換えてください）
	const shopBtn = `<div class="contact">
						<div class="txt">
							<p class="ffjp-yugo-b">ショップに問い合わせ</p>
						</div>
						<div class="btn">
							<a href="https://www.shipsltd.co.jp/store/search.aspx" class="ffen-lato">ASK</a>
						</div>
					</div>`;
	const tartanElms = `<section class="small__bnr">
						<div class="bnr__wrapper">
						<a href="https://www.shipsltd.co.jp/pages/sp_50th_anniversary_tartan_20250214.aspx"><img src="/campaign/2025/50th/0207/images/bnr_tartan_s.jpg" alt="House of Tartan"></a>
						</div>
					</section>`;

	function goToSection(hash) {
		console.log("hash-------------" + hash)
		// ハッシュを変更して履歴を管理
		if(pageID != 0) history.pushState({page: hash}, '', '#' + hash);
		//document.querySelector('.test').innerHTML = '現在のハッシュ:' + hash;
	}
	function removeHash() {
		history.replaceState(null, '', window.location.pathname + window.location.search);
	}

	//タイトルをspanでくくる
	const wrapCharSpan = function(str) {
        return [...str].map(char => `<span>${char}</span>`).join('');
    };
	if(hash === '') {
		//goToSection("all");
	}
	
	const segments = window.location.pathname.split('/').filter(seg => seg !== "");
	fetch(url, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json'
		}
	})
	.then(response => response.json())
	.then(data => {
		getItemArray = data.itemList;
		console.log(getItemArray)
		
		// 1. 基準日を「今日」に設定（時刻は 00:00 として扱う）
		const baseDate  = moment().startOf('day');
		const nextMonth = baseDate.clone().add(1, 'month');

		// グループ判定
		// 0: 今月の未来日（本日より後、かつ同じ月）
		// 1: 過去日（本日含む、それより前の全日） ← これをシャッフル
		// 2: 未来月（翌月以降すべて）
		const getGroup = d => {
			if (!d.isValid()) return 3;
			if (d.isSame(baseDate, 'month') && d.isAfter(baseDate, 'day')) return 0;
			if (d.isSameOrBefore(baseDate, 'day')) return 1;
			return 2;
		};

		// グループ分け
		const group0 = [];
		const group1 = [];
		const group2 = [];
		const groupOther = [];

		data.itemList.forEach(item => {
			const d = moment(item.delivery, 'YYYY-MM-DD');
			const g = getGroup(d);
			if (g === 0) group0.push(item);
			else if (g === 1) group1.push(item);
			else if (g === 2) group2.push(item);
			else groupOther.push(item);
		});

		// 日付昇順ソート関数
		const sortByDateAsc = arr => {
			arr.sort((a, b) => {
				const da = moment(a.delivery, 'YYYY-MM-DD');
				const db = moment(b.delivery, 'YYYY-MM-DD');
				if (da.isBefore(db)) return -1;
				if (da.isAfter(db)) return 1;
				return 0;
			});
		};

		sortByDateAsc(group0);
		sortByDateAsc(group2);
		// group1（過去日）はシャッフル
		const shuffle = array => {
			for (let i = array.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[array[i], array[j]] = [array[j], array[i]];
			}
		};
		shuffle(group1);

		const sorted = [...group0, ...group1, ...group2, ...groupOther];

		// 4. 結果を反映
		itemArray = sorted;
		console.log(itemArray);

		loading(itemArray);

		const numEls = document.querySelectorAll('.A50sliderNav__num');
		//numEls[0].innerHTML = getItemArray.length;

		// const menCount = getItemArray.filter(item => {
		// 	if (!item.gender) return false;
		// 	return item.gender
		// 		.split(',')
		// 		.map(g => g.trim().toUpperCase())
		// 		.includes('MEN');
		// }).length;
		// numEls[1].innerHTML = menCount;

		// const wCount = getItemArray.filter(item => {
		// 	if (!item.gender) return false;
		// 	return item.gender
		// 		.split(',')
		// 		.map(g => g.trim().toUpperCase())
		// 		.includes('WOMEN');
		// }).length;
		// numEls[2].innerHTML = wCount;

		// const KCount  = getItemArray.filter(item => {
		// 	if (!item.gender) return false;
		// 	return item.gender
		// 		.split(',')
		// 		.map(g => g.trim().toUpperCase())
		// 		.includes('KIDS');
		// }).length;
		// numEls[3].innerHTML = KCount;

		for (let n = 0; n < numEls.length; n++) {
			numEls[n].innerHTML = '';
		}
		
	});
	function loadingOut() {
		isStop = true;
		
		gsap.to( '.loading', .4, 
			{ delay: .3, opacity: 0, overwrite: true, ease: Power4.easeIn, 
				onComplete: function(){
					stopAllConnectors();
					//document.querySelector('.loading').remove();
					init(itemArray);
					document.body.classList.add('is--entrance');
					isLoading = false;
					secondSet();
					stopAllConnectors();
				}
		});
	}
	function loading(itemArray) {
		console.log(sessionStorage.getItem(key) , isTop)
		if(!localStorage.getItem(key) && isTop) {
			setTimeout(() => {
				gsap.set('#svgMask-loading', { opacity: 1 });
				initConnectorDrawing('#svgMask-loading', 3150, false);
				localStorage.setItem(key, 'on');
				gsap.to( '.loadingInner', .6, 
					{ delay: 2, opacity: 0, overwrite: true, ease: Power4.easeIn, 
						onComplete: function(){
							gsap.set( '.loadingConcept', { opacity: 1 });

								gsap.fromTo( '.loadingConcept .A50btn', .6, 
									{ opacity: 1, y: '200%'},
									{ opacity: 1, y: '0%', ease: Power4.easeInOut, });
							// document.querySelector('.loading').remove();
							
							// document.body.classList.add('is--entrance');
							// setTimeout(() => {
							// 	init(itemArray);
							// }, 300);
							// isLoading = false;
							// secondSet();

							copyInit();
							
						}
				});
				gsap.set('.A50__topArticle', { opacity: 1 });

				document.querySelector('.loading .A50btn').addEventListener('click', () => {
					loadingOut()
				});
				resize();
			}, 600);
		} else {
			
			if(isTop) {
				loadingOut()
			} else {
				console.log(pageID,"items")
				stopAllConnectors();
				gsap.set('.A50__topArticle', { opacity: 1 });
				if(pageContents === 1) {
					init(itemArray);
					document.body.classList.add('is--entrance');
					secondSet();
				} else if(pageContents === 2) {
					statementInit();
				}
				
				isLoading = false;
			}
			
		}
		
		let jsHeight = document.querySelectorAll('.js--height');
		const winH = window.innerHeight;
		jsHeight.forEach(el => {
			el.style.height = `${winH}px`;
		});

		if(!spFlg) menuBtn();
	}

	function statementInit() {
		resize();
		document.querySelector('.A50statement').style.opacity = 1;
		copyInit();
		footerComment();
	}

	function copyInit() {
		let cElms = document.querySelectorAll('.partsPc .js--loading--write1');
		let cElms2 = document.querySelectorAll('.partsPc .js--loading--write2');
		let loadArray = [
			[7000, window.innerWidth],
			[3000, 0],
			[3000, window.innerWidth],
			[3000, 0],
			[4000, window.innerWidth],
			[2000, 0],
			[4000, window.innerWidth]
		];
		let ss = 1000, ss2 = 7800;;
		
		if(spFlg) {
			cElms = document.querySelectorAll('.partsSp .js--loading--write1');
			cElms2 = document.querySelectorAll('.partsSp .js--loading--write2');
			loadArray = [
				[1000, window.innerWidth],
				[1500, 0],
				[3000, window.innerWidth],
				[3000, 0],
				[4000, window.innerWidth],
				[2000, 0],
				[4000, window.innerWidth],
				[3000, 0],
				[3000, window.innerWidth],
				[3000, 0],
				[3000, window.innerWidth],
			]
			ss = 1500, ss2 = 5800;
			for (let k = 0; k < cElms.length; k++) {
				const el = '#' + cElms[k].id;
				initConnectorSet(el);
			}
			const el2 = '#' + cElms[0].id;
			initConnectorDrawing(el2, loadArray[0][0], loadArray[0][1], '#26466d', 2, true);
			
			for (let k = 0; k < cElms2.length; k++) {
				const el = '#' + cElms2[k].id;
				initConnectorSet(el);
			}
		} else {
			for (let k = 0; k < cElms.length; k++) {
				const el = '#' + cElms[k].id;
				initConnectorSet(el);
				setTimeout(() => {
					if(isStop) return false;
					initConnectorDrawing(el, loadArray[k][0], loadArray[k][1])
				}, ss * k);
			}
			for (let k = 0; k < cElms2.length; k++) {
				const el = '#' + cElms2[k].id;
				initConnectorSet(el);
				setTimeout(() => {
					if(isStop) return false;
					initConnectorDrawing(el, 5000, false)
				}, ss2);
			}
		}
		
		
		
	}
	//吸着ボタン
	function menuBtn() {
		const btn = document.querySelectorAll('.js--btn--wrapper');
	
		const update = function(e) {
			const span3 = this.querySelector('.js--btn--inner');
			
			if(e.type === 'mouseleave') {
				TweenMax.to(span3, 0.5, {y: 0, x: 0, scale:1, rotation: 0 });
			} else {
				let { offsetX: x, offsetY: y } = e,
					{ offsetWidth: width, offsetHeight: height } = this,
					walk = 20,
					xWalk = (x / width) * (walk * 2) - walk,
					yWalk = (y / height) * (walk * 2) - walk;
				// X,Y　それぞれを中心からのズレ（-0.5～+0.5）に正規化
				const xOff = x / width - 0.5;
				const yOff = y / height - 0.5;

				// 掛け合わせて ratio を作る → 縦中央（yOff=0）では必ず 0
				const ratio = xOff * yOff;

				// 掛け合わせた ratio に -12 をかけると
				// X,Y が両方とも端（±0.5） のとき ratio=±0.25 → deg=±3 になる
				const deg = ratio * 20;
				
				TweenMax.to(span3, 0.5, {y: yWalk, x: xWalk, rotation: deg, scale: .95 });
			}
		}
		
		btn.forEach(b => b.addEventListener('mousemove', update));
		btn.forEach(b => b.addEventListener('mouseleave', update));
		
	}
	function secondSet() {
		if (path.match("sp_50th_anniversary_items")) {
			console.log("second");
			resize();
			maskChange()
		}
	}
	arrayShuffle(textNumArray)
	if (path.match("sp_50th_anniversary_items")) {
		
		function subscribeHashChange(callback) {
			let lastSpec;  // 直前にコールしたハッシュ値を保持

			function emit() {
				const spec = window.location.hash || '#ALL';

				// ── モーダル用ハッシュは無視
				if (spec.startsWith('#modal-')) {
					return;
				}

				// ── 同じ spec なら何もしない
				if (spec === lastSpec) {
					return;
				}
				console.log("-------------------" + spec)
				lastSpec = spec;
				callback(spec);
			}

			window.addEventListener('hashchange', emit);
			window.addEventListener('popstate',  emit);

			// 初回ロード時にも一度だけ呼ぶ
			emit();
		}
		// --- 使用例 ---
		// hash が変わるたびに hashArray を実行して結果をコンソール表示
		subscribeHashChange((spec) => {
			const hash = location.hash
				? location.hash.split("#")[1].split("?")[0]
				: '';
			console.log(hash)
			if(isLoading) return false;
			gsap.to('.A50__topArticle', .4, {
				opacity: 0,
				ease: Power2.easeInOut,
				onComplete: function(){
					
					document.querySelector('.A50Items__section--grid').innerHTML = '';
					lstInit(hashArray(hash));
					gsap.to('.A50__topArticle', .4, {
						opacity: 1,
						ease: Power2.easeInOut,
						onComplete: function(){
							maskChange();
						}
					});
				}
			});
			gsap.to(window, .4, { scrollTo: 0, ease: Power4.easeInOut});
		});

		const navs = document.querySelectorAll('.A50sliderNav__sticky .A50sliderNav__blockBtn--link');
		
		navs.forEach((el, idx) => {
			el.addEventListener('click', () => {
				console.log(idx)
				stopAllConnectors();
				pageTitleID = idx;
			});
		});
		
		
	}

	function footerComment() {
		let url = '/campaign/2025/50th/0905/json/ships-friends.json';
		
		fetch(url, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json'
			}
		})
		.then(response => response.json())
		.then(data => {
			commentInit(arrayShuffle(data.commentList));
		});

		function commentInit(arry) {
			const pElms = document.querySelectorAll('.A50footer__commentTarget');
			pElms.forEach((el, idx) => {
				el.querySelector('.A50footer__comment--inner').innerHTML = '<p class="A50footer__commentTarget--p">'+ arry[idx].comment +'</p>';
				el.querySelector('.A50footer__comment--inner').innerHTML += '<p class="A50footer__commentTarget--p">' + arry[idx].comment + '</p>';
			});

			// ベース速度（1pxのフォントサイズあたりの px/秒）: 大きいほど全体的に速くなる
			let BASE_SPEED = 1800; 
			if(spFlg) BASE_SPEED = 1200; 
			// 初期化（フォント読み込み後に寸法計測）
			const initAll = () => pElms.forEach(setupMarquee);
			if (document.fonts && document.fonts.ready) {
				document.fonts.ready.then(initAll);
			} else {
				window.addEventListener('load', initAll);
			}

			// リサイズで再設定
			let rT;
			window.addEventListener('resize', () => {
				clearTimeout(rT);
				rT = setTimeout(() => {
				pElms.forEach(resetMarquee);
				pElms.forEach(setupMarquee);
				}, 150);
			});

			function resetMarquee(el){
				const inner = el.querySelector('.A50footer__comment--inner');
				if (!inner) return;
				gsap.killTweensOf(inner);
				gsap.set(inner, {x: 0});
			}

			function setupMarquee(el){
				const inner = el.querySelector('.A50footer__comment--inner');
				const p1 = inner?.querySelector('.A50footer__commentTarget--p');
				if (!inner || !p1) return;

				// 計測前に原点へ
				gsap.set(inner, {x: 0});

				// 半分の幅（=片側テキストぶんの幅）を取得
				const fullW = inner.getBoundingClientRect().width;         // 2つ分の合計
				const halfW = fullW / 2;                                   // 1つ分
				if (halfW <= 0) return;

				// 速度：フォントサイズが大きいほど遅く（逆比例）
				const fontSize = parseFloat(getComputedStyle(p1).fontSize) || 16;
				const scale = parseFloat(el.dataset.speed || '1');         // 任意倍率（必要なら）
				const pxPerSec = (BASE_SPEED / fontSize) * scale;          // ←逆比例
				const duration = halfW / pxPerSec;

				// 0 → -halfW まで移動し、リセットして繰り返し（継ぎ目なし）
				gsap.to(inner, {
				x: -halfW,
				duration,
				ease: 'none',
				repeat: -1,
				onRepeat: () => gsap.set(inner, {x: 0})
				});
			}
			

			
		}
	}

	function init(itemArray) {
		if (path.match("sp_50th_anniversary_items")) {
			const hash = location.hash
			? location.hash.split("#")[1].split("?")[0]
			: '';
			console.log( hashArray(hash))
			const navs = document.querySelectorAll('.A50sliderNav__sticky .A50sliderNav__blockBtn--link');
			navs.forEach((el,idx) => {
				const href = el.getAttribute('href').replace('#', '');
				if(href === hash) {
					pageTitleID = idx;
					console.log(pageTitleID)
				}
			});
			lstInit(hashArray(hash));
			
			if(spFlg) {
				let clickID= 0;
				const links = Array.from(document.querySelectorAll('a.A50sliderNav__blockBtn--link'));
				if (!links.length) return;

				const clearOtherSelected = (currentDl) => {
					document.querySelectorAll('dl.A50sliderNav__block.selected')
					.forEach(dl => {
						if (dl !== currentDl) dl.classList.remove('selected');
					});
				};

				const handleActivation = (link, e) => {
					const dl = link.closest('dl.A50sliderNav__block');
					if (!dl) return;

					const isSelected = dl.classList.contains('selected');

					if (!isSelected) {
					// 初回：selected を付けて遷移／ハッシュ変更は一切させない
					e.preventDefault();
					e.stopImmediatePropagation();

					clearOtherSelected(dl);
					dl.classList.add('selected');

					// 必要ならフィルタ連携イベントだけ投げる（URL は変更しない）
					const hash = new URL(link.href, location.href).hash;
					document.dispatchEvent(new CustomEvent('filterChange', { detail: { hash } }));
					return;
					}
					// すでに selected ならそのまま通常の <a> 挙動（ハッシュ変更含む）を許可
				};

				links.forEach(link => {
					link.addEventListener('click', e => {
						const href = link.getAttribute('href'); 
						//document.querySelector('.test').innerHTML = 'click ' + href
						//if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button !== undefined && e.button !== 0)) return;
						handleActivation(link, e);
					}, { capture: true, passive: false });

					// link.addEventListener('keydown', e => {
					// 	if (e.key === 'Enter' || e.key === ' ') {
					// 		handleActivation(link, e);
					// 	}
					// });
				});
			}
		} else {
			itemListInit(itemArray);
		}

		if(!spFlg && path.match("sp_50th_anniversary_items")) {
			const navs = document.querySelectorAll('.A50sliderNav__sticky .A50sliderNav__blockBtn--link');
			navs.forEach(nav => {
				nav.addEventListener('mouseenter', () => {
					navs.forEach(o => {
					if (o === nav) {
						gsap.to(o, { opacity: 1, duration: 0.25, overwrite: 'auto' });
					} else {
						gsap.to(o, { opacity: 0.5, duration: 0.25, overwrite: 'auto' });
					}
					});
				});

				nav.addEventListener('mouseleave', () => {
					gsap.to(navs, { opacity: 1, duration: 0.25, overwrite: 'auto' });
				});
			});
		}

		const cElms = document.querySelectorAll('.js--footer--write');
		for (let k = 0; k < cElms.length; k++) {
			const el = '#' + cElms[k].id;
			ScrollTrigger.create({
				trigger: el,
				start: "top bottom",
				once: true, // 一度だけ実行
				onEnter: () => initConnectorDrawing(el, 7000, false, '#fff'),
			});
			initConnectorSet(el);
		}
		footerComment();
	}

	/**
	 * 指定した gender／category のアイテムだけを返す
	 * @param {string} [spec] — 
	 *   - "#MEN"               → gender が MEN のアイテム
	 *   - "#MEN,GOODS"        → gender が MEN かつ category が GOODS のアイテム
	 *   - "#ALL" または省略  → 全アイテム
	 *   - "#ALL,WEAR"         → category が WEAR のアイテム（gender は問わない）
	 * @returns {Array<Object>}
	 */
	function hashArray(spec) {
		// modal- を含むハッシュは ALL として扱う
		const rawSpec = String(spec || '').trim();
		
		if (rawSpec.startsWith('modal-')) {
			spec = 'ALL';
		}

		// spec が未指定、空文字、"ALL"、"#ALL" の場合は gender フィルタをスキップ
		const raw = (spec == null || String(spec).trim() === "")
			? "ALL"
			: String(spec);

		// 先頭の "#" を除き、カンマで分割して大文字トリム
		const parts = raw
			.replace(/#/g, "")
			.split(",")
			.map(s => s.toUpperCase().trim());

		const genderSpec   = parts[0];           // 例: "MEN" または "ALL"
		const categorySpec = parts[1] || null;   // 例: "GOODS"、なければ null

		// 1) gender フィルタ
		let results;
		if (genderSpec === "ALL") {
			// 全て
			results = itemArray.slice();
		} else {
			// MEN/WOMEN/KIDS/etc.
			results = itemArray.filter(item => {
			if (!item.gender) return false;
			const genders = String(item.gender)
				.toUpperCase()
				.split(',')
				.map(g => g.trim());
			return genders.includes(genderSpec);
			});
		}

		// 2) category フィルタ（あれば）
		if (categorySpec) {
			results = results.filter(item =>
			String(item.category).toUpperCase() === categorySpec
			);
		}

		return results;
	}


	/**
	 * ハッシュの変化を監視して、コールバックを呼び出す
	 * @param {(spec: string) => void} callback — ハッシュ文字列（先頭の "#" 付き）を受け取る
	 */

	const maskImages = [
		'pageTitle--all',
		'pageTitle--aw',
		'pageTitle--ag',
		'pageTitle--men',
		'pageTitle--mw',
		'pageTitle--mg',
		'pageTitle--women',
		'pageTitle--ww',
		'pageTitle--wg',
		'pageTitle--kids',
		'pageTitle--kw',
		'pageTitle--kg',
	]
	
	
	
	
	function maskChange() {
		console.log("change")
		const target = document.getElementById('svgMask-pageTitle-mw');
		target.querySelector('image').setAttribute('href', '/campaign/2025/50th/0905/img/contents/pageTitle/'+ maskImages[pageTitleID] +'.png')
		target.querySelector('mask').innerHTML = '';
		target.querySelector('mask').insertAdjacentHTML("beforeend", pageTitleArray[pageTitleID]);
		initConnectorDrawing('#svgMask-pageTitle-mw', 2500, false);
		const navBase = document.querySelectorAll('.A50sliderNav__block');
		for (let n = 0; n < navBase.length; n++) {
			navBase[n].classList.remove('selected');
		}
		if(pageTitleID < 3) {
			navBase[0].classList.add('selected');
		} else if(pageTitleID >= 3 && pageTitleID < 6) {
			navBase[1].classList.add('selected');
		} else if(pageTitleID >= 6 && pageTitleID < 9) {
			navBase[2].classList.add('selected');
		} else if(pageTitleID >= 9 && pageTitleID < 12) {
			navBase[3].classList.add('selected');
		}

		const navsBtn = document.querySelectorAll('.A50sliderNav__blockBtn');
		for (let n = 0; n < navsBtn.length; n++) {
			navsBtn[n].classList.remove('selected');
		}
		navsBtn[pageTitleID].classList.add('selected');
		document.querySelector('.A50__pageTitle--wrapper').style.opacity = 1;
	}

	let textNumCount = 0;
	function lstInit(array) {
		textNumCount = 0;
		console.log("length" + array.length)
		const sectionEl = document.querySelector('.A50Items__section--grid');
		
		const builder = (async () => {
		for (let n = 0; n < array.length; n++) {
			let imgArray = array[n].thum.split(',');

			const item = array[n].list;
			let priceEl = ''
			if(item.length > 1) {
				priceEl = item[0].price + '〜'
			} else {
				priceEl = item[0].price
			}
			
			const date = moment(array[n].delivery, "YYYY-MM-DD");
			let classed = '';
			let delEl = '';
			if ( date.isAfter(moment(), 'day') ) {
				classed = 'is--coming';
				delEl = `<p class="comingBox__title">COMING</p>
					<p class="comingBox__date--month">`+( '00' + (date.month() + 1) ).slice( -2 ) + `</p>
					<p class="comingBox__date--year">`+ date.year() + `</p>`
			}
			// build your item-block HTML (customize to pull from `item`)
			let frameArray = randomFour();
			const blockHTML = `
			<div class="A50__itemBlock `+ classed +` A50__itemBlock--`+ (n % 10 + 1) +`">
				<div class="A50__itemBlock--inner">
				<div class="A50__itemBlock--padding">
					<div class="comingBox">
						`+ delEl +`
					</div>
					<ul class="A50__itemBlock--imgList">
					<div class="A50__itemBlock--imgThum">
						<img src="`+ itemPath + imgArray[0] +`.png" alt="`+ array[n].name +`" loading="lazy">
					</div>
					<div class="A50__itemBlock--imgTarget mask--target js--mask js--mask--hidden">
						<img src="`+ itemPath + imgArray[1] +`.jpg" alt="`+ array[n].name +`" loading="lazy">
					</div>
					</ul>
					<div class="A50__itemBlock--title">
					<div class="A50__itemBlock--titleBg"></div>
					<p class="A50__itemBlock--title--p">`+ array[n].name +`</p>
					</div>
					<ul class="A50__itemBlock--frame">
					<li class="frameLine frameLine__top"    data-type="`+ frameArray[0] +`"><div class="frameLine__inner"></div></li>
					<li class="frameLine frameLine__right"  data-type="`+ frameArray[1] +`"><div class="frameLine__inner"></div></li>
					<li class="frameLine frameLine__bottom" data-type="`+ frameArray[2] +`"><div class="frameLine__inner"></div></li>
					<li class="frameLine frameLine__left"   data-type="`+ frameArray[3] +`"><div class="frameLine__inner"></div></li>
					</ul>
				</div>
				<a href="#modal" data-url="`+ array[n].id +`"></a>
				<div class="A50__itemBlock--info">
					<h3 class="A50__itemBlock--infoCate fontEn-b">
					<p class="A50__itemBlock--infoCate--p">`+ array[n].gender +`</p>
					</h3>
					
				</div>
				</div>
			</div>
			`;

			sectionEl.insertAdjacentHTML('beforeend', blockHTML);

			const modalBtn = document.querySelectorAll('.A50__itemBlock a');
			modalBtn[n].addEventListener('click',function(e){
				let clickedId = this.getAttribute("data-url");
				modalInit(clickedId);
				e.preventDefault();
			});

			if ((n - 2) % 6 === 0) {
				const nn = textNumArray[textNumCount++];
				
				try {
					const res = await fetch(`/campaign/2025/50th/0905/html/ibCopy${nn}.html`);
					if (!res.ok) throw new Error(`Failed to load ibCopy${nn}.html (status ${res.status})`);
					const html = await res.text();

					sectionEl.insertAdjacentHTML(
					'beforeend',
					`<div class="A50__ibCopy layout__1--copy--1">${html}</div>`
					);
				} catch (err) {
					console.error(err);
				}
			}	
		}
		const cElms = document.querySelectorAll('.js--write--copy');
		for (let k = 0; k < cElms.length; k++) {
			const el = '#' + cElms[k].id;
			ScrollTrigger.create({
				trigger: el,
				start: "bottom bottom",
				once: true, // 一度だけ実行
				onEnter: () => initConnectorDrawing(el, 1500, false),
			});
			initConnectorSet(el);
		}
		
		})();
		if(!spFlg) {
			builder.then(() => {
				resize();
				gsap.fromTo(
					'.A50__itemBlock',
					{ opacity: 0 },
					{
					opacity: 1,
					duration: 0.4,
					delay: 0.4,
					ease: 'power2.inOut',
					stagger: 0.15,
					}
				);
			
			});
		} else {
			builder.then(() => {
				resize();
			});
		}
		
		const hashBase = window.location.hash;  // 例: "#modal-123" や "#page1" など

		if (hashBase.includes('modal-')) {
			setTimeout(() => {
				let hash = window.location.hash
					.replace(/^#modal-/, '')  // 「#modal-」を削除
					.replace(/^#/, '');   
				console.log(hash)
				modalInit(hash);
			}, 2000);
		}
				
		
		

		if(spFlg) {
			setTimeout(() => {
				scrollTriggerSet();
			}, 2000);
		}
		
	}

	function scrollTriggerSet() {
		
		const spElms = document.querySelectorAll('.A50__itemBlock');

		spElms.forEach((el, i) => {
			const isOdd = i % 2 === 0;
			// 偶数は start:70%／end:40%、奇数は start:75%／end:45% など少しずらす
			const startOffset = isOdd ? "top 75%" : "top 70%";
			const endOffset   = isOdd ? "bottom 45%" : "bottom 40%";

			ScrollTrigger.create({
				trigger: el,
				start:  startOffset,
				end:    endOffset,
				toggleClass: "active",
				// もし onEnter/onLeave が好みならこちらに置き換え
				// onEnter:      () => el.classList.add('active'),
				// onLeave:      () => el.classList.remove('active'),
				// onEnterBack:  () => el.classList.add('active'),
				// onLeaveBack:  () => el.classList.remove('active'),
			});
		});
	}

	function randomFour() {
	return Array.from({ length: 4 }, () => Math.floor(Math.random() * 4) + 1);
	}
	// ハッシュから判定し、カテゴリ一覧を作成
	// ex => hashなし: All, #all => ALL, #men => MEN, #women => WOMEN
	function itemListInit(array) {
		const container = document.querySelector('.A50__topArticle');
		
		let sectionEl = null;
		console.log( array.length )
		let gridCount = 0;
		let innerID = 0;
		let count = 0;
		let textNum   = 1;    // 取得する ibCopy の番号
		let beforeID  = 1;
		const fetchPromises = [];

		
			// const blocks = document.querySelectorAll('.A50__itemBlock');
			// for (let n = 0; n < blocks.length; n++) {
			// 	ScrollTrigger.create({
			// 		trigger: blocks[n],
			// 		start: "top 80%",
			// 		once: true,
			// 		onEnter: () => {
			// 			gsap.fromTo( blocks[n], .4, {
			// 				opacity: 0,
			// 			},{
			// 				opacity: 1,
			// 				ease: Power2.easeInOut,
			// 				onComplete: function(){
								
			// 				}
			// 			});
			// 		}
			// 	});
			// }

		let leng = array.length;
		if(leng > 12) leng = 12;
		console.log(leng)
		for (let n = 0; n < leng; n++) {
			// every 10 items (including the 0th) make a new section
			
			let imgArray = array[n].thum.split(',');

			const item = array[n].list;
			let priceEl = ''
			if(item.length > 1) {
				priceEl = item[0].price + '〜'
			} else {
				priceEl = item[0].price
			}
			
			const date = moment(array[n].delivery, "YYYY-MM-DD");
			let classed = '';
			let delEl = '';
			if ( date.isAfter(moment(), 'day') ) {
				classed = 'is--coming';
				delEl = `<p class="comingBox__title">COMING</p>
					<p class="comingBox__date--month">`+( '00' + (date.month() + 1) ).slice( -2 ) + `</p>
					<p class="comingBox__date--year">`+ date.year() + `</p>`
			}
			// build your item-block HTML (customize to pull from `item`)
			let frameArray = randomFour();
			console.log(frameArray)
			const blockHTML = `
			<div class="keen-slider__slide">
                  <div class="A50__itemBlock `+ classed +` ">
                    <div class="A50__itemBlock--inner">
                    <div class="A50__itemBlock--padding">
                      <div class="comingBox">
                       `+ delEl +`
                      </div>
                      <ul class="A50__itemBlock--imgList">
                      <div class="A50__itemBlock--imgThum">
                        <img src="`+ itemPath + imgArray[0] +`.png" alt="`+ array[n].name +`" loading="lazy">
                      </div>
                      <div class="A50__itemBlock--imgTarget mask--target js--mask js--mask--hidden">
                        <img src="`+ itemPath + imgArray[1] +`.jpg" alt="`+ array[n].name +`" loading="lazy">
                      </div>
                      </ul>
                      <div class="A50__itemBlock--title">
                      <div class="A50__itemBlock--titleBg"></div>
                      <p class="A50__itemBlock--title--p">`+ array[n].name +`</p>
                      </div>
                      <ul class="A50__itemBlock--frame">
                      <li class="frameLine frameLine__top" data-type="`+ frameArray[0] +`"><div class="frameLine__inner"></div></li>
                      <li class="frameLine frameLine__right" data-type="`+ frameArray[1] +`"><div class="frameLine__inner"></div></li>
                      <li class="frameLine frameLine__bottom" data-type="`+ frameArray[2] +`"><div class="frameLine__inner"></div></li>
                      <li class="frameLine frameLine__left" data-type="`+ frameArray[3] +`"><div class="frameLine__inner"></div></li>
                      </ul>
                    </div>
                    <a href="./sp_50th_anniversary_items`+ fileName +`#modal-`+ array[n].id +`" data-url="`+ array[n].id +`"></a>
                    <div class="A50__itemBlock--info">
                      <h3 class="A50__itemBlock--infoCate fontEn-b">
                      <p class="A50__itemBlock--infoCate--p">`+ array[n].gender +`</p>
                      </h3>
                      
                    </div>
                    </div>
                  </div>
              </div>
			`;
			
			document.getElementById('A50topItemArticle--slider').insertAdjacentHTML('beforeend', blockHTML);
			
		}
		Promise.all(fetchPromises).then(() => {
			 // A50topItemArticle--slider
			new KeenSlider("#A50topItemArticle--slider", {
			loop: false,
			breakpoints: {
				"(min-width: 768px)": {
					slides: { perView: 3.3, spacing: 25 },
				},
				"(max-width: 767px)": {
					slides: { perView: 1.3, spacing: 20 },
				},
				},
				slides: { perView: 1 },
			}, [navigation]);

			resize();
			const cElms = document.querySelectorAll('.js--top--write');
			const cSArray = [8000,3000,5000,5000]
			for (let k = 0; k < cElms.length; k++) {
				const el = '#' + cElms[k].id;
				setTimeout(() => {
					ScrollTrigger.create({
						trigger: el,
						start: "top 80%",
						once: true, // 一度だけ実行
						onEnter: () => initConnectorDrawing(el, cSArray[k], false),
					});
				}, 3000);
				initConnectorSet(el);
			}
			initConnectorDrawing('#svgMask', 8150, false);
			document.querySelector('.A50__topKv').style.opacity = 1;
			if(spFlg) {
				setTimeout(() => {
					scrollTriggerSet();
				}, 2000);
			}
			peopleShuffle();

			const blocks = document.querySelectorAll('.A50__itemBlock');
			for (let n = 0; n < blocks.length; n++) {
				ScrollTrigger.create({
					trigger: blocks[n],
					start: "top 80%",
					once: true,
					onEnter: () => {
						gsap.fromTo( blocks[n], .4, {
							opacity: 0,
						},{
							opacity: 1,
							ease: Power2.easeInOut,
							onComplete: function(){
								
							}
						});
					}
				});
			}
		});

		// if(spFlg) {
		// 	ScrollTrigger.create({
		// 		trigger: ".A50sliderNav__sticky",
		// 		start: "top 15%",
		// 		onEnter: () => {
		// 			document.getElementById('Anniversary50th').classList.add('A50__pageTop--show');
		// 		},
		// 		onLeaveBack: () => {
		// 			document.getElementById('Anniversary50th').classList.remove('A50__pageTop--show');
		// 		}
		// 	});
		// }

		const topBlocks = document.querySelectorAll('.A50topPhase__block');
		for (let n = 0; n < topBlocks.length; n++) {
			ScrollTrigger.create({
				trigger: topBlocks[n],
				start: "top 80%",
				once: true,
				onEnter: () => {
					gsap.fromTo( topBlocks[n], .4, {
						opacity: 0,
					},{
						opacity: 1,
						ease: Power2.easeInOut,
						onComplete: function(){
							
						}
					});
				}
			});
		}

		if(spFlg) {
			topBlocks.forEach((el, i) => {
				const isOdd = i % 2 === 0;
				// 偶数は start:70%／end:40%、奇数は start:75%／end:45% など少しずらす
				const startOffset = isOdd ? "bottom 70%" : "bottom 80%";
				const endOffset   = isOdd ? "bottom 40%" : "bottom 50%";

				ScrollTrigger.create({
					trigger: el,
					start:  startOffset,
					end:    endOffset,
					toggleClass: "active",
					// もし onEnter/onLeave が好みならこちらに置き換え
					// onEnter:      () => el.classList.add('active'),
					// onLeave:      () => el.classList.remove('active'),
					// onEnterBack:  () => el.classList.add('active'),
					// onLeaveBack:  () => el.classList.remove('active'),
				});
			});
		}
	}

	const pArray = [1,2,3,4,5,6,7,8];
	function arrayShuffle(array) {  
		for(let i = (array.length - 1); 0 < i; i--){
			let r = Math.floor(Math.random() * (i + 1));
			let tmp = array[i];
			array[i] = array[r];
			array[r] = tmp;  
		}  return array;
	}
	arrayShuffle(pArray);

	function peopleShuffle() {
		const pElms = document.querySelectorAll('.js--people');
		pElms.forEach((el, idx) => {
			el.dataset.people = pArray[idx];
		});

		const parent = document.querySelector('.A50phaseModal'); // 親要素

		// pArray の順で並べ替え
		pArray.forEach(num => {
			const el = parent.querySelector(`.A50phaseModal__section--${num}`);
			if (el) parent.appendChild(el); // appendChild で最後尾に移動
		});

		// A50phaseModal js--people    
		const target = document.getElementById('Anniversary50th');
		const peopleEls = document.querySelectorAll('.js--people');
		const modalElms = document.querySelectorAll('.A50phaseModal__section');
		let count = 0;
		// 既に付いている A50phaseModal--show--○○ を外す
		function clearShowVariant() {
			[...target.classList].forEach(c => {
			if (c.startsWith('A50phaseModal--show--')) target.classList.remove(c);
			});
		}

		// クリックでクラス付与
		peopleEls.forEach((el, idx) => {
			el.addEventListener('click', e => {
				e.preventDefault();
				const safe = (idx + 1)
				clearShowVariant();
				target.classList.add('A50phaseModal--show');
				if (safe) target.classList.add(`A50phaseModal--show--${safe}`);
				count = idx;
				console.log(idx)
				modalElms[idx].scrollIntoView({
					behavior: "smooth"
				});
			});
		});

		document.querySelector('.A50phaseModal__navArrow--next').addEventListener('click', e => {
			e.preventDefault();
			count++;
			if(count > 7) count = 0;
			modalElms[count].scrollIntoView({
				behavior: "smooth"
			});
		});
		document.querySelector('.A50phaseModal__navArrow--prev').addEventListener('click', e => {
			e.preventDefault();
			count--;
			if(count < 0) count = 7;
			modalElms[count].scrollIntoView({
				behavior: "smooth"
			});
		});

		const navs = document.querySelectorAll('.A50phaseModal__navDot--list .A50phaseModal__navDot');
		navs.forEach((el, idx) => {
			el.addEventListener('click', e => {
				e.preventDefault();
				count = idx;
				console.log(idx)
				modalElms[idx].scrollIntoView({
					behavior: "smooth"
				});
			});
		});

		// 閉じるボタンで解除
		const closeBtn = document.querySelector('.A50phaseModal .A50modal__closeBtn');
		if (closeBtn) {
			closeBtn.addEventListener('click', e => {
			e.preventDefault();
			target.classList.remove('A50phaseModal--show');
			clearShowVariant();
			});
		}

		/**
		 * 交差したときに呼び出す関数
		 * @param entries - IntersectionObserverEntry IntersectionObserverが交差したときに渡されるオブジェクトです。
		 */
		const itemContents = document.querySelectorAll('.A50phaseModal__section');
		function doWhenIntersect(entries) {
			entries.forEach(entry => {
				
			if (entry.isIntersecting) {
				activatePagination(entry.target);
			}
			});
		}
		
		/**
		 * ページネーションの大きさを変える関数
		 * @param element - HTMLElement 現在表示中のスライドのHTML要素を引数に取ります。
		 */
		function activatePagination(element) {
			const elms = itemContents;
			var index = [].slice.call(elms).indexOf(element);
			console.log(index);
			const target = document.getElementById('Anniversary50th');
			const targetClassList = target.className;
			const myRegExp = new RegExp(/\bA50phaseModal--show--\S+/, 'g');
			const myMatched = targetClassList.match(myRegExp) || [];
			for(let n = 0; n < myMatched.length; n++) {
				target.classList.remove(myMatched[n]);
			}
			target.classList.add('A50phaseModal--show--' + (index + 1));
		}

		// Intersection Observer
		const observerRoot = document.querySelector('.A50phaseModal');
		const options = {
		root: observerRoot,
		rootMargin: "-50% 0px",
		threshold: 0
		};
		const observer = new IntersectionObserver(doWhenIntersect, options);
		itemContents.forEach(section => {
			observer.observe(section);
		});
	}

	
	  
	


	// -----------------------------------------------------------------------------------------------------------------------page bottom検知
	let contentLoaded = false; // 一度だけ実行するためのフラグ
	let scrollTriggerFlg = false;
	let modalID = -1;
	let matchingIndexes = []; // 

	function setupScrollTrigger() {
		ScrollTrigger.create({
			scroller: '.A50modal',
			trigger: ".A50modal__inner",
			start: "bottom-=500 bottom", // #modal の下端がビューポートの下端に達した時
			once: true, // 一度だけ実行
			onEnter: () => {
				if (!contentLoaded) {
					contentLoaded = true; // フラグを立てて二重実行防止
					console.log("Scrolled");
					loadNewContent();
				}
			}
		});
	}

	// 新しい HTML を読み込み、ページに追加
	function loadNewContent() {
		
		if(modalID <= matchingIndexes.length - 1) {
			console.log(modalID, matchingIndexes)
			modalItemInit(matchingIndexes[modalID]);
		}
		
	}

	// -----------------------------------------------------------------------------------------------------------------------item Modal
	if(footerCategoryBtn) {
		document.querySelector('.modal-close').addEventListener('click',function(e){
			modalClose();
			e.preventDefault();
		});
		
		const objMadoriModalInner = document.querySelector('.modal__container');
		modalTarget.addEventListener('click', (event) => {
			// クリックされた場所がobjMadoriModal__inner以外かを判定
			if (!objMadoriModalInner.contains(event.target)) {
				modalClose();
			}
		});
	}
	
	 document.querySelector('.A50modal__closeBtn').addEventListener('click', function (e) {
		document.body.classList.remove('A50modal--show');
		 // _originalHash に modal- が含まれていなければ元のハッシュに戻す
		if (_originalHash && !_originalHash.includes('modal-')) {
			history.pushState(null, '', _originalHash);
		} else {
			// modal- を含んでいる、または元からハッシュがなかった場合は URL をクリア
			history.pushState(
			null,
			'',
			window.location.pathname + window.location.search
			);
		}
		e.preventDefault();
	});


	let _originalHash = window.location.hash || '';
	function modalInit(clickedId) {
		_originalHash = window.location.hash || '';
		history.pushState({page: hash}, '', '#modal-' + clickedId)
		// モーダル表示準備
		modalID = 0;
		document.body.classList.add('A50modal--show');
		closeFlg = false;
		document.body.classList.add('no--scroll');
		gsap.set('.A50modal', { scrollTo: 0 });
		modalItemTarget.innerHTML = '';
		
		// クリックされたIDにマッチするアイテムのインデックスを取得
		const matchedIndex = itemArray.findIndex(item => item.id === clickedId);
		console.log("Clicked ID:", clickedId, "Matched Index:", matchedIndex);

		if (matchedIndex !== -1) {
			const matchedItem = itemArray[matchedIndex];
			const clickedGender = matchedItem.gender?.toLowerCase();
			console.log("Matched Item:", matchedItem);
			console.log("Clicked Gender:", clickedGender);

			// 同一genderを持つアイテムのインデックスを集める（自分自身は除外）
			const sameGender = itemArray
				.map((item, index) => {
					const genders = item.gender
						.toLowerCase()
						.split(',')
						.map(g => g.trim());
					return { index, genders };
				})
				.filter(entry =>
					entry.genders.includes(clickedGender) &&
					entry.index !== matchedIndex
				)
				.map(entry => entry.index);

			// 先頭にクリックアイテム自身のインデックスを置いた配列を作成
			matchingIndexes = [ matchedIndex, ...sameGender ];
			console.log("Matching Indexes:", matchingIndexes);
		} else {
			console.log("No matching item found.");
			matchingIndexes = [];
		}

		// 実際にモーダル内アイテムを初期化
		modalItemInit();
	}


	function modalItemInit() {
		console.log("modalID" + modalID, matchingIndexes[modalID],matchingIndexes)
		let imgArray = itemArray[matchingIndexes[modalID]].img.split(',');
		let itemEL = '';
		for (let n = 0; n < imgArray.length; n++) {
			itemEL += `<div class="keen-slider__slide">
						<div class="A50modal__keenImg">
							<img src="/campaign/2025/50th/0905/img/contents/item/`+ imgArray[n] +`.jpg" alt="" loading="lazy">
							<ul class="A50__itemBlock--frame">
							<li class="frameLine frameLine__top" data-type="3"><div class="frameLine__inner"></div></li>
							<li class="frameLine frameLine__right" data-type="2"><div class="frameLine__inner"></div></li>
							<li class="frameLine frameLine__bottom" data-type="1"><div class="frameLine__inner"></div></li>
							<li class="frameLine frameLine__left" data-type="4"><div class="frameLine__inner"></div></li>
							</ul>
						</div>
						</div> `
		}

		const item = itemArray[matchingIndexes[modalID]].list;
		let itemEl = '';
		for (let n = 0; n < item.length; n++) {
			itemEl += ` <li class="A50modal__creditTarget">
						<p class="A50modal__credit--price">`+ item[n].price +`</p>
						<p class="A50modal__credit--info">`+ item[n].caution +`</p>
						<div class="A50modal__creditBtn">
						<a class="A50modal__creditBtn--link" href="`+ item[n].url +`"></a>
						</div>
						<div class="frameLine frameLine__bottom frameLine__underline"><div class="frameLine__inner"></div></div>
					</li>`
		}

		let shop = '';
		if(itemArray[matchingIndexes[modalID]].contact) {
			shop = ` <li class="A50modal__creditTarget A50modal__creditTarget--contact">
                    <p class="A50modal__credit--text">ショップに問い合わせ</p>
                    <div class="A50modal__creditBtn">
                      <a class="A50modal__creditBtn--link" href="https://www.shipsltd.co.jp/store/search.aspx"></a>
                    </div>
                    <div class="frameLine frameLine__bottom frameLine__underline"><div class="frameLine__inner"></div></div>
                  </li>`
		}

		 const el = ` <article class="A50modal__article">
          <!-- img -->
          <section class="A50modal__section">
            <div id="A50modal--slider--`+ modalID +`" class="keen-slider">
              `+ itemEL +`
            </div>
          </section>
          <!-- detail -->
          <section class="A50modal__sticky--wrapper">
            <div class="A50modal__sticky js--height">
              <div class="A50modal__detail">
                <h3 class="A50modal__title">
                  <p class="A50modal__title--cate">`+ itemArray[matchingIndexes[modalID]].gender + ` / ` + itemArray[matchingIndexes[modalID]].category +`</p>
                  <p class="A50modal__title--p">`+ itemArray[matchingIndexes[modalID]].name +`</p>
                  <div class="frameLine frameLine__bottom frameLine__underline" data-type="1"><div class="frameLine__inner"></div></div>
                </h3>
                <ul class="A50modal__creditList">
				`+ itemEl + shop +`
                 
                </ul>
                <p class="A50modal__credit--desc">`+ itemArray[matchingIndexes[modalID]].description +`</p>
              </div>
            </div>
          </section>
        </article>`;
		modalItemTarget.insertAdjacentHTML("beforeend", el);

		
		document.querySelectorAll('#A50modal--slider--'  + modalID ).forEach((el) => {
			new KeenSlider(el, {
			loop: false,
			breakpoints: {
				"(min-width: 768px)": {
				slides: { perView: 1, spacing: 0 },
				},
				"(max-width: 767px)": {
				slides: { perView: 1, spacing: 0 },
				},
			},
			slides: { perView: 1 },
			}, [navigation]);
		});

		modalID++;
		setTimeout(() => {
			contentLoaded = false;
			setupScrollTrigger();
		}, 1000);
	}
	function modalClose() {
		closeFlg = true;
		modalID = -1;
		console.log("none")
		modalItemTarget.innerHTML = '';
		document.body.classList.remove('no--scroll');
		modalTarget.style.display = "none";
		console.log("beforeHash" + beforeHash)
		if(!beforeHash) {
			beforeHash = hash = 'all';
			
		} else {

		}
		console.log("beforeHash" + beforeHash)
		goToSection(beforeHash);
			
	}

	if(isTop) {
		// ---------------------------------------------------------------------------------------------------------------------------yotube
		function moviePlay() {
			
			if (!isYoutube) {
				// プレイヤーを初期化
				isYoutube = true;
				player = new YT.Player('player', {
					height: '900',
					width: '1200',
					videoId: 'qXOSdZ0O7FY',
					playerVars: {
						rel: 0,
						controls: 1,
						showinfo: 0,
						autoplay: 1,
					},
					events: {
						'onReady': onPlayerReady,
						'onStateChange': onPlayerStateChange,
					}
				});
			}
		}

		// A50movieModal--show
		const targetMovie = document.getElementById('Anniversary50th');

		document.querySelector('.A50topPhase__block--movie').addEventListener('click', function(e) {
			moviePlay();
			targetMovie.classList.add('A50movieModal--show');
			e.preventDefault();
		});

		document.querySelector('.A50movieModal .A50modal__closeBtn').addEventListener('click', function(e) {
			targetMovie.classList.remove('A50movieModal--show');
			if(player) {
				player.pauseVideo();
			}
			e.preventDefault();
		});

		const objMadoriModal = document.querySelector('.A50movieModal');
		const objMadoriModalInner = document.querySelector('.A50movieModal__inner');
		objMadoriModal.addEventListener('click', (event) => {
			// クリックされた場所がobjMadoriModal__inner以外かを判定
			if (!objMadoriModalInner.contains(event.target)) {
				targetMovie.classList.remove('A50movieModal--show');
				if(player) {
					player.pauseVideo();
				}
			}
		});
	}

	document.querySelector('.A50footer__pageTop').addEventListener('click', () => {
		gsap.to(window, 2, {scrollTo: 0, ease: Power4.easeInOut})
	});

	 // ✅ 外部公開（globalThis は window 互換で安全）
	g.A50 = g.A50 || {};
	g.A50.loadingOut = loadingOut;
})(globalThis);

const pageTitleArray = [
	`<path class="cls-1" d="M373.06,124.53l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c9.36,2.02,25.65-47.17,26.36-49.6l13.15,1.88-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c2.07-37.4,11.69-77.76,11.69-77.76l13.75,3.55-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c.21-.98,1.68-10.58,1.68-10.58l3.72,10.58.98-10.09"/>
	<path class="cls-1" d="M576.74,53.85l-2.04,5.27-3.52-4.42-.02,5.63-5.05-2.49,2.53,5.04-5.64-.13,4.17,3.83-5.47,1.44,4.89,2.87-5.18,2.27,5.15,2.4-5.06,1.26,5.21.09-4.56,2.52,4.98-1.49-3.43,3.91,4.12-3.17-1.83,4.87,2.87-4.35-.36,5.2,1.71-4.93.75,5.16.7-5.18,2.36,4.66-1.28-5.06,4.05,3.28-3.23-4.11,4.99,1.56-4.36-2.91,5.23.25-4.86-1.98,5.21-.6-5.08-1.31,4.96-1.83-5.27.24,3.61-3.85-4.54,2.69,1.45-5.08-3,4.36-.55-5.26-1.36,5.12-2.16-4.84c7.91-4.8,16.68,10.62,16.68,10.62,2.25,2.06,11.94-1.75,11.94-1.75l-2.16-4.84-1.36,5.12-.55-5.26-3,4.36,1.45-5.08-4.54,2.69,3.61-3.85-5.27.24,4.96-1.83-5.08-1.31,5.21-.6-4.86-1.98,5.23.25-4.36-2.91,4.99,1.56-3.23-4.11,4.05,3.28-1.28-5.06,2.36,4.66.7-5.18.75,5.16,1.71-4.93-.36,5.2,2.87-4.35-1.83,4.87,4.12-3.17-3.43,3.91,4.98-1.49-4.56,2.52,5.21.09-5.06,1.26,5.15,2.4-5.18,2.27,4.89,2.87-5.47,1.44,4.17,3.83-5.64-.13,2.53,5.04-5.05-2.49-.02,5.63-3.52-4.42-2.04,5.27"/>`,

	`<path class="cls-1" d="M199.35,129.66l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c9.36,2.02,25.65-47.17,26.36-49.6l13.15,1.88-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c2.07-37.4,11.69-77.76,11.69-77.76l13.75,3.55-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c.21-.98,1.68-10.58,1.68-10.58l3.72,10.58.98-10.09c-2.07-13.21,18.4-59.38,38.33-63.32l12.92,4.99-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22c9.94,10.31,29.61,3.19,37.6-12.43,14.73-28.78,1.89-55.02,9.04-58.58,1.56-.77,13.45,1.17,13.45,1.17l-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.43,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.45,17.66-.64-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.84,15.19.5-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.48-13.02-7.85,17.56.53-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.83,19.56-.41-13.99-7.48,15.87.15-13.99-7.48,15.87.14-13.99-7.48,15.87.15-14-7.48,15.87.15-14-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.49,15.87.14,20.25,8.19-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.93c-5.17-2.06-8.98-41.24-.8-49.88l3.2-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.45,11.36c-19.34.43-41.37,6.83-49.74,17.95l2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.21,8.81,2.21-8.81,2.21,8.81,2.21-8.81c5.19,2.95,14.49,18.12-16.93,19.78-31.42,1.66-34.94,8.53-34.94,8.53l2.59,11.33,3.04-11.22,2.59,11.33,3.04-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.6,11.33,3.05-11.22c.62,5.6,5.7,9.64,5.7,9.64l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c15-.53,10.15-33.39,20.43-49.93l15.5,4.16-15.63,3.64,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.62,15.5,4.15-15.63,3.62,15.5,4.15-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.15-15.63,3.63c-2.64-17.19-10.28-50.06,7.78-72.61l2.33,8.06,2.54-8,2.09,8.13,2.8-7.91,1.8,8.19,3.11-7.79,1.43,8.27,3.5-7.63.94,8.33,4.01-7.37.28,8.38,4.68-6.96-.68,8.35,5.61-6.23-2.14,8.09,6.87-4.8-9.01,7.05,12.75-2-10.12,4.33,11.48,1.95-11.37,1.28,11.11,3.09-11.52.09,10.5,4.45-11.44-1.68,9.29,6.08-10.74-4.21,7.47,7.91-10.02-6.32,6.08,9-7.54-7.43,3.39,9.21-5.48-8.59,1.29,9.72-3.56-9.27-.6,9.94-2.71-9.32-1.41,9.66-2.22-9.48-1.86,9.58-.63-9.56-.67,9.56-.63-9.56-.67,9.56-.63-9.56c-2.81,10.63,1.19,15.7,12.96,11.16,4.98-1.92,6.42-1.55,6.42-1.55l-6.67,5.81,8.48-2.64-6.66,5.82,8.47-2.64-6.28,6.45,8.09-3.28-7.93,6.37,9.74-3.21-7.39,6.58,9.2-3.41-9.64,5.32,11.45-2.15-9.35,5.88,11.15-2.71-8.32,5.63,11.86-4.24-2.99,5.22"/>
	<path class="cls-1" d="M746.18,69l3.21-1.94-1.01-3.61,3.76.12,1-3.62,3.12,2.06,2.96-2.29.79,3.63,3.51.39-2.16,2.76,2.11,2.8-3.5.52v3.54s-3.2-1.5-3.2-1.5l-1.28,2.84.94.34,2.46-2.16.53,3.21,3.12-.95-1.29,2.96,2.98,1.24-2.86,1.6,1.4,3.75-3.97.4-1.44,3.72-3.18-2.39-3.63,1.62-.49-3.97-3.78-1.26c1.46,9.62,20.88,18.35,21.47-1.59.35-11.86,4.87-18.44,4.87-18.44,1.32-.92,5.95-.85,7.99.19l3.08,5.13-5.68-1.85,3.08,5.13-5.68-1.85,3.08,5.12-5.68-1.85,3.08,5.12-5.68-.38,2.78,4.71,1.9-5.6,1.89,5.6,1.89-5.6,1.89,5.6,1.89-5.6,1.89,5.6,1.89-5.6,1.89,5.6,4.37-4.56-.59,4.56-6.42-22.49-2.8,4.26,5.63,2.46-5.56,2.62,5.63,2.47-5.56,2.62,5.63,2.46-5.56,2.62,5.63,2.47-5.56,2.62,5.63,2.47-10.2,1.24,1.23,2.7,1.22-2.7,1.22,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7"/>`,

	`<path class="cls-1" d="M172.7,127.56l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c9.36,2.02,25.65-47.17,26.36-49.6l13.15,1.88-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c2.07-37.4,11.69-77.76,11.69-77.76l13.75,3.55-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.28,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.28-13.8,3.29,13.8,3.29-13.8,3.29,13.8,3.28-13.8,3.29,13.78,3.07-13.8,2,13.82,1.59-14.31,1.42,2.41,10.16,2.41-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.42-10.16,2.42,10.16,2.43-10.16,2.43,10.16c.21-.98,1.68-10.58,1.68-10.58l3.72,10.58.98-10.09c.57-31.54,28.5-67.96,34.18-65.53s8.38,8.74,8.38,8.74l-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-9.37,1.61"/>
	<path class="cls-1" d="M482.49,86.63c-2.2,2.35-14.28-.29-14.28-.29l13.07-2.34-13.18-1.51,12.33-4.9-13.18,1.45,10.79-7.71-12.4,4.7,8.51-10.17-10.89,7.57,5.98-11.84-9.09,9.67,3.66-12.76-7.33,11.07,1.67-13.17-5.69,12-.11-13.28-4.05,12.64-1.99-13.13-1.66,13.19-5.64-12.04,1.73,13.2-8.01-10.63,4.14,12.66-9.75-9.07,6.24,11.76-11.15-7.28,8.17,10.51-12.25-5.22,9.89,8.91-12.98-2.99,11.29,7.06-13.3-.74,12.3,5.1-13.25,1.36,12.93,3.22-12.96,3.16,13.21,1.86-12.54,4.55,13.34.25-11.81,6.2,13.21-1.78-10.57,8.13,12.63-4.26-8.65,10.14,11.36-6.96-6.03,11.88,9.37-9.48-3.05,12.97,6.95-11.37-.17,13.33,4.52-12.54,2.29,13.13,1.6-13.13,4.48,12.45-1.25-13.17,6.89,11.3-3.68-12.72,8.71,9.96-5.61-11.99,10.05,8.62-7.16-11.14,11.05,7.29-8.44-10.2,11.84,5.93-9.62-9.1,12.51,4.33-10.87-7.54,13.1,1.83-11.02-4.6c-6.42,3.14-19.73,2.45-14.89-3.81l.65,9.59,2.53-9.59.24,9.59,3.01-9.59-.24,9.59,2.48-9.59.29,9.59,2.82-8.97.68,7.12,1.69-8.84,1.08,8.84,2.34-9.31.43,9.31,2.8-7.84-.02,7.84,3.35-8.04.78,6.68c-2,1.61-1.25,5.13-1.25,5.13l-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32c7,5.14-1.21-52.33,29.91-69.89,10.36-5.84,15.1-2.16,15.1-2.16l.98,13.46-7.84-10.98,4.08,12.86-10.13-8.91,6.79,11.67-11.76-6.62,8.94,10.12-12.78-4.35,10.56,8.42-13.32-2.21,11.73,6.69-13.5-.23,12.56,4.98-13.41,1.6,13.1,3.3-13.09,3.16,13.41,1.29-12.51,5,13.45-.69-11.61,6.82,13.18-2.75-10.39,8.56,12.56-4.84-8.83,10.16,11.55-6.91-6.89,11.56,10.08-8.92-4.52,12.68,8.02-10.8-1.62,13.36,5.25-12.38,1.8,13.33,2-13.33,5.18,12.44-1.22-13.43,7.9,10.92-4.18-12.82,10.07,8.96-6.77-11.66,11.68,6.73-8.93-10.11,12.75,4.41-10.6-8.34,13.31,2.17-11.81-6.52,13.49.13-12.62-4.79,13.39-1.66-13.11-3.2,13.11-3.09-13.39-1.46,12.6-4.75-13.46.38,11.78-6.52-13.24,2.43,10.59-8.31-12.66,4.58,9.02-9.99-11.67,6.72,7.09-11.44-10.24,8.74,4.8-12.58-8.31,10.59,2.04-13.3-5.61,12.21-1.61-13.34-2.14,13.32c-1.96-7.56-6.51-18.87,3.77-16.22s64.53,2.09,64.53,2.09l1.82,13.19-8.7-10.08,5.42,12.17-11.03-7.46,8.16,10.54-12.38-4.94,10.02,8.8-13.04-2.78,11.24,7.19-13.3-.98,12.05,5.73-13.33.56,12.6,4.4-13.2,1.92,12.97,3.16-12.91,3.21,13.26,1.04-12.16,5.38,13.22-1.38-10.93,7.57,12.71-3.9-9.25,9.55,11.72-6.27-7.28,11.13,10.36-8.34-5.15,12.26,8.73-10.03-2.95,12.97,6.86-11.39-.62,13.28,4.67-12.45,1.98,13.15,1.98-13.17,5.27,12.23-1.25-13.27,7.91,10.72-4.09-12.69,9.97,8.85-6.56-11.6,11.51,6.72-8.66-10.14,12.56,4.47-10.33-8.43,13.14,2.25-11.58-6.62,13.34.18-12.42-4.86,13.24-1.65-12.94-3.23,12.91-3.44-13.28-1.33,12.13-5.58-13.3,1.13,10.82-7.82-12.8,3.77,8.99-9.86-11.77,6.3,6.85-11.46-10.34,8.44,4.62-12.53-8.69,10.14,2.42-13.13-6.88,11.44.21-13.35-4.82,12.45-2.24-13.16c28.05-4.44,46.84,14.06,46.84,14.06l14.99,2.72-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-12.45,3.67c-6.7-25.97-15.4-49.78-.72-69.91l2.68,12.96,2.65-12.97,2.63,12.97,2.81-12.93,2.38,13.02,3.15-12.86,1.95,13.09,3.66-12.72,1.32,13.17,4.38-12.49.43,13.22,5.36-12.1-.8,13.2,6.66-11.43-2.52,12.98,8.34-10.26-4.83,12.3,10.31-8.27-11.88,11.43,16.36-5.96-14.49,9.01,17.34-2.62-16.24,6.25,17.46.32-17.11,3.84,17.18,2.62-17.4,2.77,16.8,3.84-17.55,1.29,16.12,5.42-17.5-.69,14.91,7.34-17-3.19,13.01,9.37-15.85-5.88,10.59,11.05-9.92-8.84,3.87,12.71-8.18-10.48,1.82,13.17-6.68-11.5.26,13.29-5.49-12.11-.89,13.27-4.57-12.49-1.74,13.18-3.87-12.73-4.97,12.14-.73-11.94-8.23,10.91c8.16,7.03,55.21,11.6,60.35-2.06,5.14-13.66,3.08-54.48,11.89-69.01s42.97-11.16,51.69.15c5.36,6.95,2.81,16.35,0,17.47-8.08,3.23-11.95.45-11.95.45l11.14-4.7-11.98,1.63,9.73-7.18-11.27,4.37,7.8-9.24-9.95,6.87,5.43-10.8-8.05,9.02,2.7-11.78-5.66,10.68-.19-12.09-2.99,11.72-2.73-11.8-1.15,12.06-4.31-11.32.64,12.09-6.14-10.43,2.98,11.72-8.39-8.71,6.13,10.4-10.77-5.44,9.54,7.37-12.03-.84,11.62,3.32-11.69,3.17,12.11.17-10.59,5.88,11.83-2.62-9.01,8.1,10.95-5.17-6.95,9.92,9.39-7.64-4.1,11.39,6.67-10.07.14,12.07,1.98-11.88,4.06,11.46,1.84-12.02,2.33,11.92,4-11.47-.45,12.12,7.07-9.85-4.56,11.2,10.33-6.28-8.75,8.36,11.98-1.75-11.14,4.82,12,1.84-12.04,1.43,10.56,5.95-11.78-2.97,8.13,9.02-10.45-6.2,5.55,10.81-8.69-8.51,3,11.79-6.67-10.17.47,12.15-4.43-11.33-2.03,11.99-1.98-11.98-4.12,11.42.34-12.13-6.35,10.34,2.97-11.76-8.59,8.57,5.81-10.64-10.57,5.95,8.61-8.52-11.86,2.46,10.86-5.35-12.02-1.52"/>
	<path class="cls-1" d="M779.62,64.59l2.46.28-1.39-5,3.76.12,1-3.62,3.12,2.06,2.96-2.29.79,3.63,3.51.39-2.16,2.76,2.11,2.8-3.5.52v3.54s-3.2-1.5-3.2-1.5l-1.28,2.84.94.34,2.46-2.16.53,3.21,3.12-.95-1.29,2.96,2.98,1.24-2.86,1.6,1.4,3.75-3.97.4-1.44,3.72-3.18-2.39-3.63,1.62-.49-3.97-3.78-1.26c1.46,9.62,20.6,18.34,21.47-1.59.19-4.37,4.6-10.68,4.6-10.68l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-5.13-.4,4.15,2.36-4.5,3.01,1.67-3.57,2.26,3.57.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16"/>`,

	`<path class="cls-1" d="M321.44,130.11l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-9.17-58.91,26.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-6.83-57.93,30.73-73.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42"/>
	<path class="cls-1" d="M583.74,55.72l3.08,5.13-5.68-1.85,3.08,5.13-5.68-1.85,3.08,5.12-5.68-1.85,3.08,5.12-5.68-.38,2.78,4.71,1.9-5.6,1.89,5.6,1.89-5.6,1.89,5.6,1.89-5.6,1.89,5.6,1.89-5.6,1.89,5.6,4.37-4.56-.59,4.56-6.42-22.49-2.8,4.26,5.63,2.46-5.56,2.62,5.63,2.47-5.56,2.62,5.63,2.46-5.56,2.62,5.63,2.47-5.56,2.62,5.63,2.47-10.2,1.24,1.23,2.7,1.22-2.7,1.22,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7,1.23-2.7,1.23,2.7c2.79-3.11,7.06-15.35,7.49-21.71l2.46.28-1.39-5,3.76.12,1-3.62,3.12,2.06,2.96-2.29.79,3.63,3.51.39-2.16,2.76,2.11,2.8-4.48-.37.98,4.42-3.2-1.5-3.63,1.98,3.3,1.2,2.46-2.16.53,3.21,4.52-1.38-2.69,3.39,3.82.77-3.7,2.07,2.52,4.59-5.09-.44-1.22,4.8-3.41-3.47-4.67,2.85.54-5.2-3.78-1.26"/>`,

	`<path class="cls-1" d="M176.83,134.48l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-9.17-58.91,26.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-6.83-57.93,30.73-73.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,14.94,1.39c1.61-12.31,22.26-75.63,52.82-58.94l-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22s37.91,15.91,37.91-15.87c0-39.38,4.61-66.26,22.48-57.41l-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.43,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.45,17.66-.64-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.84,15.19.5-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.48-13.02-7.85,17.56.53-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.83,19.56-.41-13.99-7.48,15.87.15-13.99-7.48,15.87.14-13.99-7.48,15.87.15-14-7.48,15.87.15-14-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.49,15.87.14,20.25,8.19-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.93c-5.17-2.06-8.98-41.24-.8-49.88l3.2-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.45,11.36c-19.34.43-41.37,6.83-49.74,17.95l2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.21,8.81,2.21-8.81,2.21,8.81,2.21-8.81c5.19,2.95,14.49,18.12-16.93,19.78s-34.94,8.53-34.94,8.53l2.59,11.33,3.04-11.22,2.59,11.33,3.04-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.6,11.33,3.05-11.22c.62,5.6,5.7,9.64,5.7,9.64l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c15-.53,10.15-33.39,20.43-49.93l15.5,4.16-15.63,3.64,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.62,15.5,4.15-15.63,3.62,15.5,4.15-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.15-15.63,3.63c-2.64-17.19-10.28-50.06,7.78-72.61l2.33,8.06,2.54-8,2.09,8.13,2.8-7.91,1.8,8.19,3.11-7.79,1.43,8.27,3.5-7.63.94,8.33,4.01-7.37.28,8.38,4.68-6.96-.68,8.35,5.61-6.23-2.14,8.09,6.87-4.8-4.35,7.13,8.09-2.08-6.85,4.76,8.2,1.52-8.09,1.71,7.83,2.66-8.25.52,7.22,4.02-8.16-1.25,6.02,5.66-7.54-3.36,4.28,7.06-6.42-5.2,2.49,7.88-5.2-6.43,1.04,8.2-4.16-7.15-.03,8.27-3.35-7.56-.81,8.23-2.73-7.81-1.38,8.16-2.24-7.97-1.84,8.07-.65-8.05-.65,8.05-.65-8.05-.65,8.05-.65-8.05c-2.81,10.63,1.22,14.19,12.98,9.65,4.98-1.92,6.42-1.55,6.42-1.55l-6.67,5.81,8.48-2.64-6.66,5.82,8.47-2.64-6.28,6.45,8.09-3.28-7.93,6.37,9.74-3.21-7.39,6.58,9.2-3.41-9.64,5.32,11.45-2.15-9.35,5.88,11.15-2.71-8.32,5.63,11.86-4.24-2.99,5.22"/>
	<path class="cls-1" d="M781.48,70.02l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-4.32-.88,3.34,2.84-3.29,2.71,1.9-3.86.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16s1.78,2.43,1.69,2.24,0-6.85,0-6.85l3.52,2.1s-3.98-10.32,1.37-13.12l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-4.32-.88,3.34,2.84-3.29,2.71,1.9-3.86.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16,1.34,4.34.71-6.38,2.42,1.98-.55-3.41"/>`,

	`<path class="cls-1" d="M136.03,130.75l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-9.17-58.91,26.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-6.83-57.93,30.73-73.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,14.94,1.39c1.61-12.31,22.26-75.63,52.82-58.94l-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22"/>

    <path class="cls-1" d="M496.86,80.7l13.07-2.34-13.18-1.51,12.33-4.9-13.18,1.45,10.79-7.71-12.4,4.7,8.51-10.17-10.89,7.57,5.98-11.84-9.09,9.67,3.66-12.76-7.33,11.07,1.67-13.17-5.69,12-.11-13.28-4.05,12.64-1.99-13.13-1.66,13.19-5.64-12.04,1.73,13.2-8.01-10.63,4.14,12.66-9.75-9.07,6.24,11.76-11.15-7.28,8.17,10.51-12.25-5.22,9.89,8.91-12.98-2.99,11.29,7.06-13.3-.74,12.3,5.1-13.25,1.36,12.93,3.22-12.96,3.16,13.21,1.86-12.54,4.55,13.34.25-11.81,6.2,13.21-1.78-10.57,8.13,12.63-4.26-8.65,10.14,11.36-6.96-6.03,11.88,9.37-9.48-3.05,12.97,6.95-11.37-.17,13.33,4.52-12.54,2.29,13.13,1.6-13.13,4.48,12.45-1.25-13.17,6.89,11.3-3.68-12.72,8.71,9.96-5.61-11.99,10.05,8.62-7.16-11.14,11.05,7.29-8.44-10.2,11.84,5.93-9.62-9.1,12.51,4.33-10.87-7.54,13.1,1.83-11.02-4.6c-6.42,3.14-19.73,2.45-14.89-3.81l.65,9.59,2.53-9.59.24,9.59,3.01-9.59-.24,9.59,2.48-9.59.29,9.59,2.82-8.97.68,7.12,1.69-8.84,1.08,8.84,2.34-9.31.43,9.31,2.8-7.84-.02,7.84,3.35-8.04.78,6.68c-2,1.61-1.25,5.13-1.25,5.13l-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32c7,5.14-1.21-52.33,29.91-69.89,10.36-5.84,15.1-2.16,15.1-2.16l.98,13.46-7.84-10.98,4.08,12.86-10.13-8.91,6.79,11.67-11.76-6.62,8.94,10.12-12.78-4.35,10.56,8.42-13.32-2.21,11.73,6.69-13.5-.23,12.56,4.98-13.41,1.6,13.1,3.3-13.09,3.16,13.41,1.29-12.51,5,13.45-.69-11.61,6.82,13.18-2.75-10.39,8.56,12.56-4.84-8.83,10.16,11.55-6.91-6.89,11.56,10.08-8.92-4.52,12.68,8.02-10.8-1.62,13.36,5.25-12.38,1.8,13.33,2-13.33,5.18,12.44-1.22-13.43,7.9,10.92-4.18-12.82,10.07,8.96-6.77-11.66,11.68,6.73-8.93-10.11,12.75,4.41-10.6-8.34,13.31,2.17-11.81-6.52,13.49.13-12.62-4.79,13.39-1.66-13.11-3.2,13.11-3.09-13.39-1.46,12.6-4.75-13.46.38,11.78-6.52-13.24,2.43,10.59-8.31-12.66,4.58,9.02-9.99-11.67,6.72,7.09-11.44-10.24,8.74,4.8-12.58-8.31,10.59,2.04-13.3-5.61,12.21-1.61-13.34-2.14,13.32c-1.96-7.56-6.51-18.87,3.77-16.22s64.53,2.09,64.53,2.09l1.82,13.19-8.7-10.08,5.42,12.17-11.03-7.46,8.16,10.54-12.38-4.94,10.02,8.8-13.04-2.78,11.24,7.19-13.3-.98,12.05,5.73-13.33.56,12.6,4.4-13.2,1.92,12.97,3.16-12.91,3.21,13.26,1.04-12.16,5.38,13.22-1.38-10.93,7.57,12.71-3.9-9.25,9.55,11.72-6.27-7.28,11.13,10.36-8.34-5.15,12.26,8.73-10.03-2.95,12.97,6.86-11.39-.62,13.28,4.67-12.45,1.98,13.15,1.98-13.17,5.27,12.23-1.25-13.27,7.91,10.72-4.09-12.69,9.97,8.85-6.56-11.6,11.51,6.72-8.66-10.14,12.56,4.47-10.33-8.43,13.14,2.25-11.58-6.62,13.34.18-12.42-4.86,13.24-1.65-12.94-3.23,12.91-3.44-13.28-1.33,12.13-5.58-13.3,1.13,10.82-7.82-12.8,3.77,8.99-9.86-11.77,6.3,6.85-11.46-10.34,8.44,4.62-12.53-8.69,10.14,2.42-13.13-6.88,11.44.21-13.35-4.82,12.45-2.24-13.16c28.05-4.44,46.84,14.06,46.84,14.06l14.99,2.72-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-12.45,3.67c-6.7-25.97-15.4-49.78-.72-69.91l2.68,12.96,2.65-12.97,2.63,12.97,2.81-12.93,2.38,13.02,3.15-12.86,1.95,13.09,3.66-12.72,1.32,13.17,4.38-12.49.43,13.22,5.36-12.1-.8,13.2,6.66-11.43-2.52,12.98,8.34-10.26-4.83,12.3,10.31-8.27-11.88,11.43,16.36-5.96-14.49,9.01,17.34-2.62-16.24,6.25,17.46.32-17.11,3.84,17.18,2.62-17.4,2.77,16.8,3.84-17.55,1.29,16.12,5.42-17.5-.69,14.91,7.34-17-3.19,13.01,9.37-15.85-5.88,10.59,11.05-9.92-8.84,3.87,12.71-8.18-10.48,1.82,13.17-6.68-11.5.26,13.29-5.49-12.11-.89,13.27-4.57-12.49-1.74,13.18-3.87-12.73-4.97,12.14-.73-11.94-8.23,10.91c8.16,7.03,55.21,11.6,60.35-2.06s3.08-54.48,11.89-69.01,42.97-11.16,51.69.15c5.36,6.95,2.81,16.35,0,17.47-8.08,3.23-11.95.45-11.95.45l11.14-4.7-11.98,1.63,9.73-7.18-11.27,4.37,7.8-9.24-9.95,6.87,5.43-10.8-8.05,9.02,2.7-11.78-5.66,10.68-.19-12.09-2.99,11.72-2.73-11.8-1.15,12.06-4.31-11.32.64,12.09-6.14-10.43,2.98,11.72-8.39-8.71,6.13,10.4-10.77-5.44,9.54,7.37-12.03-.84,11.62,3.32-11.69,3.17,12.11.17-10.59,5.88,11.83-2.62-9.01,8.1,10.95-5.17-6.95,9.92,9.39-7.64-4.1,11.39,6.67-10.07.14,12.07,1.98-11.88,4.06,11.46,1.84-12.02,2.33,11.92,4-11.47-.45,12.12,7.07-9.85-4.56,11.2,10.33-6.28-8.75,8.36,11.98-1.75-11.14,4.82,12,1.84-12.04,1.43,10.56,5.95-11.78-2.97,8.13,9.02-10.45-6.2,5.55,10.81-8.69-8.51,3,11.79-6.67-10.17.47,12.15-4.43-11.33-2.03,11.99-1.98-11.98-4.12,11.42.34-12.13-6.35,10.34,2.97-11.76-8.59,8.57,5.81-10.64-10.57,5.95,8.61-8.52-11.86,2.46,10.86-5.35-12.02-1.52"/>

    <path class="cls-1" d="M813.37,64.35l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-4.32-.88,3.34,2.84-3.29,2.71,1.9-3.86.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16c3.92-5.65,8.54-23.63,8.54-23.63l.83,4.37-.42-4.44,1.8,4.08-1.17-4.3,2.32,3.81-1.61-4.16,2.64,3.59-1.57-4.23,2.35,2.83-1.03-3.41,1.8,2.72-.92-3.6,1.8,2.94v-4.28l3.01,3.65-4.99,2.98,4.43.43-4.48,1.49,4.38,1.77-4.48,1.49,4.38,1.77-4.48,1.48,4.38,1.77-4.48,1.49,4.38,1.77-4.48,1.49,4.38,1.77-4.58.59,4.5,1.27-4.21,1.17,4.9,1.27s-6.96-.16-8.72,1.58l.7,1.93.71-1.93.71,1.93.71-1.93.7,1.93.71-1.93.71,1.93.71-1.93.71,1.93.71-1.93.71,1.93.71-1.93.71,1.93.71-1.93.71,1.93.71-1.93.71,1.93"/>`,

	`<path class="cls-1" d="M264.48,56.9l-13.07,4.12,15.23,2.16-12.91,5.88,14.36.52-12.32,7.65,14.5-.3-12.32,7.65,14.5-.3-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,13.56.92-10.95,4.8,12.24-.07-11.9,5.71,14.06.57-12.3-8.98,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.33-9.55h16.31l-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.5,1.67-14.33,2.57,16.49.54-12.75-9.35,15.54.64-13.01-8.53,15.54.64-13.01-8.52,15.54.64-13.01-8.52,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13-8.54,15.54.63c8.93-1.25,22.09-3.9,32.2-1.84l.77,13.37-7.78-10.91,3.99,12.79-10.17-8.72,6.84,11.53-11.82-6.31,9.02,9.92-12.79-4.02,10.57,8.25-13.27-1.97,11.66,6.62-13.41-.13,12.44,5.02-13.32,1.61,12.98,3.36-12.98,3.17,13.3,1.23-12.38,5.04,13.34-.76-11.47,6.86,13.05-2.84-10.2,8.63,12.38-5.01-8.5,10.31,11.22-7.24-6.3,11.77,9.49-9.39-3.64,12.84,7.22-11.23-.75,13.33,4.63-12.52,2.04,13.2,1.96-13.22,5.36,12.25-1.67-13.26,8.47,10.35-5.06-12.38,10.74,7.98-7.7-10.95,12.13,5.67-9.55-9.38,12.89,3.61-10.85-7.85,13.27,1.79-11.78-6.37,13.39.11-12.48-4.87,13.3-1.54-12.99-3.26,13.01-2.99-13.27-1.42,12.54-4.56-13.34.29,11.82-6.21-13.16,2.19,10.73-7.94-12.62,4.32,9.14-9.72-11.55,6.67,6.92-11.4-9.78,9.06,4.08-12.69-7.35,11.12.96-13.3-4.6,12.52-1.94-13.19-2.24,13.21c-2.61-7.94-.01-15.45,4.83-15.47,12.52-.05,27.96,9.7,33.48,20.95,5.09,10.38-9.34,58.87-9.34,58.87l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-14.17-58.91,21.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-4.83-55.93,32.73-71.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,14.94,1.39c-2.33-8.8-19.24-43.3,0-62.54,3.04-3.04,6.72-5.41,10.76-7.18"/>
	<path class="cls-1" d="M672.83,64.35l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-5.13-.4,4.15,2.36-4.5,3.01,1.67-3.57,2.26,3.57.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16c3.92.54,8.33-14.16,8.42-19.66l1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.36.77c2.26-1.51,2.48-1.89,2.48-1.89l-4.33,1.97,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.96,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.97c-3.84,2.12-4.84,3.78-4.84,3.78l1.27,2.79,1.26-2.79,1.26,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79"/>`,

	`<path class="cls-1" d="M97.56,61.25l-13.07,4.12,15.23,2.16-12.91,5.88,14.36.52-12.32,7.65,14.5-.3-12.32,7.65,14.5-.3-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,13.56.92-10.95,4.8,12.24-.07-11.9,5.71,14.06.57-12.3-8.98,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.33-9.55h16.31l-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.5,1.67-14.33,2.57,16.49.54-12.75-9.35,15.54.64-13.01-8.53,15.54.64-13.01-8.52,15.54.64-13.01-8.52,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13-8.54,15.54.63c8.93-1.25,22.09-3.9,32.2-1.84l.77,13.37-7.78-10.91,3.99,12.79-10.17-8.72,6.84,11.53-11.82-6.31,9.02,9.92-12.79-4.02,10.57,8.25-13.27-1.97,11.66,6.62-13.41-.13,12.44,5.02-13.32,1.61,12.98,3.36-12.98,3.17,13.3,1.23-12.38,5.04,13.34-.76-11.47,6.86,13.05-2.84-10.2,8.63,12.38-5.01-8.5,10.31,11.22-7.24-6.3,11.77,9.49-9.39-3.64,12.84,7.22-11.23-.75,13.33,4.63-12.52,2.04,13.2,1.96-13.22,5.36,12.25-1.67-13.26,8.47,10.35-5.06-12.38,10.74,7.98-7.7-10.95,12.13,5.67-9.55-9.38,12.89,3.61-10.85-7.85,13.27,1.79-11.78-6.37,13.39.11-12.48-4.87,13.3-1.54-12.99-3.26,13.01-2.99-13.27-1.42,12.54-4.56-13.34.29,11.82-6.21-13.16,2.19,10.73-7.94-12.62,4.32,9.14-9.72-11.55,6.67,6.92-11.4-9.78,9.06,4.08-12.69-7.35,11.12.96-13.3-4.6,12.52-1.94-13.19-2.24,13.21c-2.61-7.94-.01-15.45,4.83-15.47,12.52-.05,27.96,9.7,33.48,20.95,5.09,10.38-9.34,58.87-9.34,58.87l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-14.17-58.91,21.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-4.83-55.93,32.73-71.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,14.94,1.39c-2.33-8.8,1.63-45.79,23.78-61.61,6.9-4.93,21.09-4.98,28.44-1l-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22,7.21,9.07"/>

    <path class="cls-1" d="M560.88,55.51l-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.43,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.45,17.66-.64-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.84,15.19.5-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.48-13.02-7.85,17.56.53-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.83,19.56-.41-13.99-7.48,15.87.15-13.99-7.48,15.87.14-13.99-7.48,15.87.15-14-7.48,15.87.15-14-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.49,15.87.14,20.25,8.19-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.93c-5.17-2.06-8.98-41.24-.8-49.88l3.2-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.45,11.36c-19.34.43-41.37,6.83-49.74,17.95l2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.21,8.81,2.21-8.81,2.21,8.81,2.21-8.81c5.19,2.95,14.49,18.12-16.93,19.78-31.42,1.66-34.94,8.53-34.94,8.53l2.59,11.33,3.04-11.22,2.59,11.33,3.04-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.6,11.33,3.05-11.22c.62,5.6,5.7,9.64,5.7,9.64l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c15-.53,10.15-33.39,20.43-49.93l15.5,4.16-15.63,3.64,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.62,15.5,4.15-15.63,3.62,15.5,4.15-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.15-15.63,3.63c-2.64-17.19-10.28-50.06,7.78-72.61l2.33,8.06,2.54-8,2.09,8.13,2.8-7.91,1.8,8.19,3.11-7.79,1.43,8.27,3.5-7.63.94,8.33,4.01-7.37.28,8.38,4.68-6.96-.68,8.35,5.61-6.23-2.14,8.09,6.87-4.8-4.35,7.13,8.09-2.08-6.85,4.76,8.2,1.52-8.09,1.71,7.83,2.66-8.25.52,7.22,4.02-8.16-1.25,6.02,5.66-7.54-3.36,4.28,7.06-6.42-5.2,2.49,7.88-5.2-6.43,1.04,8.2-4.16-7.15-.03,8.27-3.35-7.56-.81,8.23-2.73-7.81-1.38,8.16-2.24-7.97-1.84,8.07-.65-8.05-.65,8.05-.65-8.05-.65,8.05-.65-8.05c-2.81,10.63,1.22,14.19,12.98,9.65,4.98-1.92,6.42-1.55,6.42-1.55l-6.67,5.81,8.48-2.64-6.66,5.82,8.47-2.64-6.28,6.45,8.09-3.28-7.93,6.37,9.74-3.21-7.39,6.58,9.2-3.41-9.64,5.32,11.45-2.15-9.35,5.88,11.15-2.71-8.32,5.63,11.86-4.24-2.99,5.22"/>

    <path class="cls-1" d="M844.1,65.48l1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.35.78-.1-1.56,1.36.77c2.26-1.51,2.48-1.89,2.48-1.89l-4.33,1.97,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.96,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.97,4.33,1.97-4.33,1.97c-3.84,2.12-4.84,3.78-4.84,3.78l1.27,2.79,1.26-2.79,1.26,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79,1.27-2.79,1.27,2.79c1.49-8.6,6.9-20.02,6.9-20.02l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-4.32-.88,3.34,2.84-3.29,2.71,1.9-3.86.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16"/>`,

	`<path class="cls-1" d="M61.56,59.25l-13.07,4.12,15.23,2.16-12.91,5.88,14.36.52-12.32,7.65,14.5-.3-12.32,7.65,14.5-.3-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,14.51-.29-12.32,7.66,13.56.92-10.95,4.8,12.24-.07-11.9,5.71,14.06.57-12.3-8.98,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.1-8.41,14.7.94-12.33-9.55h16.31l-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.48,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.3.27-12.47,6.99,14.5,1.67-14.33,2.57,16.49.54-12.75-9.35,15.54.64-13.01-8.53,15.54.64-13.01-8.52,15.54.64-13.01-8.52,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13.01-8.53,15.54.64-13-8.54,15.54.63c8.93-1.25,22.09-3.9,32.2-1.84l.77,13.37-7.78-10.91,3.99,12.79-10.17-8.72,6.84,11.53-11.82-6.31,9.02,9.92-12.79-4.02,10.57,8.25-13.27-1.97,11.66,6.62-13.41-.13,12.44,5.02-13.32,1.61,12.98,3.36-12.98,3.17,13.3,1.23-12.38,5.04,13.34-.76-11.47,6.86,13.05-2.84-10.2,8.63,12.38-5.01-8.5,10.31,11.22-7.24-6.3,11.77,9.49-9.39-3.64,12.84,7.22-11.23-.75,13.33,4.63-12.52,2.04,13.2,1.96-13.22,5.36,12.25-1.67-13.26,8.47,10.35-5.06-12.38,10.74,7.98-7.7-10.95,12.13,5.67-9.55-9.38,12.89,3.61-10.85-7.85,13.27,1.79-11.78-6.37,13.39.11-12.48-4.87,13.3-1.54-12.99-3.26,13.01-2.99-13.27-1.42,12.54-4.56-13.34.29,11.82-6.21-13.16,2.19,10.73-7.94-12.62,4.32,9.14-9.72-11.55,6.67,6.92-11.4-9.78,9.06,4.08-12.69-7.35,11.12.96-13.3-4.6,12.52-1.94-13.19-2.24,13.21c-2.61-7.94-.01-15.45,4.83-15.47,12.52-.05,27.96,9.7,33.48,20.95,5.09,10.38-9.34,58.87-9.34,58.87l15.55-2.52-6.3-3.43,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.99-11.81-7.84,14.14.98-11.81-7.84,14.14.98-11.81-7.85,11.47.48-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.9,14.15-.06-12.35,6.9,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.91,14.15-.06-12.35,6.92,18.32.76-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.96-12.36-8.1,14.75.96-12.36-8.11,14.75.95-12.36-8.11,12.52.09-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.14-12.92,7.14h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.15-12.92,7.15h14.76s-12.92,7.16-12.92,7.16l14.76.02c-10.05-25.87-14.17-58.91,21.94-61.4l-12.28,3.07,11.98,4.09-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.08-12.28,3.06,11.98,4.07-12.28,3.06,11.98,4.07-12.28,3.06c-6.17-.63-19.39-52.98-.55-69.34l2.79,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.76-11,2.8,11.29,3.77-11,2.8,11.29,3.77-11,2.81,11.29c-21.09,3.07-31.76,6.22-48.69,17.32l2.62,8.89,2.62-8.89,2.62,8.89,2.62-8.89,2.62,8.89,2.61-8.89,2.61,8.89,2.62-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89,2.61-8.89,2.61,8.89c-12.82.84-39.33,7.83-52.41,21.96l2.84,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.8-11.16,2.85,11.44,3.81-11.16,2.86,11.44c.36-27.64-4.83-55.93,32.73-71.57l-14.84,3.99,14.64,4.7-14.84,3.99,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.68-14.84,3.98,14.64,4.69-14.84,3.98,14.64,4.69-14.84,3.98c-8.49-7.37-19.13-59.23,10.22-80.87l-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.57,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.09-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.72,14.94-5.08-10.56,11.73,14.94-5.07-10.56,11.73c-22.5,0-32.58-86.92,9.19-81.93l-15.04,4.43,15.04,4.43-15.04,4.43,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,15.04,4.42-15.04,4.42,14.94,1.39c-2.33-8.8,1.63-45.79,23.78-61.61,6.9-4.93,21.09-4.98,28.44-1l-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22,10.82,6.04-14.1.81,12.16,7"/>
	
	<path class="cls-1" d="M568.66,84.7l13.07-2.34-13.18-1.51,12.33-4.9-13.18,1.45,10.79-7.71-12.4,4.7,8.51-10.17-10.89,7.57,5.98-11.84-9.09,9.67,3.66-12.76-7.33,11.07,1.67-13.17-5.69,12-.11-13.28-4.05,12.64-1.99-13.13-1.66,13.19-5.64-12.04,1.73,13.2-8.01-10.63,4.14,12.66-9.75-9.07,6.24,11.76-11.15-7.28,8.17,10.51-12.25-5.22,9.89,8.91-12.98-2.99,11.29,7.06-13.3-.74,12.3,5.1-13.25,1.36,12.93,3.22-12.96,3.16,13.21,1.86-12.54,4.55,13.34.25-11.81,6.2,13.21-1.78-10.57,8.13,12.63-4.26-8.65,10.14,11.36-6.96-6.03,11.88,9.37-9.48-3.05,12.97,6.95-11.37-.17,13.33,4.52-12.54,2.29,13.13,1.6-13.13,4.48,12.45-1.25-13.17,6.89,11.3-3.68-12.72,8.71,9.96-5.61-11.99,10.05,8.62-7.16-11.14,11.05,7.29-8.44-10.2,11.84,5.93-9.62-9.1,12.51,4.33-10.87-7.54,13.1,1.83-11.02-4.6c-6.42,3.14-19.73,2.45-14.89-3.81l.65,9.59,2.53-9.59.24,9.59,3.01-9.59-.24,9.59,2.48-9.59.29,9.59,2.82-8.97.68,7.12,1.69-8.84,1.08,8.84,2.34-9.31.43,9.31,2.8-7.84-.02,7.84,3.35-8.04.78,6.68c-2,1.61-1.25,5.13-1.25,5.13l-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32c7,5.14-1.21-52.33,29.91-69.89,10.36-5.84,15.1-2.16,15.1-2.16l.98,13.46-7.84-10.98,4.08,12.86-10.13-8.91,6.79,11.67-11.76-6.62,8.94,10.12-12.78-4.35,10.56,8.42-13.32-2.21,11.73,6.69-13.5-.23,12.56,4.98-13.41,1.6,13.1,3.3-13.09,3.16,13.41,1.29-12.51,5,13.45-.69-11.61,6.82,13.18-2.75-10.39,8.56,12.56-4.84-8.83,10.16,11.55-6.91-6.89,11.56,10.08-8.92-4.52,12.68,8.02-10.8-1.62,13.36,5.25-12.38,1.8,13.33,2-13.33,5.18,12.44-1.22-13.43,7.9,10.92-4.18-12.82,10.07,8.96-6.77-11.66,11.68,6.73-8.93-10.11,12.75,4.41-10.6-8.34,13.31,2.17-11.81-6.52,13.49.13-12.62-4.79,13.39-1.66-13.11-3.2,13.11-3.09-13.39-1.46,12.6-4.75-13.46.38,11.78-6.52-13.24,2.43,10.59-8.31-12.66,4.58,9.02-9.99-11.67,6.72,7.09-11.44-10.24,8.74,4.8-12.58-8.31,10.59,2.04-13.3-5.61,12.21-1.61-13.34-2.14,13.32c-1.96-7.56-6.51-18.87,3.77-16.22s64.53,2.09,64.53,2.09l1.82,13.19-8.7-10.08,5.42,12.17-11.03-7.46,8.16,10.54-12.38-4.94,10.02,8.8-13.04-2.78,11.24,7.19-13.3-.98,12.05,5.73-13.33.56,12.6,4.4-13.2,1.92,12.97,3.16-12.91,3.21,13.26,1.04-12.16,5.38,13.22-1.38-10.93,7.57,12.71-3.9-9.25,9.55,11.72-6.27-7.28,11.13,10.36-8.34-5.15,12.26,8.73-10.03-2.95,12.97,6.86-11.39-.62,13.28,4.67-12.45,1.98,13.15,1.98-13.17,5.27,12.23-1.25-13.27,7.91,10.72-4.09-12.69,9.97,8.85-6.56-11.6,11.51,6.72-8.66-10.14,12.56,4.47-10.33-8.43,13.14,2.25-11.58-6.62,13.34.18-12.42-4.86,13.24-1.65-12.94-3.23,12.91-3.44-13.28-1.33,12.13-5.58-13.3,1.13,10.82-7.82-12.8,3.77,8.99-9.86-11.77,6.3,6.85-11.46-10.34,8.44,4.62-12.53-8.69,10.14,2.42-13.13-6.88,11.44.21-13.35-4.82,12.45-2.24-13.16c28.05-4.44,46.84,14.06,46.84,14.06l14.99,2.72-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-12.45,3.67c-6.7-25.97-15.4-49.78-.72-69.91l2.68,12.96,2.65-12.97,2.63,12.97,2.81-12.93,2.38,13.02,3.15-12.86,1.95,13.09,3.66-12.72,1.32,13.17,4.38-12.49.43,13.22,5.36-12.1-.8,13.2,6.66-11.43-2.52,12.98,8.34-10.26-4.83,12.3,10.31-8.27-11.88,11.43,16.36-5.96-14.49,9.01,17.34-2.62-16.24,6.25,17.46.32-17.11,3.84,17.18,2.62-17.4,2.77,16.8,3.84-17.55,1.29,16.12,5.42-17.5-.69,14.91,7.34-17-3.19,13.01,9.37-15.85-5.88,10.59,11.05-9.92-8.84,3.87,12.71-8.18-10.48,1.82,13.17-6.68-11.5.26,13.29-5.49-12.11-.89,13.27-4.57-12.49-1.74,13.18-3.87-12.73-4.97,12.14-.73-11.94-8.23,10.91c8.16,7.03,55.21,11.6,60.35-2.06,5.14-13.66,3.08-54.48,11.89-69.01,8.81-14.54,42.97-11.16,51.69.15,5.36,6.95,2.81,16.35,0,17.47-8.08,3.23-11.95.45-11.95.45l11.14-4.7-11.98,1.63,9.73-7.18-11.27,4.37,7.8-9.24-9.95,6.87,5.43-10.8-8.05,9.02,2.7-11.78-5.66,10.68-.19-12.09-2.99,11.72-2.73-11.8-1.15,12.06-4.31-11.32.64,12.09-6.14-10.43,2.98,11.72-8.39-8.71,6.13,10.4-10.77-5.44,9.54,7.37-12.03-.84,11.62,3.32-11.69,3.17,12.11.17-10.59,5.88,11.83-2.62-9.01,8.1,10.95-5.17-6.95,9.92,9.39-7.64-4.1,11.39,6.67-10.07.14,12.07,1.98-11.88,4.06,11.46,1.84-12.02,2.33,11.92,4-11.47-.45,12.12,7.07-9.85-4.56,11.2,10.33-6.28-8.75,8.36,11.98-1.75-11.14,4.82,12,1.84-12.04,1.43,10.56,5.95-11.78-2.97,8.13,9.02-10.45-6.2,5.55,10.81-8.69-8.51,3,11.79-6.67-10.17.47,12.15-4.43-11.33-2.03,11.99-1.98-11.98-4.12,11.42.34-12.13-6.35,10.34,2.97-11.76-8.59,8.57,5.81-10.64-10.57,5.95,8.61-8.52-11.86,2.46,10.86-5.35-12.02-1.52"/>
	
	<path class="cls-1" d="M890.31,75.08l-2.16-4.84-1.36,5.12-.55-5.26-3,4.36,1.45-5.08-4.54,2.69,3.61-3.85-5.27.24,4.96-1.83-5.08-1.31,5.21-.6-4.86-1.98,5.23.25-4.36-2.91,4.99,1.56-3.23-4.11,4.05,3.28-1.28-5.06,2.36,4.66.7-5.18.75,5.16,1.71-4.93-.36,5.2,2.87-4.35-1.83,4.87,4.12-3.17-3.43,3.91,4.98-1.49-4.56,2.52,5.21.09-5.06,1.26,5.15,2.4-5.18,2.27,4.89,2.87-5.47,1.44,4.17,3.83-5.64-.13,2.53,5.04-5.05-2.49-.02,5.63-3.52-4.42-2.04,5.27c.24-4.56-.89-6.69-.89-6.69"/>`,

	`<path class="cls-2" d="M368.13,56.1l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-13.18-.86-31.93-78.71,12.66-78.71,34.56,0,36.91,3.54,36.91,10.07l-9.38-3.65,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.14,8.66-9.39-3.64,5.14,8.66-9.39-3.64c4.25-5.02,16.33-16.42,23.98-14.83l-5.3,6.46,8.04-2.27-5.3,6.45,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.26-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.29,6.46,8.04-2.26-5.29,6.47,9.58-2.18c0-17.71,1.62-71.71,10.66-71.71,6.15,0,14,2.85,14,2.85l-14,2.55,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.69-14,3.69,14,3.68-14,3.69,14,3.69-14,3.69,14,3.69-14,3.69c5.98,1.72,13.89,3.12,20.51,0s-2.18-59.98,1.45-70.15,18.48-1.56,18.48-1.56l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-3.49-.05,7.17-72.84,7.17-72.84l3.43,12.58,3.26-12.63,3.41,12.58,3.53-12.55,2.89,12.71,4.31-12.31,1.77,12.91,5.71-11.72-.2,13.02,7.86-10.39-3.31,12.57,10.48-7.7-7.12,10.87,12.41-3.87-10.14,8.16,13.01-.36-13.8,5.95,14.9,1.78-14.65,3.63,14.67,4.02-15.61,3.11,14.71,4.82-16.27.82,14,7.24-14.9-3.02,10.56,10.75-11.7-5.77,5.07,12.03-9.37-9.11,1.44,12.98-6.82-11.16-1.28,13.01-4.84-12.16-3.05,12.72-3.47-12.63-4.18,12.4-2.54-12.85-4.92,12.13c2.86,4.68,55.51-15.35,59.55-30.86,4.04-15.51-1.29-30.04,8.08-41.51,9.37-11.47,41.51-7.11,48.29,1.45,6.78,8.56,3.9,19.89-8.22,19.47l7.58-10.87-10.67,7.85,7.22-11.11-10.34,8.28,6.66-11.45-9.84,8.87,5.83-11.9-9.02,9.7,4.45-12.48-7.45,10.93,1.72-13.11-3.7,12.62-3.12-12.79,1.01,13.16-6.38-11.55,3.8,12.64-8.42-10.17,5.94,11.8-10.04-8.57,7.96,10.52-11.56-6.36,10.24,8.29-12.91-2.58,12.58,3.67-12.66,3.67,13.19-1.23-11.14,7.16,12.63-4.04-9.64,9.11,11.73-6.18-7.87,10.67,10.32-8.3-5.38,12.11,7.89-10.62-1.51,13.14,3.68-12.68,1.69,13.12,3.65-12.72-.34,13.22,5.62-11.98-2.56,12.97,7.74-10.72-5.23,12.13,10.13-8.48-8.51,10.07,12.38-4.53-11.69,6.05,13.14.84-13.18,1.09,11.66,6.27-12.76-3.63,9.29,9.47-11.42-6.78,6.9,11.34-9.72-9.04,4.43,12.52-7.65-10.85,1.65,13.17-4.99-12.3-1.62,13.17-1.64-13.14-4.24,12.55.92-13.22-6.5,11.54,3.32-12.83-8.5,10.16,5.7-11.95-10.41,8.19,8.3-10.3-12.23,5.02,11.23-6.89-13.14-.56"/>

    <path class="cls-2" d="M600.68,62.63l-1.51-2.44-1.51,2.44-1.51-2.44-1.51,2.44-1.51-2.44-1.51,2.44-2.28-2.17.28.56c.62,1.22,0,2.71-1.31,3.13l-.32.1,1.86,2.29-2.81.9,1.86,2.29-2.82.9,1.87,1.61,1.13,1.15,1.96-2.62,2.12,2.49,2.63-1.96.8,3.11,3.19.31-1.97,2.6,2.16,3.11-3.23,1.82-.35,3.7-3.48-1.4-2.89,2.36-2.32-2.98-3.51,1.39"/>`,

	`<path class="cls-1" d="M215.25,55.99l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-13.18-.86-31.93-78.71,12.66-78.71,34.56,0,36.91,3.54,36.91,10.07l-9.38-3.65,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.14,8.66-9.39-3.64,5.14,8.66-9.39-3.64c4.25-5.02,16.33-16.42,23.98-14.83l-5.3,6.46,8.04-2.27-5.3,6.45,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.26-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.29,6.46,8.04-2.26-5.29,6.47,9.58-2.18c0-17.71,1.62-71.71,10.66-71.71,6.15,0,14,2.85,14,2.85l-14,2.55,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.69-14,3.69,14,3.68-14,3.69,14,3.69-14,3.69,14,3.69-14,3.69c5.98,1.72,13.89,3.12,20.51,0,6.62-3.12-2.18-59.98,1.45-70.15s18.48-1.56,18.48-1.56l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-3.49-.05,7.17-72.84,7.17-72.84l3.43,12.58,3.26-12.63,3.41,12.58,3.53-12.55,2.89,12.71,4.31-12.31,1.77,12.91,5.71-11.72-.2,13.02,7.86-10.39-3.31,12.57,10.48-7.7-7.12,10.87,12.41-3.87-10.14,8.16,13.01-.36-13.8,5.95,14.9,1.78-14.65,3.63,14.67,4.02-15.61,3.11,14.71,4.82-16.27.82,14,7.24-14.9-3.02,10.56,10.75-11.7-5.77,5.07,12.03-9.37-9.11,1.44,12.98-6.82-11.16-1.28,13.01-4.84-12.16-3.05,12.72-3.47-12.63-4.18,12.4-2.54-12.85-4.92,12.13c2.86,4.68,55.51-15.35,59.55-30.86,4.04-15.51-1.29-30.04,8.08-41.51,9.37-11.47,41.51-7.11,48.29,1.45,6.78,8.56,3.9,19.89-8.22,19.47l7.58-10.87-10.67,7.85,7.22-11.11-10.34,8.28,6.66-11.45-9.84,8.87,5.83-11.9-9.02,9.7,4.45-12.48-7.45,10.93,1.72-13.11-3.7,12.62-3.12-12.79,1.01,13.16-6.38-11.55,3.8,12.64-8.42-10.17,5.94,11.8-10.04-8.57,7.96,10.52-11.56-6.36,10.24,8.29-12.91-2.58,12.58,3.67-12.66,3.67,13.19-1.23-11.14,7.16,12.63-4.04-9.64,9.11,11.73-6.18-7.87,10.67,10.32-8.3-5.38,12.11,7.89-10.62-1.51,13.14,3.68-12.68,1.69,13.12,3.65-12.72-.34,13.22,5.62-11.98-2.56,12.97,7.74-10.72-5.23,12.13,10.13-8.48-8.51,10.07,12.38-4.53-11.69,6.05,13.14.84-13.18,1.09,11.66,6.27-12.76-3.63,9.29,9.47-11.42-6.78,6.9,11.34-9.72-9.04,4.43,12.52-7.65-10.85,1.65,13.17-4.99-12.3-1.62,13.17-1.64-13.14-4.24,12.55.92-13.22-6.5,11.54,3.32-12.83-8.5,10.16,5.7-11.95-10.41,8.19,8.3-10.3-12.23,5.02,11.23-6.89-13.14-.56c23.05-1.76,83.74-54.62,83.74-54.62l12.92,4.99-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22c9.94,10.31,29.61,3.19,37.6-12.43,14.73-28.78,1.89-55.02,9.04-58.58,1.56-.77,13.45,1.17,13.45,1.17l-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.43,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.44,15.13-.12-13.17,7.45,17.66-.64-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.84,15.19.5-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.49-13.02-7.85,15.2.48-13.02-7.85,17.56.53-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.82,15.34.62-13.76,6.83,19.56-.41-13.99-7.48,15.87.15-13.99-7.48,15.87.14-13.99-7.48,15.87.15-14-7.48,15.87.15-14-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.48,15.87.14-13.99-7.49,15.87.14,20.25,8.19-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.92,11.69,2.92-11.69,2.93c-5.17-2.06-8.98-41.24-.8-49.88l3.2-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.45,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.44,11.36,3.19-11.18,2.45,11.36c-19.34.43-41.37,6.83-49.74,17.95l2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.2,8.81,2.2-8.81,2.21,8.81,2.21-8.81,2.21,8.81,2.21-8.81c5.19,2.95,14.49,18.12-16.93,19.78-31.42,1.66-34.94,8.53-34.94,8.53l2.59,11.33,3.04-11.22,2.59,11.33,3.04-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.59,11.33,3.05-11.22,2.6,11.33,3.05-11.22c.62,5.6,5.7,9.64,5.7,9.64l14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.32,14.34,1.37-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.37-11.76-8.33,14.34,1.36-11.76-8.33,14.34,1.36-11.75-8.33,13.05.35-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.96,7.56,14.13-.72-11.96,7.57,14.13-.72-11.95,7.57,14.13-.71c-7.7,6.18-54.53,1.44-46.61-23.04l1.65,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.65,6.63,1.65-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.66,6.63,1.66-6.63,1.67,6.63,1.67-6.63c15-.53,10.15-33.39,20.43-49.93l15.5,4.16-15.63,3.64,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.16-15.63,3.62,15.5,4.15-15.63,3.62,15.5,4.15-15.63,3.63,15.5,4.16-15.63,3.63,15.5,4.15-15.63,3.63c-2.64-17.19-10.28-50.06,7.78-72.61l2.33,8.06,2.54-8,2.09,8.13,2.8-7.91,1.8,8.19,3.11-7.79,1.43,8.27,3.5-7.63.94,8.33,4.01-7.37.28,8.38,4.68-6.96-.68,8.35,5.61-6.23-2.14,8.09,6.87-4.8-9.01,7.05,12.75-2-10.12,4.33,11.48,1.95-11.37,1.28,11.11,3.09-11.52.09,10.5,4.45-11.44-1.68,9.29,6.08-10.74-4.21,7.47,7.91-10.02-6.32,6.08,9-7.54-7.43,3.39,9.21-5.48-8.59,1.29,9.72-3.56-9.27-.6,9.94-2.71-9.32-1.41,9.66-2.22-9.48-1.86,9.58-.63-9.56-.67,9.56-.63-9.56-.67,9.56-.63-9.56c-2.81,10.63,1.19,15.7,12.96,11.16,4.98-1.92,6.42-1.55,6.42-1.55l-6.67,5.81,8.48-2.64-6.66,5.82,8.47-2.64-6.28,6.45,8.09-3.28-7.93,6.37,9.74-3.21-7.39,6.58,9.2-3.41-9.64,5.32,11.45-2.15-9.35,5.88,11.15-2.71-8.32,5.63,11.86-4.24-2.99,5.22"/>

    <path class="cls-1" d="M766.08,65.88l3.21-1.94-1.01-3.61,3.76.12,1-3.62,3.12,2.06,2.96-2.29.79,3.63,3.51.39-2.16,2.76,2.11,2.8-3.5.52v3.54s-3.2-1.5-3.2-1.5l-.44.31c-1,.72-.94,2.22.11,2.86h0s2.46-2.16,2.46-2.16l.53,3.21,3.12-.95-1.29,2.96,2.98,1.24-2.86,1.6,1.4,3.75-3.97.4-1.44,3.72-3.18-2.39-3.63,1.62-.49-3.97-3.78-1.26"/>`,

	`<path class="cls-1" d="M183.67,59.19l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-13.18-.86-31.93-78.71,12.66-78.71,34.56,0,36.91,3.54,36.91,10.07l-9.38-3.65,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.39-3.64,5.15,8.65-9.38-3.65,5.15,8.65-9.39-3.64,5.14,8.66-9.39-3.64,5.14,8.66-9.39-3.64c4.25-5.02,16.33-16.42,23.98-14.83l-5.3,6.46,8.04-2.27-5.3,6.45,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.26-5.3,6.46,8.04-2.27-5.3,6.46,8.04-2.27-5.29,6.46,8.04-2.26-5.29,6.47,9.58-2.18c0-17.71,1.62-71.71,10.66-71.71,6.15,0,14,2.85,14,2.85l-14,2.55,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.68-14,3.68,14,3.69-14,3.69,14,3.68-14,3.69,14,3.69-14,3.69,14,3.69-14,3.69c5.98,1.72,13.89,3.12,20.51,0,6.62-3.12-2.18-59.98,1.45-70.15s18.48-1.56,18.48-1.56l-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.77-14.34,3.77,14.34,3.78-14.34,3.78,14.34,3.77-14.34,3.78,14.34,3.78-14.34,3.78,14.34,3.78-14.34,3.78c-3.49-.05,7.17-72.84,7.17-72.84l3.43,12.58,3.26-12.63,3.41,12.58,3.53-12.55,2.89,12.71,4.31-12.31,1.77,12.91,5.71-11.72-.2,13.02,7.86-10.39-3.31,12.57,10.48-7.7-7.12,10.87,12.41-3.87-10.14,8.16,13.01-.36-13.8,5.95,14.9,1.78-14.65,3.63,14.67,4.02-15.61,3.11,14.71,4.82-16.27.82,14,7.24-14.9-3.02,10.56,10.75-11.7-5.77,5.07,12.03-9.37-9.11,1.44,12.98-6.82-11.16-1.28,13.01-4.84-12.16-3.05,12.72-3.47-12.63-4.18,12.4-2.54-12.85-4.92,12.13c2.86,4.68,55.51-15.35,59.55-30.86,4.04-15.51-1.29-30.04,8.08-41.51,9.37-11.47,41.51-7.11,48.29,1.45s3.9,19.89-8.22,19.47l7.58-10.87-10.67,7.85,7.22-11.11-10.34,8.28,6.66-11.45-9.84,8.87,5.83-11.9-9.02,9.7,4.45-12.48-7.45,10.93,1.72-13.11-3.7,12.62-3.12-12.79,1.01,13.16-6.38-11.55,3.8,12.64-8.42-10.17,5.94,11.8-10.04-8.57,7.96,10.52-11.56-6.36,10.24,8.29-12.91-2.58,12.58,3.67-12.66,3.67,13.19-1.23-11.14,7.16,12.63-4.04-9.64,9.11,11.73-6.18-7.87,10.67,10.32-8.3-5.38,12.11,7.89-10.62-1.51,13.14,3.68-12.68,1.69,13.12,3.65-12.72-.34,13.22,5.62-11.98-2.56,12.97,7.74-10.72-5.23,12.13,10.13-8.48-8.51,10.07,12.38-4.53-11.69,6.05,13.14.84-13.18,1.09,11.66,6.27-12.76-3.63,9.29,9.47-11.42-6.78,6.9,11.34-9.72-9.04,4.43,12.52-7.65-10.85,1.65,13.17-4.99-12.3-1.62,13.17-1.64-13.14-4.24,12.55.92-13.22-6.5,11.54,3.32-12.83-8.5,10.16,5.7-11.95-10.41,8.19,8.3-10.3-12.23,5.02,11.23-6.89-13.14-.56c23.05-1.76,83.74-54.62,83.74-54.62l12.92,4.99-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.29-11.8-.23,8.4,8.3-11.8-.22,12.31,8.27"/>
    <path class="cls-1" d="M489.15,86.15l13.07-2.34-13.18-1.51,12.33-4.9-13.18,1.45,10.79-7.71-12.4,4.7,8.51-10.17-10.89,7.57,5.98-11.84-9.09,9.67,3.66-12.76-7.33,11.07,1.67-13.17-5.69,12-.11-13.28-4.05,12.64-1.99-13.13-1.66,13.19-5.64-12.04,1.73,13.2-8.01-10.63,4.14,12.66-9.75-9.07,6.24,11.76-11.15-7.28,8.17,10.51-12.25-5.22,9.89,8.91-12.98-2.99,11.29,7.06-13.3-.74,12.3,5.1-13.25,1.36,12.93,3.22-12.96,3.16,13.21,1.86-12.54,4.55,13.34.25-11.81,6.2,13.21-1.78-10.57,8.13,12.63-4.26-8.65,10.14,11.36-6.96-6.03,11.88,9.37-9.48-3.05,12.97,6.95-11.37-.17,13.33,4.52-12.54,2.29,13.13,1.6-13.13,4.48,12.45-1.25-13.17,6.89,11.3-3.68-12.72,8.71,9.96-5.61-11.99,10.05,8.62-7.16-11.14,11.05,7.29-8.44-10.2,11.84,5.93-9.62-9.1,12.51,4.33-10.87-7.54,13.1,1.83-11.02-4.6c-6.42,3.14-19.73,2.45-14.89-3.81l.65,9.59,2.53-9.59.24,9.59,3.01-9.59-.24,9.59,2.48-9.59.29,9.59,2.82-8.97.68,7.12,1.69-8.84,1.08,8.84,2.34-9.31.43,9.31,2.8-7.84-.02,7.84,3.35-8.04.78,6.68c-2,1.61-1.25,5.13-1.25,5.13l-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32,6.36,1.34-6.07,2.32c7,5.14-1.21-52.33,29.91-69.89,10.36-5.84,15.1-2.16,15.1-2.16l.98,13.46-7.84-10.98,4.08,12.86-10.13-8.91,6.79,11.67-11.76-6.62,8.94,10.12-12.78-4.35,10.56,8.42-13.32-2.21,11.73,6.69-13.5-.23,12.56,4.98-13.41,1.6,13.1,3.3-13.09,3.16,13.41,1.29-12.51,5,13.45-.69-11.61,6.82,13.18-2.75-10.39,8.56,12.56-4.84-8.83,10.16,11.55-6.91-6.89,11.56,10.08-8.92-4.52,12.68,8.02-10.8-1.62,13.36,5.25-12.38,1.8,13.33,2-13.33,5.18,12.44-1.22-13.43,7.9,10.92-4.18-12.82,10.07,8.96-6.77-11.66,11.68,6.73-8.93-10.11,12.75,4.41-10.6-8.34,13.31,2.17-11.81-6.52,13.49.13-12.62-4.79,13.39-1.66-13.11-3.2,13.11-3.09-13.39-1.46,12.6-4.75-13.46.38,11.78-6.52-13.24,2.43,10.59-8.31-12.66,4.58,9.02-9.99-11.67,6.72,7.09-11.44-10.24,8.74,4.8-12.58-8.31,10.59,2.04-13.3-5.61,12.21-1.61-13.34-2.14,13.32c-1.96-7.56-6.51-18.87,3.77-16.22s64.53,2.09,64.53,2.09l1.82,13.19-8.7-10.08,5.42,12.17-11.03-7.46,8.16,10.54-12.38-4.94,10.02,8.8-13.04-2.78,11.24,7.19-13.3-.98,12.05,5.73-13.33.56,12.6,4.4-13.2,1.92,12.97,3.16-12.91,3.21,13.26,1.04-12.16,5.38,13.22-1.38-10.93,7.57,12.71-3.9-9.25,9.55,11.72-6.27-7.28,11.13,10.36-8.34-5.15,12.26,8.73-10.03-2.95,12.97,6.86-11.39-.62,13.28,4.67-12.45,1.98,13.15,1.98-13.17,5.27,12.23-1.25-13.27,7.91,10.72-4.09-12.69,9.97,8.85-6.56-11.6,11.51,6.72-8.66-10.14,12.56,4.47-10.33-8.43,13.14,2.25-11.58-6.62,13.34.18-12.42-4.86,13.24-1.65-12.94-3.23,12.91-3.44-13.28-1.33,12.13-5.58-13.3,1.13,10.82-7.82-12.8,3.77,8.99-9.86-11.77,6.3,6.85-11.46-10.34,8.44,4.62-12.53-8.69,10.14,2.42-13.13-6.88,11.44.21-13.35-4.82,12.45-2.24-13.16c28.05-4.44,46.84,14.06,46.84,14.06l14.99,2.72-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.58-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-14.69,3.74,14.69,3.59-12.45,3.67c-6.7-25.97-15.4-49.78-.72-69.91l2.68,12.96,2.65-12.97,2.63,12.97,2.81-12.93,2.38,13.02,3.15-12.86,1.95,13.09,3.66-12.72,1.32,13.17,4.38-12.49.43,13.22,5.36-12.1-.8,13.2,6.66-11.43-2.52,12.98,8.34-10.26-4.83,12.3,10.31-8.27-11.88,11.43,16.36-5.96-14.49,9.01,17.34-2.62-16.24,6.25,17.46.32-17.11,3.84,17.18,2.62-17.4,2.77,16.8,3.84-17.55,1.29,16.12,5.42-17.5-.69,14.91,7.34-17-3.19,13.01,9.37-15.85-5.88,10.59,11.05-9.92-8.84,3.87,12.71-8.18-10.48,1.82,13.17-6.68-11.5.26,13.29-5.49-12.11-.89,13.27-4.57-12.49-1.74,13.18-3.87-12.73-4.97,12.14-.73-11.94-8.23,10.91c8.16,7.03,55.21,11.6,60.35-2.06,5.14-13.66,3.08-54.48,11.89-69.01,8.81-14.54,42.97-11.16,51.69.15,5.36,6.95,2.81,16.35,0,17.47-8.08,3.23-11.95.45-11.95.45l11.14-4.7-11.98,1.63,9.73-7.18-11.27,4.37,7.8-9.24-9.95,6.87,5.43-10.8-8.05,9.02,2.7-11.78-5.66,10.68-.19-12.09-2.99,11.72-2.73-11.8-1.15,12.06-4.31-11.32.64,12.09-6.14-10.43,2.98,11.72-8.39-8.71,6.13,10.4-10.77-5.44,9.54,7.37-12.03-.84,11.62,3.32-11.69,3.17,12.11.17-10.59,5.88,11.83-2.62-9.01,8.1,10.95-5.17-6.95,9.92,9.39-7.64-4.1,11.39,6.67-10.07.14,12.07,1.98-11.88,4.06,11.46,1.84-12.02,2.33,11.92,4-11.47-.45,12.12,7.07-9.85-4.56,11.2,10.33-6.28-8.75,8.36,11.98-1.75-11.14,4.82,12,1.84-12.04,1.43,10.56,5.95-11.78-2.97,8.13,9.02-10.45-6.2,5.55,10.81-8.69-8.51,3,11.79-6.67-10.17.47,12.15-4.43-11.33-2.03,11.99-1.98-11.98-4.12,11.42.34-12.13-6.35,10.34,2.97-11.76-8.59,8.57,5.81-10.64-10.57,5.95,8.61-8.52-11.86,2.46,10.86-5.35-12.02-1.52"/>

    <path class="cls-1" d="M803.24,70.4l4.18-.6-4.1-1,4.22-.17-3.96-1.44,4.2.34-3.74-1.95,4.11.95-3.37-2.54,3.86,1.68-2.78-3.16,3.39,2.5-1.94-3.74,2.65,3.27-.93-4.11,1.76,3.83.06-4.21.9,4.12.74-4.13.09,4.2,1.37-3.97-.57,4.16,1.97-3.71-1.22,4.02,2.54-3.34-1.87,3.76,3.08-2.85-2.51,3.36,3.56-2.22-3.12,2.8,3.94-1.45-3.64,2.08,4.16-.56-4.01,1.23,4.18.35-4.26,1.11,3.64,2.48-4.4-.3,2.8,3.4-4.22-1.31,2.15,3.85-4.01-1.86,1.78,4.04-3.89-2.09,1.67,4.09-3.9-2.08,1.83,4.02-4.05-1.76,2.34,3.73-4.32-.88.03,2.81c.01,1.56,1.2,2.87,2.75,3.05h0s.82-4.16.82-4.16l.82,4.16.82-4.16.82,4.16.82-4.16.82,4.16.82-4.16.83,4.16.82-4.16.82,4.16.82-4.16.83,4.16.83-4.16.83,4.16.83-4.16"/>`,
]