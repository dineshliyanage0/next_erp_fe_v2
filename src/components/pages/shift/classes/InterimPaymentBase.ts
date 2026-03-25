export class InterimPaymentBase {
    private shift: any;

    constructor() {
        this.shift = "";
    }

    setShift(shift: any) {
        this.shift = shift;
    }

    getShift() {
        return this.shift;
    }

    public build() {
        const obj = {
            shift: this.shift
        }

        return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v));
    }
}