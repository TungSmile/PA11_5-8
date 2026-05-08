import { _decorator, CCBoolean, CCInteger, Component, Contact2DType, IPhysics2DContact, log, Node, PolygonCollider2D, SpriteFrame, Vec3 } from 'cc';
import { PHY_GROUP } from './Phy_Group';
const { ccclass, property } = _decorator;

@ccclass('Item')
export class Item extends Component {
    private initialPostion: Vec3;
    check: boolean = false;
    other: Node;
    polygon: PolygonCollider2D = null;
    @property(CCInteger)
    stt: number;
    public unlock: boolean = false;
    isVegetarian: boolean = undefined;
    indexOld: number;
    newCheck: Node[] = [];

    start() {
        let t = this;
        t.initialPostion = new Vec3(this.node.position.x, this.node.position.y, 0);
        //set index for display layer
        t.indexOld = t.node.getSiblingIndex();
        t.polygon = t.getComponent(PolygonCollider2D);
        t.polygon.on(Contact2DType.BEGIN_CONTACT, t.onBeginContact, t);
        t.polygon.on(Contact2DType.END_CONTACT, t.onEndContact, t);
    }

    backPosition() {
        let t = this;
        t.node.setSiblingIndex(t.indexOld);
        t.node.position = t.initialPostion;

    }

    onBeginContact(selfCollider: PolygonCollider2D, otherCollider: PolygonCollider2D, contact: IPhysics2DContact | null) {
        let t = this;
        //  set group for collider
        if (selfCollider.group === PHY_GROUP.Item && (otherCollider.group === PHY_GROUP.Guy || otherCollider.group === PHY_GROUP.Key)) {
            t.check = true;
            t.other = otherCollider.node;
            t.newCheck.push(otherCollider.node);
        }



    }

    onEndContact(selfCollider: PolygonCollider2D, otherCollider: PolygonCollider2D, contact: IPhysics2DContact | null) {
        let t = this;
        t.check = false;
        let check = t.newCheck.filter(e => e.name != otherCollider.node.name);
        t.newCheck = check;
        if (t.newCheck.length > 0) {
            t.other = t.newCheck[t.newCheck.length - 1];
        }
    }



    update(deltaTime: number) {

    }
}

