/**
 * Motion boot script (BUILD-PROMPT §7.5 content safety rules, §7.11 tiers).
 *
 * Inlined in <head> so it runs before first paint. It sets classes on <html>:
 *  - `js`          JavaScript runs (the Build Meter readout depends on it).
 *  - `js-motion`   motion is allowed. Only under this class may CSS put content
 *                  into its pre-animation state. Never set with reduced motion.
 *  - `motion-lite` low tier: Save-Data, a low-memory or low-core device, or a
 *                  GPU tier of 0 measured earlier in the session. The scaffold
 *                  reveal becomes a 200 ms fade.
 *
 * Failsafe: if the motion runtime hasn't started (it adds `motion-ready`)
 * within FAILSAFE_MS, `js-motion` is removed again, so no content can stay
 * hidden because a script failed or a slow device is still hydrating.
 *
 * What is on screen when the HTML has loaded counts as already built: at
 * DOMContentLoaded, sections whose top is inside the first viewport are set
 * to their final state, so the runtime's hydration time can never keep
 * visible text hidden.
 *
 * `?motion=off|lite|full` overrides the decision (for review and tests).
 *
 * Kept as a plain ES5 string: it ships inline on every page, and the unit
 * tests evaluate this exact string.
 */
export const MOTION_FAILSAFE_MS = 2500;

/** sessionStorage key where the 3D quality detection caches the GPU tier. */
export const GPU_TIER_KEY = 'tiltava_gpu_tier';

export const MOTION_BOOT_SCRIPT = `(function(){var c=document.documentElement.classList;c.add('js');try{var q=/[?&]motion=(off|lite|full)/.exec(location.search),o=q&&q[1];if(o==='off')return;if(!o&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var n=navigator,k=n.connection,l=o==='lite';if(!o){l=!!(k&&k.saveData)||(n.deviceMemory>0&&n.deviceMemory<=2)||(n.hardwareConcurrency>0&&n.hardwareConcurrency<=2);try{if(sessionStorage.getItem('${GPU_TIER_KEY}')==='0')l=true}catch(e){}}c.add('js-motion');if(l)c.add('motion-lite');document.addEventListener('DOMContentLoaded',function(){var s=document.querySelectorAll('[data-build][data-hoist-content]'),h=window.innerHeight;for(var i=0;i<s.length;i++)if(s[i].getBoundingClientRect().top<h)s[i].setAttribute('data-build-state','done')});setTimeout(function(){if(!c.contains('motion-ready'))c.remove('js-motion','motion-lite')},${MOTION_FAILSAFE_MS})}catch(e){}})();`;
