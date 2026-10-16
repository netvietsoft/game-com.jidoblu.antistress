System.register("chunks:///_virtual/pocketWatch",["./pocketWatchMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/pocketWatchMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./playListData.ts","./gameplayBase.ts","./ModelManager.ts","./PlatformManager.ts","./PlatformManagerBase.ts"],(function(e){"use strict";var t,a,i,s,n,o,h,r,c,p,l;return{setters:[function(e){t=e.applyDecoratedDescriptor,a=e.initializerDefineProperty},function(e){i=e.cclegacy,s=e.AnimationComponent,n=e._decorator,o=e.Node},function(e){h=e.PlayName},function(e){r=e.gameplayBase},function(e){c=e.ModelManager},function(e){p=e.PlatformManager},function(e){l=e.VIBRATE_TYPE}],execute:function(){var d,u,g,m,b,f,y,M,D;i._RF.push({},"697b6m36ZZLQLdWL5itWIUX","pocketWatchMain",void 0);const{ccclass:S,property:W}=n;e("pocketWatchMain",(d=S("pocketWatchMain"),u=W(s),g=W(s),m=W(s),d((y=t((f=class extends r{constructor(...e){super(...e),a(this,"hand",y,this),a(this,"pocketWatch",M,this),a(this,"whirl",D,this),this.baseSpeed1=.3,this.baseSpeed2=.5,this.speedDt=.1,this.time=0,this.playName=h.pocketWatch}showGameInit(){this.node.on(o.EventType.TOUCH_END,this.touchEndEvent,this),this.time=(new Date).getTime(),this.scheduleOnce((()=>{this.hand.getState("hand").speed=this.baseSpeed1,this.pocketWatch.getState("pocketWatch").speed=this.baseSpeed1,this.whirl.getState("whirl").speed=this.baseSpeed2}))}onDisableCall(){this.node.off(o.EventType.TOUCH_END,this.touchEndEvent,this),this.setRecord()}setRecord(){let e=Math.round(((new Date).getTime()-this.time)/1e3),t=(c.UserModel.gameMap[this.playName].records[0]||0)+e;c.UserModel.gameMap[this.playName].records[0]=t}touchEndEvent(){this.hand.getState("hand").speed+=this.speedDt,this.pocketWatch.getState("pocketWatch").speed+=this.speedDt,this.whirl.getState("whirl").speed+=this.speedDt,p.getInstance().phoneVibrate(l.SHORT)}}).prototype,"hand",[u],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),M=t(f.prototype,"pocketWatch",[g],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),D=t(f.prototype,"whirl",[m],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),b=f))||b));i._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/pocketWatch', 'chunks:///_virtual/pocketWatch'); 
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