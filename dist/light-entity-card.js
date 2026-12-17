function t(t,e,i,s){var r,n=arguments.length,o=n<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(t,e,i,s);else for(var a=t.length-1;a>=0;a--)(r=t[a])&&(o=(n<3?r(o):n>3?r(e,i,o):r(e,i))||o);return n>3&&o&&Object.defineProperty(e,i,o),o}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let n=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=r.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&r.set(e,t))}return t}toString(){return this.cssText}};const o=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new n("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:a,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:l,getOwnPropertySymbols:d,getPrototypeOf:p}=Object,u=globalThis,_=u.trustedTypes,f=_?_.emptyScript:"",g=u.reactiveElementPolyfillSupport,m=(t,e)=>t,y={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},$=(t,e)=>!a(t,e),v={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=v){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&c(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:r}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const n=s?.call(this);r?.call(this,e),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??v}static _$Ei(){if(this.hasOwnProperty(m("elementProperties")))return;const t=p(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(m("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(m("properties"))){const t=this.properties,e=[...l(t),...d(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(o(t))}else void 0!==t&&e.push(o(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),r=e.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const r=(void 0!==i.converter?.toAttribute?i.converter:y).toAttribute(e,i.type);this._$Em=t,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),r="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:y;this._$Em=s;const n=r.fromAttribute(e,t.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(void 0!==t){const n=this.constructor;if(!1===s&&(r=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??$)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==r||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[m("elementProperties")]=new Map,w[m("finalized")]=new Map,g?.({ReactiveElement:w}),(u.reactiveElementVersions??=[]).push("2.1.2");const b=globalThis,S=t=>t,A=b.trustedTypes,E=A?A.createPolicy("lit-html",{createHTML:t=>t}):void 0,x="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,P="?"+C,k=`<${P}>`,O=document,T=()=>O.createComment(""),U=t=>null===t||"object"!=typeof t&&"function"!=typeof t,N=Array.isArray,M="[ \t\n\f\r]",H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,I=/-->/g,W=/>/g,j=RegExp(`>|${M}(?:([^\\s"'>=/]+)(${M}*=${M}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),R=/'/g,V=/"/g,L=/^(?:script|style|textarea|title)$/i,B=(t=>(e,...i)=>({_$litType$:t,strings:e,values:i}))(1),z=Symbol.for("lit-noChange"),F=Symbol.for("lit-nothing"),D=new WeakMap,q=O.createTreeWalker(O,129);function K(t,e){if(!N(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==E?E.createHTML(e):e}const J=(t,e)=>{const i=t.length-1,s=[];let r,n=2===e?"<svg>":3===e?"<math>":"",o=H;for(let e=0;e<i;e++){const i=t[e];let a,c,h=-1,l=0;for(;l<i.length&&(o.lastIndex=l,c=o.exec(i),null!==c);)l=o.lastIndex,o===H?"!--"===c[1]?o=I:void 0!==c[1]?o=W:void 0!==c[2]?(L.test(c[2])&&(r=RegExp("</"+c[2],"g")),o=j):void 0!==c[3]&&(o=j):o===j?">"===c[0]?(o=r??H,h=-1):void 0===c[1]?h=-2:(h=o.lastIndex-c[2].length,a=c[1],o=void 0===c[3]?j:'"'===c[3]?V:R):o===V||o===R?o=j:o===I||o===W?o=H:(o=j,r=void 0);const d=o===j&&t[e+1].startsWith("/>")?" ":"";n+=o===H?i+k:h>=0?(s.push(a),i.slice(0,h)+x+i.slice(h)+C+d):i+C+(-2===h?e:d)}return[K(t,n+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class Z{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,n=0;const o=t.length-1,a=this.parts,[c,h]=J(t,e);if(this.el=Z.createElement(c,i),q.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=q.nextNode())&&a.length<o;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(x)){const e=h[n++],i=s.getAttribute(t).split(C),o=/([.?@])?(.*)/.exec(e);a.push({type:1,index:r,name:o[2],strings:i,ctor:"."===o[1]?tt:"?"===o[1]?et:"@"===o[1]?it:X}),s.removeAttribute(t)}else t.startsWith(C)&&(a.push({type:6,index:r}),s.removeAttribute(t));if(L.test(s.tagName)){const t=s.textContent.split(C),e=t.length-1;if(e>0){s.textContent=A?A.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],T()),q.nextNode(),a.push({type:2,index:++r});s.append(t[e],T())}}}else if(8===s.nodeType)if(s.data===P)a.push({type:2,index:r});else{let t=-1;for(;-1!==(t=s.data.indexOf(C,t+1));)a.push({type:7,index:r}),t+=C.length-1}r++}}static createElement(t,e){const i=O.createElement("template");return i.innerHTML=t,i}}function G(t,e,i=t,s){if(e===z)return e;let r=void 0!==s?i._$Co?.[s]:i._$Cl;const n=U(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),void 0===n?r=void 0:(r=new n(t),r._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=r:i._$Cl=r),void 0!==r&&(e=G(t,r._$AS(t,e.values),r,s)),e}class Y{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??O).importNode(e,!0);q.currentNode=s;let r=q.nextNode(),n=0,o=0,a=i[0];for(;void 0!==a;){if(n===a.index){let e;2===a.type?e=new Q(r,r.nextSibling,this,t):1===a.type?e=new a.ctor(r,a.name,a.strings,this,t):6===a.type&&(e=new st(r,this,t)),this._$AV.push(e),a=i[++o]}n!==a?.index&&(r=q.nextNode(),n++)}return q.currentNode=O,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class Q{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=F,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=G(this,t,e),U(t)?t===F||null==t||""===t?(this._$AH!==F&&this._$AR(),this._$AH=F):t!==this._$AH&&t!==z&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>N(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==F&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(O.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=Z.createElement(K(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new Y(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=D.get(t.strings);return void 0===e&&D.set(t.strings,e=new Z(t)),e}k(t){N(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const r of t)s===e.length?e.push(i=new Q(this.O(T()),this.O(T()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=S(t).nextSibling;S(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class X{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=F,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=F}_$AI(t,e=this,i,s){const r=this.strings;let n=!1;if(void 0===r)t=G(this,t,e,0),n=!U(t)||t!==this._$AH&&t!==z,n&&(this._$AH=t);else{const s=t;let o,a;for(t=r[0],o=0;o<r.length-1;o++)a=G(this,s[i+o],e,o),a===z&&(a=this._$AH[o]),n||=!U(a)||a!==this._$AH[o],a===F?t=F:t!==F&&(t+=(a??"")+r[o+1]),this._$AH[o]=a}n&&!s&&this.j(t)}j(t){t===F?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class tt extends X{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===F?void 0:t}}class et extends X{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==F)}}class it extends X{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=G(this,t,e,0)??F)===z)return;const i=this._$AH,s=t===F&&i!==F||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==F&&(i===F||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class st{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){G(this,t)}}const rt=b.litHtmlPolyfillSupport;rt?.(Z,Q),(b.litHtmlVersions??=[]).push("3.3.3");const nt=globalThis;class ot extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const s=i?.renderBefore??e;let r=s._$litPart$;if(void 0===r){const t=i?.renderBefore??null;s._$litPart$=r=new Q(e.insertBefore(T(),t),t,void 0,i??{})}return r._$AI(t),r})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return z}}ot._$litElement$=!0,ot.finalized=!0,nt.litElementHydrateSupport?.({LitElement:ot});const at=nt.litElementPolyfillSupport;at?.({LitElement:ot}),(nt.litElementVersions??=[]).push("4.2.2");const ct={attribute:!0,type:String,converter:y,reflect:!1,hasChanged:$},ht=(t=ct,e,i)=>{const{kind:s,metadata:r}=i;let n=globalThis.litPropertyMetadata.get(r);if(void 0===n&&globalThis.litPropertyMetadata.set(r,n=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),n.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const r=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,r,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const r=this[s];e.call(this,i),this.requestUpdate(s,r,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function lt(t){return(e,i)=>"object"==typeof i?ht(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function dt(t){return lt({...t,state:!0,attribute:!1})}const pt={shorten_cards:!1,consolidate_entities:!1,child_card:!1,hide_header:!1,show_header_icon:!1,header:"",persist_features:!1,brightness:!0,color_temp:!0,white_value:!0,warm_white_value:!0,color_picker:!0,effects_list:!0,speed:!0,intensity:!0,force_features:!1,show_slider_percent:!1,full_width_sliders:!1,color_temp_in_kelvin:!1,transition:0,brightness_icon:"weather-sunny",white_icon:"file-word-box",warm_white_icon:"weather-sunset",temperature_icon:"thermometer",speed_icon:"speedometer",intensity_icon:"transit-connection-horizontal"},ut=(t,e,i)=>(""===i&&(i=void 0),"string"==typeof i&&i?i:e?t?.formatEntityName&&(t=>{if(!t||"function"!=typeof t.formatEntityName)return!1;const e=t.config&&t.config.version||"",[i,s]=e.split(".",2);return Number(i)>2026||2026===Number(i)&&Number(s)>=4})(t)?t.formatEntityName(e,i):e.attributes&&e.attributes.friendly_name:void 0),_t=((t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new n(i,t,s)})`
  .light-entity-card {
    padding: 16px;
  }

  .light-entity-child-card {
    box-shadow: none !important;
    padding: 0 !important;
  }

  .light-entity-card.group {
    padding-bottom: 5px;
    padding-top: 0;
  }

  .ha-slider-full-width ha-slider {
    width: 100%;
  }

  .percent-slider {
    color: var(--primary-text-color);
    display: flex;
    justify-content: center;
    align-items: center;
    margin-left: 8px;
    min-width: 40px;
    text-align: right;
  }

  .light-entity-card__header {
    display: flex;
    justify-content: space-between;
    /* Was Polymer's --paper-font-headline (24px / 400 / -0.012em), which Lit never applied. */
    font-size: var(--ha-font-size-2xl, 24px);
    font-weight: var(--ha-font-weight-normal, 400);
    letter-spacing: -0.012em;
    line-height: 40px;
    color: var(--primary-text-color);
  }

  .group .light-entity-card__header {
  }

  .light-entity-card-sliders > div {
    margin-top: 10px;
  }

  .group .light-entity-card-sliders > div {
    margin-top: 0px;
  }

  .light-entity-card__toggle {
    display: flex;
    cursor: pointer;
  }

  .light-entity-card__color-picker {
    display: flex;
    justify-content: center;
    margin-top: 10px;
  }

  .light-entity-card__color-picker ha-hs-color-picker {
    max-width: 300px;
    width: 100%;
  }

  .light-entity-card-color_temp {
    background-image: var(--ha-slider-background, linear-gradient(to right, #a6d1ff, #ffb74d));
    border-radius: 4px;
  }

  .light-entity-card-color_temp--kelvin {
    background-image: var(--ha-slider-background, linear-gradient(to right, #ffb74d, #a6d1ff));
  }

  .light-entity-card-effectlist {
    padding-top: 10px;
    padding-bottom: 10px;
  }

  .group .light-entity-card-effectlist {
    padding-bottom: 20px;
  }

  .light-entity-card-effectlist label {
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 4px;
    color: var(--secondary-text-color);
    font-size: 12px;
  }

  .light-entity-card-effectlist select {
    width: 100%;
    min-height: 40px;
    padding: 0 12px;
    font: inherit;
    font-size: 16px;
    color: var(--primary-text-color);
    background-color: var(--card-background-color);
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-border-radius-sm, 4px);
    cursor: pointer;
  }

  .light-entity-card-effectlist select:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 1px;
  }

  .light-entity-card-center {
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
  }

  .hidden {
    display: none;
  }

  .icon-container {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-right: 8px;
  }
`;console.info("light-entity-card v7.0.1");const ft={brightness:1,colorTemp:2,effectList:4,color:16,whiteValue:128},gt="turn_on",mt="turn_off",yt=32,$t=5,vt=40,wt=34,bt=24,St=310,At=80,Et=t=>t.strings.length>1||""!==t.strings[0].trim(),xt=["switch","light","group"],Ct={header:"Header",entity:"Entity",brightness_icon:"Brightness Icon",white_icon:"White Icon",warm_white_icon:"Warm White Icon",temperature_icon:"Temperature Icon",speed_icon:"Speed Icon",intensity_icon:"Intensity Icon",transition:"Transition (seconds)",shorten_cards:"Shorten Cards",persist_features:"Persist Features",brightness:"Show Brightness",color_temp:"Show Color Temp",color_temp_in_kelvin:"Color Temp in Kelvin",white_value:"Show White Channel",warm_white_value:"Show Warm White",speed:"Show Speed",intensity:"Show Intensity",color_picker:"Show Color Picker",effects_list:"Show Effects List",full_width_sliders:"Full Width Sliders",show_slider_percent:"Show Slider Percent",show_brightness_percent:"Show Brightness %",show_color_temp_percent:"Show Color Temp %",hide_header:"Hide Header",show_header_icon:"Show Header Icon",child_card:"Child Card",force_features:"Force Features",consolidate_entities:"Consolidate Entities"},Pt={header:"Leave empty to use the name from Home Assistant.",effects_list:"A custom list of effects or an input_select entity can be set in YAML.",show_brightness_percent:"Overrides Show Slider Percent for the brightness slider.",show_color_temp_percent:"Overrides Show Slider Percent for the color temperature slider."},kt=t=>({name:t,default:pt[t],selector:{text:{}}}),Ot=(t,e)=>({name:t,default:e,selector:{boolean:{}}}),Tt=t=>({type:"grid",name:"",schema:t});let Ut=null;const Nt=t=>t.target.value;class Mt extends ot{constructor(){super(...arguments),this._firstUpdate=!1,this._stateObjects=[],this._shownStateObjects=[]}static get styles(){return _t}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{domain:xt}}},{name:"header",selector:{entity_name:{}},context:{entity:"entity"}},Tt([kt("brightness_icon"),kt("white_icon"),kt("warm_white_icon"),kt("temperature_icon"),kt("speed_icon"),kt("intensity_icon"),{name:"transition",default:pt.transition,selector:{number:{min:0,step:.1,mode:"box",unit_of_measurement:"s"}}}]),Tt([Ot("shorten_cards",pt.shorten_cards),Ot("persist_features",pt.persist_features),Ot("brightness",pt.brightness),Ot("color_temp",pt.color_temp),Ot("color_temp_in_kelvin",pt.color_temp_in_kelvin),Ot("white_value",pt.white_value),Ot("warm_white_value",pt.warm_white_value),Ot("speed",pt.speed),Ot("intensity",pt.intensity),Ot("color_picker",pt.color_picker),Ot("effects_list",!0),Ot("full_width_sliders",pt.full_width_sliders),Ot("show_slider_percent",pt.show_slider_percent),Ot("show_brightness_percent"),Ot("show_color_temp_percent"),Ot("hide_header",pt.hide_header),Ot("show_header_icon",pt.show_header_icon),Ot("child_card",pt.child_card),Ot("force_features",pt.force_features),Ot("consolidate_entities",pt.consolidate_entities)])],computeLabel:t=>Ct[t.name],computeHelper:t=>Pt[t.name]}}static getStubConfig(t){const e=Object.keys(t.states);return{entity:e.find(t=>t.startsWith("light."))??e.find(t=>t.startsWith("switch."))??""}}async firstUpdated(){if(this._firstUpdate=!0,!this._config)return;!1!==this._config.color_picker&&this._config.entity.startsWith("light.")&&!customElements.get("ha-hs-color-picker")&&(await(t=>{if(Ut)return Ut;const e=document.querySelector("home-assistant");if(!e||!e.shadowRoot)return Promise.resolve();const i=e.shadowRoot;return Ut=(async()=>{const s=`${location.pathname}${location.search}${location.hash}`,r=document.createElement("style");r.textContent="ha-more-info-dialog { display: none !important; }",i.appendChild(r);const n=new CustomEvent("hass-more-info",{detail:{entityId:t,ignore_popup_card:!0},bubbles:!0,composed:!0});e.dispatchEvent(n);try{await Promise.race([customElements.whenDefined("ha-hs-color-picker"),new Promise((t,e)=>setTimeout(()=>e(new Error("timeout")),5e3))])}catch{}finally{const t=new CustomEvent("hass-more-info",{detail:{entityId:""},bubbles:!0,composed:!0});e.dispatchEvent(t),r.remove(),new URLSearchParams(location.search).has("more-info-entity-id")&&!s.includes("more-info-entity-id=")&&history.replaceState(history.state,"",s)}})(),Ut})(this._config.entity),this.requestUpdate())}setConfig(t){if(!t.entity)throw Error("entity required.");this._config={...pt,...t}}getCardSize(){if(!this._config||!this.hass||!this.hass.states[this._config.entity])return 1;const t=this._config,e=this.hass.states[t.entity],i=Boolean(t.shorten_cards||t.group),s=t.consolidate_entities?[e]:this.getEntitiesToShow(e);let r=t.child_card?0:i?$t:yt;for(const t of s){Et(this.createHeader(t))&&(r+=vt);r+=[this.createBrightnessSlider(t),this.createSpeedSlider(t),this.createIntensitySlider(t),this.createColorTemperature(t),this.createWhiteValue(t),this.createWarmWhiteValue(t)].filter(Et).length*(i?bt:wt),Et(this.createColorPicker(t))&&(r+=St),Et(this.createEffectList(t))&&(r+=At)}return Math.max(1,Math.ceil(r/50))}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}isEntityOn(t){return"on"===t.state}render(){if(!this._config||!this.hass)return F;const t=this.hass.states[this._config.entity];if(!t)return B` <ha-card> ${`Invalid entity: ${this._config.entity}`} </ha-card> `;this._stateObjects=this.getEntitiesToShow(t),this._config.consolidate_entities?this._shownStateObjects=[t]:this._shownStateObjects=[...this._stateObjects];const e=this._shownStateObjects.map(t=>this.createEntityTemplate(t)),i=`light-entity-card ${this._config.shorten_cards?" group":""} ${this._config.child_card?" light-entity-child-card":""}`;return B` <ha-card class="${i}"> ${e} </ha-card> `}getEntitiesToShow(t){return t.attributes.entity_id&&Array.isArray(t.attributes.entity_id)?t.attributes.entity_id.map(t=>this.hass.states[t]).filter(Boolean):[t]}createEntityTemplate(t){const e=this._config.full_width_sliders?"ha-slider-full-width":"";return B`
      ${this.createHeader(t)}
      <div class="light-entity-card-sliders ${e}">
        ${this.createBrightnessSlider(t)} ${this.createSpeedSlider(t)}
        ${this.createIntensitySlider(t)} ${this.createColorTemperature(t)}
        ${this.createWhiteValue(t)} ${this.createWarmWhiteValue(t)}
      </div>
      ${this.createColorPicker(t)} ${this.createEffectList(t)}
    `}createHeader(t){if(this._config.hide_header)return B``;const e=ut(this.hass,t,this._config.header)||t.entity_id;return B`
      <div class="light-entity-card__header">
        ${this.showHeaderIcon(t)}
        <div class="light-entity-card__title">${e}</div>
        <div class="light-entity-card-toggle">
          <ha-switch
            .checked=${this.isEntityOn(t)}
            @change=${()=>this.setToggle(t)}
          ></ha-switch>
        </div>
      </div>
    `}showHeaderIcon(t){return this._config.show_header_icon?B`
      <div class="icon-container">
        <state-badge .stateObj=${t}></state-badge>
      </div>
    `:B``}createBrightnessSlider(t){return!1===this._config.brightness||this.dontShowFeature("brightness",t)?B``:B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Brightness">
          <ha-icon icon="hass:${this._config.brightness_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${t.attributes.brightness||0}
          @change=${e=>this._setValue(e,t,"brightness")}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(t.attributes.brightness,0,254,"brightness")}
      </div>
    `}createSpeedSlider(t){return!1===this._config.speed||this.dontShowFeature("speed",t)?B``:B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Speed">
          <ha-icon icon="hass:${this._config.speed_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${t.attributes.speed||0}
          @change=${e=>this._setValue(e,t,"speed")}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(t.attributes.speed,0,254)}
      </div>
    `}createIntensitySlider(t){return!1===this._config.intensity||this.dontShowFeature("intensity",t)?B``:B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Intensity">
          <ha-icon icon="hass:${this._config.intensity_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${t.attributes.intensity||0}
          @change=${e=>this._setValue(e,t,"intensity")}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(t.attributes.intensity,0,254)}
      </div>
    `}showPercent(t,e,i,s){const r=this._config;if("brightness"===s&&void 0!==r.show_brightness_percent){if(!r.show_brightness_percent)return B``}else if("color_temp"===s&&void 0!==r.show_color_temp_percent){if(!r.show_color_temp_percent)return B``}else if("color_temp"===s&&r.color_temp_in_kelvin);else if(!r.show_slider_percent)return B``;if("color_temp"===s&&r.color_temp_in_kelvin)return B` <div class="percent-slider">${t}K</div> `;let n=parseInt(String(100*(Number(t)-e)/(i-e)),10);return isNaN(n)&&(n=0),B` <div class="percent-slider">${n}%</div> `}createColorTemperature(t){if(!1===this._config.color_temp)return B``;if(this.dontShowFeature("colorTemp",t))return B``;const e=t.attributes,i=void 0!==e.min_color_temp_kelvin;if(this._config.color_temp_in_kelvin){let s,r,n;if(i?(n=e.color_temp_kelvin,s=e.min_color_temp_kelvin,r=e.max_color_temp_kelvin):(n=e.color_temp?Math.round(1e6/e.color_temp):null,s=e.max_mireds?Math.round(1e6/e.max_mireds):null,r=e.min_mireds?Math.round(1e6/e.min_mireds):null),!s||!r)return B``;const o=Math.round((s+r)/2),a=s,c=r,h=("number"==typeof n&&Number.isFinite(n)&&n>0?n:null)||o,l=this.showPercent(h,a,c,"color_temp");return B`
        <div class="control light-entity-card-center">
          <div class="icon-container" title="Color Temperature">
            <ha-icon icon="hass:${this._config.temperature_icon}"></ha-icon>
          </div>
          <ha-slider
            class="light-entity-card-color_temp light-entity-card-color_temp--kelvin"
            min="${a}"
            max="${c}"
            .value=${h}
            @change=${e=>this._setColorTemp(e,t,i,!0)}
          >
          </ha-slider>
          ${l}
        </div>
      `}let s,r,n;if(i){const t=e.color_temp_kelvin,i=e.min_color_temp_kelvin,o=e.max_color_temp_kelvin;if(!i||!o)return B``;n="number"==typeof t&&Number.isFinite(t)&&t>0?Math.round(1e6/t):null,s=Math.round(1e6/o),r=Math.round(1e6/i)}else if(n=e.color_temp,s=e.min_mireds,r=e.max_mireds,!s||!r)return B``;const o=r&&s?r-s:0,a=o>0&&null!=n?Math.round((n-s)/o*100):50,c=this.showPercent(a,0,100,"color_temp");return B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Color Temperature">
          <ha-icon icon="hass:${this._config.temperature_icon}"></ha-icon>
        </div>
        <ha-slider
          class="light-entity-card-color_temp"
          min="0"
          max="100"
          .value=${a}
          @change=${e=>this._setColorTemp(e,t,i,!1,s,r)}
        >
        </ha-slider>
        ${c}
      </div>
    `}getWhiteValue(t,e=3){const i=t.attributes.rgbw_color,s=t.attributes.rgbww_color;return i&&3===e?i[3]||0:s&&e<s.length?s[e]||0:3===e&&void 0!==t.attributes.white_value?t.attributes.white_value??0:0}createWhiteValue(t){if(!1===this._config.white_value)return B``;if(this.dontShowFeature("whiteValue",t))return B``;const e=this.getWhiteValue(t,3);return B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="White">
          <ha-icon icon="hass:${this._config.white_icon}"></ha-icon>
        </div>
        <ha-slider
          max="255"
          .value=${e}
          @change=${e=>this._setWhiteValue(e,t,3)}
        >
        </ha-slider>
        ${this.showPercent(e,0,254)}
      </div>
    `}createWarmWhiteValue(t){if(!1===this._config.warm_white_value)return B``;if(this.dontShowFeature("warmWhiteValue",t))return B``;const e=this.getWhiteValue(t,4);return B`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Warm White">
          <ha-icon icon="hass:${this._config.warm_white_icon}"></ha-icon>
        </div>
        <ha-slider
          max="255"
          .value=${e}
          @change=${e=>this._setWhiteValue(e,t,4)}
        >
        </ha-slider>
        ${this.showPercent(e,0,254)}
      </div>
    `}_setWhiteValue(t,e,i){const s=parseInt(String(Nt(t)),10);if(isNaN(s))return;const r=e.attributes.supported_color_modes||[],n=e.attributes.rgbw_color,o=e.attributes.rgbww_color;if(r.includes("rgbw")&&3===i){const t=n?n.slice(0,3):e.attributes.rgb_color||[255,255,255];this.callEntityService({rgbw_color:[t[0],t[1],t[2],s]},e)}else if(r.includes("rgbww")){let t;if(o)t=o;else if(n)t=[n[0],n[1],n[2],n[3],0];else{const i=e.attributes.rgb_color||[255,255,255];t=[i[0],i[1],i[2],0,0]}const r=[...t];r[i]=s,this.callEntityService({rgbww_color:r},e)}else this.callEntityService({white_value:s},e)}createEffectList(t){const e=this._config;if(!1===e.effects_list)return B``;if(!e.persist_features&&!this.isEntityOn(t))return B``;let i=t.attributes.effect_list||[];if(e.effects_list&&Array.isArray(e.effects_list))i=e.effects_list;else if(e.effects_list&&"string"==typeof e.effects_list&&this.hass.states[e.effects_list]){const t=this.hass.states[e.effects_list];i=t.attributes&&t.attributes.options||[]}else if(this.dontShowFeature("effectList",t))return B``;const s=t.attributes.effect,r=this.hass.localize("ui.card.light.effect")||"Effect";return B`
      <div class="control light-entity-card-center light-entity-card-effectlist">
        <label>
          ${r}
          <select @change=${e=>this.setEffect(e,t)}>
            <option value="" disabled hidden .selected=${!i.includes(s)}></option>
            ${i.map(t=>this.createListItem(t,s))}
          </select>
        </label>
      </div>
    `}createListItem(t,e){return B`<option .value=${t} .selected=${t===e}>${t}</option>`}createColorPicker(t){if(!1===this._config.color_picker)return B``;if(this.dontShowFeature("color",t))return B``;const e=t.attributes.hs_color||[0,0],i=this._colorPickerValues&&this._colorPickerValues[t.entity_id]||[e[0],e[1]/100];return B`
      <div class="light-entity-card__color-picker">
        <ha-hs-color-picker
          .value=${i}
          @cursor-moved=${e=>{this._colorPickerValues={...this._colorPickerValues,[t.entity_id]:e.detail.value}}}
          @value-changed=${e=>this._onColorPickerChanged(e.detail.value,t)}
        ></ha-hs-color-picker>
      </div>
    `}dontShowFeature(t,e){if(this._config.force_features)return!1;if("speed"===t&&"speed"in e.attributes)return!1;if("intensity"===t&&"intensity"in e.attributes)return!1;let i=Boolean((ft[t]??0)&(e.attributes.supported_features??0));const s=e.attributes.supported_color_modes||[];if(!i)switch(t){case"brightness":if(i=Object.prototype.hasOwnProperty.call(e.attributes,"brightness"),!i){const t=["hs","rgb","rgbw","rgbww","white","brightness","color_temp","xy"];i=[...new Set(s.filter(e=>t.includes(e)))].length>0}break;case"colorTemp":if(s){const t=["color_temp"];i=[...new Set(s.filter(e=>t.includes(e)))].length>0}break;case"effectList":i=Boolean(e.attributes.effect_list&&e.attributes.effect_list.length);break;case"color":{const t=["hs","rgb","rgbw","rgbww","xy"];i=[...new Set(s.filter(e=>t.includes(e)))].length>0;break}case"whiteValue":if(i=Object.prototype.hasOwnProperty.call(e.attributes,"white_value"),!i){const t=["rgbw","rgbww"];i=s.some(e=>t.includes(e))}break;case"warmWhiteValue":{const t=["rgbww"];i=s.some(e=>t.includes(e));break}default:i=!1}return!i||!this._config.persist_features&&!this.isEntityOn(e)}_onColorPickerChanged(t,e){if(this._colorPickerValues){const t={...this._colorPickerValues};delete t[e.entity_id],this._colorPickerValues=t}this.setColorPicker(t,e)}setColorPicker(t,e){t&&this.callEntityService({hs_color:[t[0],100*t[1]]},e)}_setValue(t,e,i){const s=parseInt(String(Nt(t)),10);isNaN(s)||parseInt(e.attributes[i],10)===s||this.callEntityService({[i]:s},e)}_setColorTemp(t,e,i,s,r,n){const o=parseInt(String(Nt(t)),10);if(!isNaN(o))if(s)if(i){if(o===parseInt(e.attributes.color_temp_kelvin,10))return;this.callEntityService({color_temp_kelvin:o},e)}else{const t=Math.round(1e6/o);if(t===parseInt(e.attributes.color_temp,10))return;this.callEntityService({color_temp:t},e)}else{if(void 0===r||void 0===n||!Number.isFinite(r)||!Number.isFinite(n)||n<=r)return;const t=Math.round(r+o/100*(n-r));if(i){const i=Math.round(1e6/t);if(i===parseInt(e.attributes.color_temp_kelvin,10))return;this.callEntityService({color_temp_kelvin:i},e)}else{if(t===parseInt(e.attributes.color_temp,10))return;this.callEntityService({color_temp:t},e)}}}setToggle(t){const e=this.isEntityOn(t)?mt:gt;this.callEntityService({},t,e)}setEffect(t,e){const i=Nt(t);i&&this.callEntityService({effect:i},e)}callEntityService(t,e,i){if(!this._firstUpdate)return;let s=e.entity_id.split(".")[0];"group"===s&&(s="homeassistant");const r=parseFloat(String(this._config.transition))||0;r>0&&"light"===s&&(t={...t,transition:r}),this.hass.callService(s,i||gt,{entity_id:e.entity_id,...t})}}t([lt({attribute:!1})],Mt.prototype,"hass",void 0),t([dt()],Mt.prototype,"_config",void 0),t([dt()],Mt.prototype,"_colorPickerValues",void 0),customElements.get("light-entity-card")||customElements.define("light-entity-card",Mt),window.customCards=window.customCards??[],window.customCards.some(t=>"light-entity-card"===t.type)||window.customCards.push({type:"light-entity-card",name:"Light Entity Card",description:"Control lights and switches",preview:!0,documentationURL:"https://github.com/ljmerza/light-entity-card"});export{Mt as LightEntityCard};
