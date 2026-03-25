import { Panel } from "@/components/common/panel/Panel";
import { Input } from "@/components/ui/input";

interface FuelStockBalanceCardProps {
    warehouse: any;
    warehouseIndex: number;
    sellingPrice: number;
    isDisabled: any;
    loadingState: any;
    onChangeField: (
        warehouseIndex: number,
        pumpIndex: number,
        field: "in" | "out",
        value: string | number
    ) => void;
    onDipReadingChange: (index: number, value: string | number) => void;
    onTotalInboundChange: (warehouseIndex: number, value: string | number) => void;
}

const FuelStockBalanceCard = ({
    warehouse,
    warehouseIndex,
    onChangeField,
    onDipReadingChange,
    onTotalInboundChange,
    sellingPrice,
    isDisabled,
    loadingState
}: FuelStockBalanceCardProps) => {

    const totalOutbound = warehouse.total_outbound || 0;
    const calculatedBookReading = warehouse.calculated_book_reading || 0;
    const dipReadingDifference = warehouse.dip_reading_difference || 0;
    const totalSales = warehouse.total_sales || 0;
    const totalInbound = parseFloat(warehouse.total_inbound) || 0;

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount);
    }

    return (
        <div className="bg-white p-3 rounded-lg drop-shadow-sm border w-full">
            <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">{warehouse.warehouse}</span>
                <span className="text-sm font-semibold">
                    Previous Day Closing Balance {warehouse.stock_in_hand}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {warehouse.pumps?.map((pump: any, pumpIndex: number) => (
                    <Panel title={`${pump.title} (${pump.code})`} key={pumpIndex} classNames="min-h-[100px] w-full">
                        <div className="flex flex-col gap-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="w-24">In Reading</span>
                                <Input
                                    autoComplete="off"
                                    disabled={isDisabled || loadingState}
                                    className="w-32 !font-black disabled:!opacity-70"
                                    type="number"
                                    name="in"
                                    value={pump.in || ""}
                                    onChange={(e) => onChangeField(warehouseIndex, pumpIndex, 'in', e.target.value)}
                                />
                            </div>

                            <div className="flex justify-between text-sm">
                                <span className="w-24">Out Reading</span>
                                <Input
                                    autoComplete="off"
                                    disabled={isDisabled || loadingState}
                                    className="w-32 !font-black disabled:!opacity-70"
                                    type="number"
                                    name="out"
                                    value={pump.out || ""}
                                    onChange={(e) => onChangeField(warehouseIndex, pumpIndex, 'out', e.target.value)}
                                />
                            </div>

                            <div className="flex justify-between text-sm">
                                <span className="w-24">Difference</span>
                                <Input
                                    disabled
                                    className="w-32 !font-black disabled:!opacity-70"
                                    type="number"
                                    name="difference"
                                    value={
                                        typeof pump.difference === "number"
                                            ? pump.difference.toFixed(2)
                                            : ""
                                    }
                                />
                            </div>
                        </div>
                    </Panel>
                ))}
            </div>

            <div className="flex flex-col gap-3 mt-3">
                <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold">Total Inbound</span>
                    <Input
                        autoComplete="off"
                        disabled={isDisabled || loadingState}
                        className="w-44 !font-black disabled:!opacity-70"
                        type="number"
                        name="total_inbound"
                        value={warehouse.total_inbound ?? ""}
                        onChange={(e) => onTotalInboundChange(warehouseIndex, e.target.value)}
                    />
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold">Total Outbound</span>
                    <Input
                        disabled
                        className="w-44 !font-black disabled:!opacity-70"
                        type="number"
                        name="total_outbound"
                        value={totalOutbound.toFixed(2)}
                    />
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold">Calculated Book Reading</span>
                    <Input
                        disabled
                        className="w-44 !font-black disabled:!opacity-70"
                        type="number"
                        name="calculated_book_reading"
                        value={calculatedBookReading.toFixed(2)}
                    />
                </div>

                <div className="flex justify-between items-center text-sm mt-2">
                    <span className="font-semibold">Dip Reading</span>
                    <Input
                        autoComplete="off"
                        disabled={isDisabled || loadingState}
                        className="w-44 !font-black disabled:!opacity-70"
                        type="number"
                        name="dip_reading"
                        value={warehouse.dip_reading || ""}
                        onChange={(e) => onDipReadingChange(warehouseIndex, e.target.value)}
                    />
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold">Dip Reading Difference</span>
                    <Input
                        disabled
                        className="w-44 !font-black disabled:!opacity-70"
                        type="number"
                        name="dip_reading_difference"
                        value={
                            typeof dipReadingDifference === "number"
                                ? dipReadingDifference.toFixed(2)
                                : ""
                        }
                    />
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="font-semibold">Total Sales in Value</span>
                    <Input
                        disabled
                        className="w-44 !font-black disabled:!opacity-70"
                        type="text"
                        name="total_sales"
                        value={moneyFormatter(totalSales)}
                    />
                </div>
            </div>
        </div>
    );
}

export default FuelStockBalanceCard;