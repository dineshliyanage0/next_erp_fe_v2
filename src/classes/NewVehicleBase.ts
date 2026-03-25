export class NewVehicleBase {
    private custom_ownership: string;
    private model: string;
    private make: string;

    constructor() {
        this.custom_ownership = "";
        this.model = "N/A";
        this.make = "N/A";
    }

    public getOwner() {
        return this.custom_ownership;
    }

    public setOwner(owner: string) {
        this.custom_ownership = owner;
    }

    public build() {
        const obj = {
            custom_ownership: this.custom_ownership,
            model: this.model,
            make: this.make
        }

        return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v));
    }

}