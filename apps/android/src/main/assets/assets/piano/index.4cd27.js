System.register("chunks:///_virtual/piano",["./pianoMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/pianoMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./AudioEngine.ts","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./ModelManager.ts","./PlatformManager.ts","./PlatformManagerBase.ts"],(function(t){"use strict";var e,n,o,i,a,s,c,h,r,l,p,u,d,f,g,E,y,m,T,C,v;return{setters:[function(t){e=t.applyDecoratedDescriptor,n=t.initializerDefineProperty},function(t){o=t.cclegacy,i=t.Node,a=t._decorator,s=t.PhysicsSystem2D,c=t.Collider2D,h=t.Contact2DType,r=t.isValid,l=t.RigidBody2D,p=t.v3,u=t.Sprite,d=t.SpriteFrame},function(t){f=t.AudioEngine},function(t){g=t.default},function(t){E=t.GameEvent},function(t){y=t.PlayName},function(t){m=t.gameplayBase},function(t){T=t.ModelManager},function(t){C=t.PlatformManager},function(t){v=t.VIBRATE_TYPE}],execute:function(){var M,P,N,S,_;o._RF.push({},"1d940pxo/tFhKNVfdWatcHh","pianoMain",void 0);const{ccclass:B,property:U}=a,I="res_game/piano:sound/";t("pianoMain",(M=B("pianoMain"),P=U(i),M((_=e((S=class extends m{constructor(...t){super(...t),n(this,"touchPoint",_,this),this.isTouching=!1,this.time=0,this.playName=y.piano}onLoadInit(){s.instance.enable=!0,g.emit(E.SHOW_REPLAY_BTN,!1)}showGameInit(){this.time=(new Date).getTime(),this.node.on(i.EventType.TOUCH_START,this.touchStartEvent,this),this.node.on(i.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.on(i.EventType.TOUCH_END,this.touchEndEvent,this);let t=this.touchPoint.getComponent(c);t&&(t.on(h.BEGIN_CONTACT,this.onBeginContact,this),t.on(h.END_CONTACT,this.onEndContact,this));for(let t of this.node.children)t.getSiblingIndex()<1||t.getSiblingIndex()>12||this.loadSpf(t,1)}onDisableCall(){let t=Math.round(((new Date).getTime()-this.time)/1e3),e=(T.UserModel.gameMap[this.playName].records[0]||0)+t;T.UserModel.gameMap[this.playName].records[0]=e,this.node.off(i.EventType.TOUCH_START,this.touchStartEvent,this),this.node.off(i.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.off(i.EventType.TOUCH_END,this.touchEndEvent,this);let n=this.touchPoint.getComponent(c);n&&(n.off(h.BEGIN_CONTACT,this.onBeginContact,this),n.off(h.END_CONTACT,this.onEndContact,this))}touchStartEvent(t){r(this.touchPoint)&&this.touchPoint.getComponent(l)&&this.touchPoint.getComponent(l).wakeUp();let e=t.getUILocation();this.touchPoint.worldPosition=p(e.x,e.y),this.scheduleOnce((()=>{this.loadSpf(this.touchNode,2)}))}touchMoveEvent(t){this.touchPoint.getComponent(l).wakeUp();let e=t.getUILocation();this.touchPoint.worldPosition=p(e.x,e.y)}touchEndEvent(){this.scheduleOnce((()=>{this.loadSpf(this.touchNode,1)}))}onBeginContact(t,e,n){this.touchNode=e.node,this.loadSpf(e.node,2),this.isTouching=!0}onEndContact(t,e,n){this.loadSpf(e.node,1),this.isTouching=!1}async loadSpf(t,e){if(!t.getComponent(u))return;const n=t.getComponent(u);C.getInstance().phoneVibrate(v.SHORT);let o="res_game/piano:texture/"+t.name+e+"/spriteFrame",i=await this.load(o,d);if(i&&(n.spriteFrame=i),2===e)switch(t.getSiblingIndex()){case 1:f.getInstance().playEffectByUrl(I+1.5);break;case 2:f.getInstance().playEffectByUrl(I+2.5);break;case 3:f.getInstance().playEffectByUrl(I+4.5);break;case 4:f.getInstance().playEffectByUrl(I+5.5);break;case 5:f.getInstance().playEffectByUrl(I+6.5);break;default:f.getInstance().playEffectByUrl(I+t.name)}}}).prototype,"touchPoint",[P],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),N=S))||N));o._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/piano', 'chunks:///_virtual/piano'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});