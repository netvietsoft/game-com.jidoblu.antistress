System.register("chunks:///_virtual/switchLamp",["./switchLampMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/switchLampMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./PlatformManagerBase.ts","./AudioEngine.ts","./EventManager.ts","./config.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./PlatformManager.ts","./ModelManager.ts"],(function(t){"use strict";var e,i,n,a,o,s,r,l,c,u,p,h,f,m,b,d,g,y,E;return{setters:[function(t){e=t.applyDecoratedDescriptor,i=t.initializerDefineProperty},function(t){n=t.cclegacy,a=t.Node,o=t.Sprite,s=t.SpriteFrame,r=t.AudioClip,l=t._decorator,c=t.view,u=t.UITransform},function(t){p=t.VIBRATE_TYPE},function(t){h=t.AudioEngine},function(t){f=t.default},function(t){m=t.default},function(t){b=t.GameEvent},function(t){d=t.PlayName},function(t){g=t.gameplayBase},function(t){y=t.PlatformManager},function(t){E=t.ModelManager}],execute:function(){var M,w,T,v,C,D,L,N,_,k,F,P,S;n._RF.push({},"3165f5lShdI8YDGXhlVy8xN","switchLampMain",void 0);const{ccclass:z,property:I}=l;t("switchLamp",(M=z("switchLamp"),w=I(a),T=I(o),v=I([s]),C=I([s]),D=I({type:r}),M((_=e((N=class extends g{constructor(...t){super(...t),i(this,"mask",_,this),i(this,"button",k,this),i(this,"on",F,this),i(this,"off",P,this),i(this,"eftClip",S,this),this.clickCount=0,this.playName=d.switchLamp}onLoadInit(){let t=c.getVisibleSize().width/this.button.node.parent.getComponent(u).width;this.button.node.parent.setScale(t,t),this.button.spriteFrame=this.on[m.langType-1],f.emit(b.SHOW_REPLAY_BTN,!1)}showGameInit(){this.clickCount=0,this.button.node.on(a.EventType.TOUCH_END,this.touchEndEvent,this)}setRecord(){let t=(E.UserModel.gameMap[this.playName].records[0]||0)+this.clickCount;E.UserModel.gameMap[this.playName].records[0]=t}onDisableCall(){this.button.node.off(a.EventType.TOUCH_END,this.touchEndEvent,this),this.setRecord()}touchEndEvent(){this.button.spriteFrame===this.on[m.langType-1]?this.button.spriteFrame=this.off[m.langType-1]:this.button.spriteFrame=this.on[m.langType-1],this.mask.active=this.button.spriteFrame===this.off[m.langType-1],h.getInstance().playEffect(this.eftClip),y.getInstance().phoneVibrate(p.SHORT),this.clickCount++}}).prototype,"mask",[w],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),k=e(N.prototype,"button",[T],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),F=e(N.prototype,"on",[v],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return[]}}),P=e(N.prototype,"off",[C],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return[]}}),S=e(N.prototype,"eftClip",[D],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),L=N))||L));n._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/switchLamp', 'chunks:///_virtual/switchLamp'); 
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