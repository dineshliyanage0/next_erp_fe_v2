class NewPettyCashBase {
    private _shift: string
    private _type: string
    private _purpose: string
    private _note: string

    constructor() {
        this._shift = ""
        this._purpose = ""
        this._type = ""
        this._purpose = ""
        this._note = ""
    }


    public get shift(): string {
        return this._shift;
    }

    public set shift(value: string) {
        this._shift = value;
    }

    public get type(): string {
        return this._type;
    }

    public set type(value: string) {
        this._type = value;
    }

    public get purpose(): string {
        return this._purpose;
    }

    public set purpose(value: string) {
        this._purpose = value;
    }

    public get note(): string {
        return this._note;
    }

    public set note(value: string) {
        this._note = value;
    }

    public build() {
        const obj = {
            shift: this._shift,
            type: this._type,
            purpose: this._purpose,
            note: this._note
        }

        return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v));
    }
}