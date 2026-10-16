System.register("chunks:///_virtual/flower.ts",["cc","./AudioEngine.ts","./PlatformManager.ts","./PlatformManagerBase.ts"],(function(t){"use strict";var e,n,o,s,i,h,c,u,r;return{setters:[function(t){e=t.cclegacy,n=t.Component,o=t.Node,s=t.tween,i=t.v3,h=t._decorator},function(t){c=t.AudioEngine},function(t){u=t.PlatformManager},function(t){r=t.VIBRATE_TYPE}],execute:function(){var E;e._RF.push({},"e67cc7ZE1BL1J0QDQ5uaBWt","flower",void 0);const{ccclass:a,property:d}=h;t("Flower",a("Flower")(E=class extends n{constructor(...t){super(...t),this.isTouched=!1}onEnable(){this.node.on(o.EventType.TOUCH_START,this.touchStartEvent,this),this.node.on(o.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.on(o.EventType.TOUCH_END,this.touchEndEvent,this),this.node.on(o.EventType.TOUCH_CANCEL,this.touchEndEvent,this)}onDisable(){this.node.off(o.EventType.TOUCH_START,this.touchStartEvent,this),this.node.off(o.EventType.TOUCH_MOVE,this.touchMoveEvent,this),this.node.off(o.EventType.TOUCH_END,this.touchEndEvent,this),this.node.off(o.EventType.TOUCH_CANCEL,this.touchEndEvent,this)}touchStartEvent(){if(this.isTouched)return;c.getInstance().playEffectByUrl("res_game/pickPetals:pick");let t=this.node.getScale();u.getInstance().phoneVibrate(r.SHORT),s(this.node).by(.1,{scale:i(.1*t.x,-.1*t.y,0)}).by(.1,{scale:i(-.1*t.x,.1*t.y,0)}).start()}touchMoveEvent(t){if(this.isTouched)return;let e=t.getUILocation();this.node.worldPosition=i(e.x,e.y)}pickOnce(){}checkCount(){}touchEndEvent(){this.isTouched||(this.isTouched||this.pickOnce(),this.isTouched=!0,this.checkCount())}update(){this.isTouched&&(this.node.position=i(this.node.position).add(i(0,-2)))}})||E);e._RF.pop()}}}));

System.register("chunks:///_virtual/pickPetals",["./flower.ts","./pickPetalsMain.ts"],(function(){"use strict";return{setters:[null,null],execute:function(){}}}));

System.register("chunks:///_virtual/pickPetalsMain.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EventManager.ts","./EnumData.ts","./playListData.ts","./gameplayBase.ts","./ModelManager.ts","./flower.ts"],(function(t){"use strict";var e,s,i,o,n,l,a,r,c,h,p,u;return{setters:[function(t){e=t.applyDecoratedDescriptor,s=t.initializerDefineProperty},function(t){i=t.cclegacy,o=t.Animation,n=t._decorator,l=t.PhysicsSystem2D},function(t){a=t.default},function(t){r=t.GameEvent},function(t){c=t.PlayName},function(t){h=t.gameplayBase},function(t){p=t.ModelManager},function(t){u=t.Flower}],execute:function(){var f,d,w,m,P;i._RF.push({},"47f62LAAitJsofjMEPXt7Kh","pickPetalsMain",void 0);const{ccclass:g,property:y}=n;t("pickPetalsMain",(f=g("pickPetalsMain"),d=y({type:o}),f((P=e((m=class extends h{constructor(...t){super(...t),this.playName=c.pickPetals,this.flowerPosList=[],this.flowers=[],this.pickCount=0,s(this,"anim",P,this)}onLoadInit(){this.flowerPosList=[],this.flowers=[],this.flowers=this.node.getComponentsInChildren(u);for(let t=0;t<this.flowers.length;t++)this.flowerPosList[t]=this.flowers[t].node.getWorldPosition().clone();l.instance.enable=!0}showGameInit(){this.pickCount=0,console.log(this.flowers.length);for(let t=0;t<this.flowers.length;t++)this.flowers[t].isTouched=!1,this.flowers[t].node.setWorldPosition(this.flowerPosList[t]),this.flowers[t].checkCount=this.checkCount.bind(this),this.flowers[t].pickOnce=()=>{this.pickCount++};this.anim.play(),a.emit(r.UPDATE_PROGRESS,0,0)}setRecord(){let t=(p.UserModel.gameMap[this.playName].records[0]||0)+1;p.UserModel.gameMap[this.playName].records[0]=t}checkCount(){a.emit(r.UPDATE_PROGRESS,this.pickCount/this.flowers.length,this.pickCount),this.pickCount>=this.flowers.length&&this.scheduleOnce((()=>{this.winCall(),this.setRecord()}),1)}onDisableCall(){}}).prototype,"anim",[d],{configurable:!0,enumerable:!0,writable:!0,initializer:null}),w=m))||w));i._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/pickPetals', 'chunks:///_virtual/pickPetals'); 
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