System.register("chunks:///_virtual/razor",["./razorMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/razorMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./PlatformManagerBase.ts","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./PlatformManager.ts","./ModelManager.ts"],(function(t){"use strict";var e,i,o,a,r,n,s,h,l,c,d,p,u,v,E;return{setters:[function(t){e=t.applyDecoratedDescriptor,i=t.initializerDefineProperty},function(t){o=t.cclegacy,a=t.AudioSource,r=t.Node,n=t._decorator,s=t.Animation,h=t.v3},function(t){l=t.VIBRATE_TYPE},function(t){c=t.default},function(t){d=t.GameEvent},function(t){p=t.PlayName},function(t){u=t.gameplayBase},function(t){v=t.PlatformManager},function(t){E=t.ModelManager}],execute:function(){var m,f,y,T,N,g,z;o._RF.push({},"0379cCPOqpPXLcPGTvO3DXa","razorMain",void 0);const{ccclass:M,property:C}=n;t("razorMain",(m=M("razorMain"),f=C({type:a}),y=C({type:r}),m((g=e((N=class extends u{constructor(...t){super(...t),i(this,"eftClip",g,this),i(this,"razorNode",z,this),this.time=0,this.vibrateDt=.02,this.playName=p.razor}onLoadInit(){this.anim=this.razorNode.getComponent(s),c.emit(d.SHOW_REPLAY_BTN,!1)}showGameInit(){this.time=(new Date).getTime(),this.razorNode.on(r.EventType.TOUCH_MOVE,this.move,this),this.razorNode.children[0].on(r.EventType.TOUCH_START,this.touchStartEvent,this),this.razorNode.children[0].on(r.EventType.TOUCH_END,this.touchEndEvent,this),this.razorNode.children[0].on(r.EventType.TOUCH_CANCEL,this.touchEndEvent,this)}move(t){let e=t.getUIDelta(),i=this.razorNode.getWorldPosition();this.razorNode.setWorldPosition(h(i.x+e.x,i.y+e.y,0))}setRecord(){let t=Math.round(((new Date).getTime()-this.time)/1e3),e=(E.UserModel.gameMap[this.playName].records[0]||0)+t;E.UserModel.gameMap[this.playName].records[0]=e}onDisableCall(){this.razorNode.children[0].off(r.EventType.TOUCH_START,this.touchStartEvent,this),this.razorNode.children[0].off(r.EventType.TOUCH_END,this.touchEndEvent,this),this.razorNode.children[0].off(r.EventType.TOUCH_CANCEL,this.touchEndEvent,this),this.razorNode.off(r.EventType.TOUCH_MOVE,this.move,this),this.setRecord()}touchStartEvent(){this.anim.play(),E.UserModel.voiceSwitch&&this.eftClip.play(),this.schedule(this.vibrate,this.vibrateDt)}vibrate(){v.getInstance().phoneVibrate(l.SHORT)}touchEndEvent(){this.anim.stop(),this.node.angle=0,this.eftClip.stop(),this.unschedule(this.vibrate)}}).prototype,"eftClip",[f],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),z=e(N.prototype,"razorNode",[y],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),T=N))||T));o._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/razor', 'chunks:///_virtual/razor'); 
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