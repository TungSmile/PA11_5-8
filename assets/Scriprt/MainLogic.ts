import { _decorator, AudioClip, AudioSource, Camera, Collider2D, color, Color, Component, ERaycast2DType, EventTouch, find, geometry, Label, log, Node, PhysicsSystem, PhysicsSystem2D, PolygonCollider2D, sp, Sprite, SpriteFrame, tween, UIOpacity, UITransform, v3, Vec2, Vec3, VERSION, view } from 'cc';
import { DataManager } from './DataManager';
import { AdManager } from './AdManager';
import super_html_playable from './super_html_playable';
const { ccclass, property } = _decorator;

@ccclass('MainLogic')
export class MainLogic extends Component {
    @property(Node)
    hand: Node = null;
    ads: Node;
    cVas: Node;
    camera: Node;
    isMove: boolean = true;
    item: Node;
    effHand: any;

    levelScene: number = 61;
    game: Node;
    win: boolean = false;
    ready: boolean = false
    isEvent: boolean = false;
    rs = "figahd";
    @property({ type: [Node] })
    itemS: Node[] = [];
    @property(Node)
    animFake: Node
    senquence = "";
    left: number = 0;
    right: number = 1;


    start() {
        let t = this;
        t.cVas = find('Canvas');
        t.ads = find('Canvas/Ads');
        t.game = find('Canvas/Game');
        t.camera = find('Canvas/Camera');
        // t.registerEvent();
        // t.activeHand();
        view.on("canvas-resize", () => {
            t.resize();
        });
        t.resize();
        // t.cVas.on(Node.EventType.TOUCH_START, t.firstClick, t)
        // this.scheduleOnce(() => {
        //     this.counnToHint();
        // }, 20)
        t.loadTheme();
    }


    loadTheme() {
        let loadbg = this.game.getChildByName("showUplv");

        tween(loadbg.getComponent(UIOpacity))
            .delay(0.)
            .call(() => {
                loadbg.getChildByName("level").getComponent(Label).string = "Level " + (Math.floor(this.levelScene / 10) % 10);
            })
            .delay(1)
            .call(() => {
                loadbg.getChildByName("level").getComponent(Label).string = "Level " + this.levelScene;
            })
            .to(1.5, { opacity: 0 })
            .call(() => {
                loadbg.active = false;
                loadbg.getComponent(UIOpacity).opacity = 255;
                this.registerEvent();
                // this.activeHand();
                this.cVas.on(Node.EventType.TOUCH_START, this.firstClick, this)
                this.scheduleOnce(() => {
                    this.counnToHint();
                }, 20)
            })
            .start()
    }



    firstClick() {
        let t = this;
        t.stopHandTween();
        // t.audioDefault(); // set audio
        log("first")
        t.cVas.off(Node.EventType.TOUCH_START, t.firstClick, t)
        t.ready = true;
        t.game.getComponent(AudioSource).play();

    }



    resize() {
        const screenSize = view.getVisibleSize();
        let logo = this.cVas.getChildByPath('Logo');
        let btn = this.cVas.getChildByPath('Button');
        let baner = this.cVas.getChildByPath('Band');
        let width = screenSize.width;
        let height = screenSize.height;
        let ratio = width / height;
        if (width < height) {
            // btn.scale = v3(1, 1, 1);
        } else {
            // btn.scale = v3(0.6, 0.6, 0.6);
        }
        log(ratio);
    }

    animH = null
    counnToHint() {
        let t = this;
        let btnC = t.game.getChildByPath("hintFake");
        let time = 0;
        btnC.children.forEach(e => {
            t.scheduleOnce(() => {
                e.active = true;
            }, time);
            time += 0.2;
            t.scheduleOnce(() => {
                e.active = false;
            }, time)
        })
        t.scheduleOnce(() => {
            t.counnToHint();
        }, time)

    }


    posTemp = new Vec3();
    posOrigin = new Vec3();
    pickItem(event: EventTouch) {
        let t = this;
        t.stopHandTween();
        const collider = PhysicsSystem2D.instance.testPoint(event.getUILocation());
        if (t.item != null) { return }
        if (collider.length > 0) {
            // log("frist: " + collider[0].node.name, "last: " + length)
            // t.item = event.target;
            // if (collider[collider.length - 1].node.name == "Right" || collider[collider.length - 1].node.name == "Left") {
            //     t.item = collider[0].node;
            // } else
            t.item = collider[collider.length - 1].node;
            t.posOrigin = t.item.position.clone();
            t.isMove = true;
            const mousePosition = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
            let localPosition = new Vec3();
            find('Canvas/Game').getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
            t.posTemp = localPosition.subtract(t.item.position);
            // t.item.setSiblingIndex(t.game.getChildByName("frame").getSiblingIndex() - 1);

        }
        // t.item = event.target;
        // t.isMove = true;
    }




    poslimitLeft = -289
    poslimitRight = 390
    moveItem(event: EventTouch) {
        let t = this;
        if (!t.isMove) return;
        if (!t.item) return;
        const mousePosition = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
        let localPosition = new Vec3();
        find('Canvas/Game').getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
        t.item.position = new Vec3(localPosition.x - t.posTemp.x, t.item.position.y, t.item.position.z);

        // effect side
        // if (t.item.position.x < t.poslimitLeft || t.item.position.x > t.poslimitRight) return;
        // if (this.aimSide) return;
        let disTemp = t.item.getComponent(UITransform).width * 1.1
        if (t.item.position.x < t.posOrigin.x - disTemp) {
            // Item is being moved to the left
            log("move left: " + t.item.position.x, "origin: " + t.posOrigin.x)
            t.animSideBook(false);
        } else if (t.item.position.x > t.posOrigin.x + disTemp) {
            // Item is being moved to the right
            log("move right: " + t.item.position.x, "origin: " + t.posOrigin.x)
            t.animSideBook(true);
        }
    }


    listBook = [1, 0, 2, 3, 4, 5, 6, 7];
    aimSide: boolean = false;
    animSideBook(isLeft: boolean) {
        this.aimSide = true;
        let idItem = this.listBook.indexOf(parseInt(this.item.name));
        let idNext = idItem + (isLeft ? 1 : -1);
        if (idNext < 0 || idNext >= this.listBook.length) {
            this.aimSide = false;
            return;
        }

        log("idItem: " + idItem, "idNext: " + idNext, "name: " + this.item.name)
        let nextBook = this.game.getChildByName(idNext + "");
        let disNext = nextBook.getComponent(UITransform).width;
        let disItem = this.item.getComponent(UITransform).width;
        let maxposOB = nextBook.position.x + (isLeft ? (disNext / 2) : -(disNext / 2));
        const tempPosX = this.posOrigin.x + (isLeft ? (disItem) : (disNext))
        this.posOrigin = new Vec3(maxposOB - (isLeft ? (disItem / 2) : -(disItem / 2)), this.posOrigin.y, this.posOrigin.z);
        let tempID = this.listBook[idItem];
        this.listBook[idItem] = this.listBook[idNext];
        this.listBook[idNext] = tempID;
        tween(nextBook)
            .to(0.2, { position: new Vec3(tempPosX, nextBook.position.y+50, nextBook.position.z) }
                // , { easing: "cubicInOut" }
            )
            .call(() => {

            })
            .delay(0.1)
            .call(() => {

                this.aimSide = false;
            })
            .start()
    }


    // checkAnmSide() {
    //     this.aimSide = true;
    //     let idItem = this.listBook.indexOf(parseInt(this.item.name));
    //     let idRight = idItem + 1;
    //     let idLeft = idItem - 1;


    // }



    hintFirst: boolean = false;
    dropItem(event: EventTouch) {
        let t = this;
        // t.stopHandTween();
        // const collider = PhysicsSystem2D.instance.testPoint(event.getUILocation());
        // if (collider.length > 1) {
        //     log(collider[collider.length - 1].node.name, "drop")
        //     t.checkItemDrop(collider[collider.length - 1].node)

        //     return;
        // }
        // if (t.item.name === "level_1_1" && !t.hintFirst) {
        //     const collider = PhysicsSystem2D.instance.testPoint(event.getUILocation());
        //     if (collider.length > 0) {
        //         log("frist: " + collider[0].node.name, "last: " + collider[length - 1].node.name)
        //     }
        // }
        // t.item ? t.item.setSiblingIndex(t.game.getChildByName("id" + t.item.name).getSiblingIndex()) : 0;
        t.item.setPosition(t.posOrigin);
        t.item = null;
        t.isMove = false;
    }





    registerEvent() {
        let t = this;
        t.itemS.forEach((item) => {
            item.on(Node.EventType.TOUCH_START, t.pickItem, t);
            item.on(Node.EventType.TOUCH_MOVE, t.moveItem, t);
            item.on(Node.EventType.TOUCH_END, t.dropItem, t);
            item.on(Node.EventType.TOUCH_CANCEL, t.dropItem, t);
        })

        // t.game.on(Node.EventType.TOUCH_START, t.pickItem, t);
        // t.game.on(Node.EventType.TOUCH_MOVE, t.moveItem, t);
        // t.game.on(Node.EventType.TOUCH_END, t.dropItem, t);
        // t.game.on(Node.EventType.TOUCH_CANCEL, t.dropItem, t);

        // set label lv
        t.game.getChildByName("level").getComponent(Label).string = "Level " + t.levelScene;
        t.game.getChildByPath("showUplv/level").getComponent(Label).string = "Level " + t.levelScene;


    }


    animAction(posW: Vec3 = new Vec3()) {
        let t = this
        // test
        t.animFake.setPosition(posW);
        // t.animFake.setWorldPosition(posW);
        t.animFake.getComponent(AudioSource).play();
        t.isEvent = true
        let time = 0;
        t.animFake.children.forEach((child) => {
            t.scheduleOnce(() => {
                child.active = true;
            }, time)
            time += 0.02;
            t.scheduleOnce(() => {
                child.active = false;
            }, time)
        })
        t.scheduleOnce(() => {
            t.isEvent = false;
        }, time)
    }


    pickChar(e) {
        let t = this;
        t.stopHandTween();
        if (t.isEvent) return;
        t.senquence = t.senquence + e.target.name;
        tween(e.target)
            .to(0.075, { scale: v3(0.5, 0.5, 0.5) })
            .call(() => {
                t.animAction(e.target.getPosition())
            })
            .to(0.075, { scale: v3(0, 0, 0) })
            .start()
        t.animC == null ? t.animBtnCheck() : null;
    }


    animC = null;
    animBtnCheck() {
        let t = this;
        let btnC = t.game.getChildByPath("symbol/check");
        let time = 0.2;
        t.animC = tween(btnC)
            .delay(time)
            .call(() => {
                btnC.getChildByName("1").active = false;
                btnC.getChildByName("2").active = true;
            })
            .delay(time)
            .call(() => {
                btnC.getChildByName("2").active = false;
                btnC.getChildByName("3").active = true;
            })
            .delay(time)
            .call(() => {
                btnC.getChildByName("3").active = false;
                btnC.getChildByName("1").active = true;
            })
            .call(() => {
                t.animBtnCheck()
            })
        t.animC.start();
    }


    uplv: boolean = false;
    nextLevel() {
        let t = this;
        // t.stopHandTween();
        t.animC != null ? t.animC.stop() : null;
        // t.game.getChildByPath("symbol/check/1").active = true;
        // t.game.getChildByPath("symbol/check/2").active = false;
        t.animC = null;
        // if (t.senquence === t.rs && !t.uplv) {
        //     t.uplv = true;
        //     t.rs = "ahde";
        //     t.game.getChildByName("level").getComponent(Label).string = "Level 2";
        //     t.itemLv1.active = false;
        //     t.game.getChildByName("level_1_2").active = false;
        //     t.itemLv10.active = true;
        //     t.game.getChildByName("bgLv10").active = true;
        //     t.game.getChildByName("level_10_2").active = true;
        //     DataManager.instance.countDone++;
        //     t.actUpLv();
        // }
        // if (t.senquence === t.rs && t.uplv) {
        //     t.win = true;
        //     DataManager.instance.countDone++;
        // }
        if (t.senquence === t.rs) {

            t.actUpLv();
        }

        t.senquence = "";
        t.ressetSymbol();
        DataManager.instance.countFail++;
    }


    actUpLv() {
        let t = this;
        let anim = t.game.getChildByPath("showUplv");
        let tagLv = anim.getChildByName("level");
        let leaf = anim.getChildByName("1");
        anim.active = true;
        tween(leaf)
            .delay(1)
            .to(0.5, { scale: v3(1, 1, 1) })
            .call(() => {
                tagLv.getComponent(Label).string = "Level " + t.levelScene + "+";
            })
            .delay(0.5)
            .call(() => {
                tagLv.getComponent(Label).string = "Level " + t.levelScene + "+1";
            })
            .delay(0.5)
            .call(() => {
                tagLv.getComponent(Label).string = "Level " + (t.levelScene + 1);
                DataManager.instance.countDone++;
            })
            .start()

    }


    ressetSymbol() {
        let t = this;
        t.game.getChildByName("symbol").children.forEach((child) => {
            tween(child)
                .to(0.5, { scale: v3(1, 1, 1) })
                .start();
        })
    }

    btnStoreFakeHint() {
        let t = this;
        DataManager.instance.countFail += 5;
    }


    update(deltaTime: number) {
        if (DataManager.instance.countDone >= 1
            || DataManager.instance.countFail >= 5
        ) {
            this.ads.active = true
            this.win = true
            if (!DataManager.instance.done) {
                DataManager.instance.done = true;
                // DataManager.instance.playAudio(this.node, this.cVas.getComponent(MainLogic).sound[1], 'noLoop');
                this.EventNetWork();
                this.node.getComponent(AdManager).openAdUrl();
            }
        }
    }

    activeHand() {
        let t = this;
        // return;
        let startPos = t.game.getChildByPath("level_126_2").getPosition();
        let endPos = t.game.getChildByPath("posHint").getPosition();
        // t.game.getChildByPath("posHint/h").active = false;
        t.hand.setPosition(startPos);
        t.hand.active = true;
        let time = 1;
        t.game.getChildByPath("level_126_2").active = true;

        let eff = tween()
            .by(time / 2, { scale: new Vec3(-0.1, -0.1, - 0.1) })
            .call(() => {
                t.game.getChildByPath("level_126_2").active = false;
            })
            .by(time / 2, { scale: new Vec3(0.1, 0.1, 0.1) })

        let eff1 = tween()
            .to(time, { position: endPos })
            .call(() => {
            })

        let eff2 = tween()
            .by(time / 2, { scale: v3(0.01, 0.01, 1) })
            .by(time / 2, { scale: v3(-0.01, -0.01, -1) })
            .call(() => {
                // this.hand.active = false;
                // door.active = true
                // t.game.getChildByPath("posHint/h").active = true;

            })
        this.effHand = tween(this.hand)
            .sequence(
                eff,
                eff1,
                // eff2,
                tween().delay(time).call(() => {
                    this.hand.active = false;
                    this.activeHand();
                })
            )
            .start();

    }

    stopHandTween() {
        if (this.effHand) {
            this.effHand.stop();
            this.effHand = null;
            this.hand.active = false;
            this.game.getChildByName("posHint").destroy();
            this.game.getChildByPath("level_126_2").active = true;

        }
    }

    EventNetWork() {
        super_html_playable.game_end();

    }

}

