System.register("chunks:///_virtual/phoneGlass",["./phoneGlassMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/phoneGlassMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./PlatformManagerBase.ts","./AudioEngine.ts","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./PlatformManager.ts","./ModelManager.ts","./game_UI2.ts"],(function(e){"use strict";var t,i,n,s,a,o,r,l,c,h,u,p,m,f,d,g,b,y,E;return{setters:[function(e){t=e.applyDecoratedDescriptor,i=e.initializerDefineProperty},function(e){n=e.cclegacy,s=e.Node,a=e.SpriteFrame,o=e.AudioClip,r=e._decorator,l=e.Sprite,c=e.v3,h=e.AnimationComponent},function(e){u=e.VIBRATE_TYPE},function(e){p=e.AudioEngine},function(e){m=e.default},function(e){f=e.GameEvent},function(e){d=e.PlayName},function(e){g=e.gameplayBase},function(e){b=e.PlatformManager},function(e){y=e.ModelManager},function(e){E=e.game_ui2}],execute:function(){var S,T,M,_,P,k,N,A,C,v,B,D,G,I,O;n._RF.push({},"ff7ef5ZmfBAUpuN9UQtKV8w","phoneGlassMain",void 0);const{ccclass:U,property:w}=r;e("phoneGlassMain",(S=U("phoneGlassMain"),T=w(s),M=w(s),_=w(a),P=w(a),k=w(o),N=w(o),S((v=t((C=class extends g{constructor(...e){super(...e),i(this,"screen",v,this),i(this,"mask",B,this),i(this,"screenSp1",D,this),i(this,"screenSp2",G,this),i(this,"break_sound",I,this),i(this,"allBreak_sound",O,this),this.touchTime=0,this.brokenTouchNum=10,this.isAnimPlay=!1,this.playName=d.phoneGlass}showGameInit(){this.screenSpCom=this.screen.getComponent(l),this.screenSpCom.spriteFrame=this.screenSp1,this.screen.on(s.EventType.TOUCH_END,this.touchEndEvent,this),m.emit(f.UPDATE_PROGRESS,0,0)}onLoadInit(){m.emit(f.SHOW_REPLAY_BTN,!1)}onDisableCall(){this.screen.off(s.EventType.TOUCH_END,this.touchEndEvent,this)}touchEndEvent(e){let t=e.getUILocation();if(this.touchTime<this.brokenTouchNum&&!this.isAnimPlay){let e=this.mask.children[this.touchTime];e.angle=360*Math.random();let i=Math.random()+.5;e.scale=c(i,i,1),e.worldPosition=c(t.x,t.y),p.getInstance().playEffect(this.break_sound),b.getInstance().phoneVibrate(u.SHORT)}else if(this.touchTime===this.brokenTouchNum){let e=y.UserModel.gameMap[this.playName].records[0]||0;y.UserModel.gameMap[this.playName].records[0]=e+1,p.getInstance().playEffect(this.allBreak_sound),this.screenSpCom.spriteFrame=this.screenSp2,this.node.getChildByName("phone").getComponent(h).play(),b.getInstance().phoneVibrate(u.LONG),this.isAnimPlay=!0,this.scheduleOnce((()=>{this.screenSpCom.spriteFrame=null;for(let e of this.mask.children)e.position=c(1e3,1e3)}),.5),this.scheduleOnce((()=>{this.screenSpCom.spriteFrame=this.screenSp1,this.touchTime=0,E.getInstance().fakeSettle()}),1.4),this.scheduleOnce((()=>{this.isAnimPlay=!1}),1.84)}this.touchTime++,m.emit(f.UPDATE_PROGRESS,this.touchTime/this.brokenTouchNum,this.touchTime)}}).prototype,"screen",[T],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),B=t(C.prototype,"mask",[M],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),D=t(C.prototype,"screenSp1",[_],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),G=t(C.prototype,"screenSp2",[P],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),I=t(C.prototype,"break_sound",[k],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),O=t(C.prototype,"allBreak_sound",[N],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),A=C))||A));n._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/phoneGlass', 'chunks:///_virtual/phoneGlass'); 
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