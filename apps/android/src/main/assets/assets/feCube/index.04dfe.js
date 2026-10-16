System.register("chunks:///_virtual/feCube",["./feCube.ts","./feCubeMain.ts"],(function(){"use strict";return{setters:[null,null],execute:function(){}}}));

System.register("chunks:///_virtual/feCube.ts",["./rollupPluginModLoBabelHelpers.js","cc","./AudioEngine.ts","./EventManager.ts","./EnumData.ts","./PhysicsManager.ts","./PlatformManager.ts","./ASCAd.ts"],(function(t){"use strict";var e,n,o,i,s,h,c,a,r,u,E,d,l,p,C,f,T,v,y,g;return{setters:[function(t){e=t.applyDecoratedDescriptor,n=t.initializerDefineProperty},function(t){o=t.cclegacy,i=t.AudioClip,s=t._decorator,h=t.Component,c=t.PhysicsSystem2D,a=t.Node,r=t.Collider2D,u=t.Contact2DType,E=t.RigidBody2D,d=t.v3,l=t.isValid,p=t.v2},function(t){C=t.AudioEngine},function(t){f=t.default},function(t){T=t.GameEvent},function(t){v=t.PHY_GROUP},function(t){y=t.PlatformManager},function(t){g=t.VIBRATE_TYPE}],execute:function(){var b,_,O,P,N;o._RF.push({},"e22c4TkQLZNgJtZp/8VxFLi","feCube",void 0);const{ccclass:M,property:m}=s;t("feCube",(b=M("feCube"),_=m(i),b((N=e((P=class extends h{constructor(...t){super(...t),n(this,"sound",N,this),this.isTouching=!1}__preload(){c.instance.enable=!0}onLoadInit(){}onEnable(){this.node.on(a.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.on(a.EventType.TOUCH_END,this.touchEndEvent,this),this.node.on(a.EventType.TOUCH_CANCEL,this.touchEndEvent,this);let t=this.node.getComponent(r);t&&t.on(u.BEGIN_CONTACT,this.onBeginContact,this)}onDisableCall(){this.node.off(a.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.off(a.EventType.TOUCH_END,this.touchEndEvent,this),this.node.off(a.EventType.TOUCH_CANCEL,this.touchEndEvent,this);let t=this.node.getComponent(r);t&&t.off(u.BEGIN_CONTACT,this.onBeginContact,this)}start(){this.rb=this.node.getComponent(E),f.emit(T.SHOW_REPLAY_BTN,!1)}onDisable(){this.node.off(a.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.off(a.EventType.TOUCH_END,this.touchEndEvent,this),this.node.off(a.EventType.TOUCH_CANCEL,this.touchEndEvent,this);let t=this.node.getComponent(r);t&&t.off(u.BEGIN_CONTACT,this.onBeginContact,this)}touchMoveEvent(t){this.isTouching=!0;let e=t.getUILocation();this.touchPoint=d(e.x,e.y,0)}touchEndEvent(t){this.isTouching=!1,l(this.rb)&&this.rb.wakeUp()}onBeginContact(t,e,n){(e.group=v.ROLE)&&(C.getInstance().playEffect(this.sound),y.getInstance().phoneVibrate(g.SHORT))}update(){if(this.isTouching){let t=this.touchPoint.x,e=this.touchPoint.y,n=this.node.worldPosition.x,o=this.node.worldPosition.y;Math.abs(t-n)>10&&Math.abs(e-o)>10?this.rb.applyForceToCenter(p(200*(this.touchPoint.x-this.node.worldPosition.x),200*(this.touchPoint.y-this.node.worldPosition.y)),!0):(this.rb.applyForceToCenter(p(0,0),!0),this.rb.linearVelocity=this.rb.linearVelocity.lerp(p(0,0),.5))}}}).prototype,"sound",[_],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),O=P))||O));o._RF.pop()}}}));

System.register("chunks:///_virtual/feCubeMain.ts",["cc","./playListData.ts","./gameplayBase.ts","./ModelManager.ts"],(function(e){"use strict";var a,t,s,n,i;return{setters:[function(e){a=e.cclegacy,t=e._decorator},function(e){s=e.PlayName},function(e){n=e.gameplayBase},function(e){i=e.ModelManager}],execute:function(){var c;a._RF.push({},"1b351vlL5xLnoYDBhmTqX+A","feCubeMain",void 0);const{ccclass:o,property:r}=t;e("feCubeMain",o("feCubeMain")(c=class extends n{constructor(...e){super(...e),this.playName=s.ironBlock,this.time=0}async showGameInit(){this.time=(new Date).getTime()}onDisableCall(){let e=Math.round(((new Date).getTime()-this.time)/1e3),a=(i.UserModel.gameMap[this.playName].records[0]||0)+e;i.UserModel.gameMap[this.playName].records[0]=a}})||c);a._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/feCube', 'chunks:///_virtual/feCube'); 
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