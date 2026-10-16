System.register("chunks:///_virtual/bubbleGun",["./bubbleGunMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/bubbleGunMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./ModelManager.ts"],(function(t){"use strict";var e,o,i,a,n,s,l,p,r,u,h,c,d,y;return{setters:[function(t){e=t.applyDecoratedDescriptor,o=t.initializerDefineProperty},function(t){i=t.cclegacy,a=t.Node,n=t.ParticleSystem2D,s=t.AudioSource,l=t._decorator,p=t.tween,r=t.v3},function(t){u=t.default},function(t){h=t.GameEvent},function(t){c=t.PlayName},function(t){d=t.gameplayBase},function(t){y=t.ModelManager}],execute:function(){var v,E,f,g,m,b,M,T,C;i._RF.push({},"538e4qU3qBLZKCweCHaJuon","bubbleGunMain",void 0);const{ccclass:D,property:S}=l;t("Paopaogun",(v=D("Paopaogun"),E=S(a),f=S(n),g=S(s),v((M=e((b=class extends d{constructor(...t){super(...t),o(this,"paopaogun",M,this),o(this,"paopao",T,this),o(this,"eftClip",C,this),this.time=0,this.playName=c.bubbleGun}onLoadInit(){u.emit(h.SHOW_REPLAY_BTN,!1)}showGameInit(){this.time=(new Date).getTime(),this.node.on(a.EventType.TOUCH_START,this.touchStartEvent,this),this.node.on(a.EventType.TOUCH_END,this.touchEndEvent,this),this.node.on(a.EventType.TOUCH_MOVE,this.touchMoveEvent,this)}setRecord(){let t=Math.round(((new Date).getTime()-this.time)/1e3),e=(y.UserModel.gameMap[this.playName].records[0]||0)+t;y.UserModel.gameMap[this.playName].records[0]=e}onDisableCall(){this.node.off(a.EventType.TOUCH_START,this.touchStartEvent,this),this.node.off(a.EventType.TOUCH_END,this.touchEndEvent,this),this.node.off(a.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.eftClip.stop(),this.setRecord()}touchMoveEvent(t){let e=t.getTouches()[0].getUIDelta();this.paopaogun.angle+=e.y/Math.PI/2}touchStartEvent(t){this.paopao.resetSystem(),y.UserModel.voiceSwitch&&this.eftClip.play(),p(this.paopaogun).by(.1,{scale:r(.1*.75,.75*-.1,0)}).to(.1,{scale:r(.75,.75,0)}).start()}touchEndEvent(){this.paopao.stopSystem(),this.eftClip.stop()}}).prototype,"paopaogun",[E],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),T=e(b.prototype,"paopao",[f],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),C=e(b.prototype,"eftClip",[g],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),m=b))||m));i._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/bubbleGun', 'chunks:///_virtual/bubbleGun'); 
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