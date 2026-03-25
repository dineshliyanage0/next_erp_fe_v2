export class NewEmployeeAdvanceBase {
    private employee: string;

    constructor() {
        this.employee = "";
    }

    public getEmployee() {
        return this.employee;
    }

    public setEmployee(employee: string) {
        this.employee = employee;
    }

    public build() {
        const obj = {
            employee: this.employee
        }

        return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v));
    }

}