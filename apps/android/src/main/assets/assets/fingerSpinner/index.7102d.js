System.register("chunks:///_virtual/fingerSpinner",["./fingerSpinnerMain.ts"],(function(){"use strict";return{setters:[null],execute:function(){}}}));

System.register("chunks:///_virtual/fingerSpinnerMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./AudioEngine.ts","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./ModelManager.ts","./PlatformManager.ts","./ASCAd.ts"],(function(t){"use strict";var e,i,n,s,o,a,h,p,l,r,c,u,E,d,f,g;return{setters:[function(t){e=t.applyDecoratedDescriptor,i=t.initializerDefineProperty},function(t){n=t.cclegacy,s=t.Node,o=t.AudioClip,a=t._decorator,h=t.Vec3,p=t.v3},function(t){l=t.AudioEngine},function(t){r=t.default},function(t){c=t.GameEvent},function(t){u=t.PlayName},function(t){E=t.gameplayBase},function(t){d=t.ModelManager},function(t){f=t.PlatformManager},function(t){g=t.VIBRATE_TYPE}],execute:function(){var v,y,M,T,m,C,_,O,P;n._RF.push({},"e72e96fy0NCNpLxI4VHWVlP","fingerSpinnerMain",void 0);const{ccclass:A,property:H}=a;t("fingerSpinnerMain",(v=A("fingerSpinnerMain"),y=H(s),M=H(s),T=H(o),v((_=e((C=class extends E{constructor(...t){super(...t),i(this,"top1",_,this),i(this,"top2",O,this),i(this,"eftClip",P,this),this.touchPoint=new h,this.speed=0,this.lastAngle=0,this.canRotate=!1,this.time=0,this.playName=u.fingerSpinner}onLoadInit(){r.emit(c.SHOW_REPLAY_BTN,!1)}showGameInit(){this.top1.on(s.EventType.TOUCH_START,this.touchStartEvent,this),this.top1.on(s.EventType.TOUCH_MOVE,this.touchMoveEvent1,this),this.top1.on(s.EventType.TOUCH_END,this.touchEndEvent1,this),this.top1.on(s.EventType.TOUCH_CANCEL,this.touchEndEvent1,this),this.top2.on(s.EventType.TOUCH_MOVE,this.touchMoveEvent2,this),this.time=(new Date).getTime()}setRecord(){let t=Math.round(((new Date).getTime()-this.time)/1e3),e=(d.UserModel.gameMap[this.playName].records[0]||0)+t;d.UserModel.gameMap[this.playName].records[0]=e}onDisableCall(){this.setRecord(),this.top1.off(s.EventType.TOUCH_START,this.touchStartEvent,this),this.top1.off(s.EventType.TOUCH_MOVE,this.touchMoveEvent1,this),this.top1.off(s.EventType.TOUCH_END,this.touchEndEvent1,this),this.top1.off(s.EventType.TOUCH_CANCEL,this.touchEndEvent1,this),this.top2.off(s.EventType.TOUCH_MOVE,this.touchMoveEvent2,this)}touchStartEvent(){this.canRotate=!1,this.speed=0,l.getInstance().playEffect(this.eftClip),f.getInstance().phoneVibrate(g.SHORT)}touchMoveEvent1(t){let e=t.getUILocation(),i=this.top1.worldPosition,n=i.x-e.x,s=i.y-e.y,o=180*Math.atan2(s,n)/Math.PI;this.top1.angle=o+180;let a=t.getDelta();this.lastAngle&&(this.lastAngle>this.top1.angle?this.speed=-a.length():this.speed=a.length()),this.lastAngle=this.top1.angle}touchEndEvent1(t){Math.abs(this.speed)>1&&(this.canRotate=!0)}touchMoveEvent2(t){let e=t.getUILocation();this.touchPoint=p(e.x,e.y,0),this.top2.worldPosition=this.touchPoint,this.top1.worldPosition=this.top2.worldPosition}update(t){if(this.canRotate){let t=30;this.speed>t&&(this.speed=t),this.speed<-t&&(this.speed=-t),this.top1.angle+=this.speed}this.speed>0?this.speed-=t:this.speed+=t}}).prototype,"top1",[y],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),O=e(C.prototype,"top2",[M],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),P=e(C.prototype,"eftClip",[T],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),m=C))||m));n._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/fingerSpinner', 'chunks:///_virtual/fingerSpinner'); 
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