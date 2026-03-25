import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PURCHASE_RECEIPT } from "@/consts/methods.consts";
import { PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get, round, size } from "lodash";
import { Loader, LoaderIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

interface ItemAllocationDialogProps {
    disclosure: UseDisclosureStateProps;
}

const ItemAllocationDialog = ({ disclosure }: ItemAllocationDialogProps) => {

    const selectedRow = disclosure.state?.selectedRow
    const swrKey = useSwrKey(PURCHASE_RECEIPT_TAGS.ITEMS_WAREHOUSE_ALLOCATIONS, [get(selectedRow, 'name')])


    const { data: _data, isLoading, isValidating } = useFrappeGetCall(
        PURCHASE_RECEIPT.GET_MOVABLE_WAREHOUSE_LIST,
        {
            "pr": get(selectedRow, 'parent'),
            "line_id": get(selectedRow, 'name')
        },
        swrKey,
        { revalidateIfStale: true }
    )

    const data = get(_data, 'message')

    const warehouseData = get(data, 'warehouse_list', [])
    const lineTotalQty = get(data, 'total', 0)
    const itemName = disclosure.state?.selectedRow?.item_name
    const itemGroup = disclosure.state?.selectedRow?.item_group

    const { call, loading } = useFrappePostCall(PURCHASE_RECEIPT.ALLOCATE_ITEM_LINES)

    const [error, setError] = useState("");

    const formikX = useFormikX({
        initialValues: {
            allocations: [],
        },
        onSubmit: async (values) => {
            const allocatedSum = values.allocations.reduce(
                (acc: number, val: any) => acc + Number(val?.value || 0),
                0
            );

            if (values.allocations.some((a: any) => Number(a.value) < 0)) {
                setError("Allocation value cannot be negative.");
                return;
            }

            if (allocatedSum > lineTotalQty) {
                setError("Allocation exceeds total.");
                return;
            }

            setError("");

            toast.promise(call({ line: selectedRow, allocations: values["allocations"] }), {
                loading: "Saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success() {
                    keyInvalidator([PURCHASE_RECEIPT_TAGS.VIEW])
                    disclosure.onClose();
                    return 'Purchase Receipt has been updated';
                }
            })
        },
    });

    const formik = formikX.formik;

    useEffect(() => {
        setError("");
        const initialAllocations = warehouseData.map((line: any, i: number) => ({
            warehouse: line.warehouse,
            value: Boolean(line.value) ? line.value : '',
        }));
        formik.setValues({ allocations: initialAllocations });

    }, [JSON.stringify(warehouseData), lineTotalQty, disclosure.isOpen]);

    const handleAllocation = (line: any, value: string | number) => {
        const allocations = [...formik.values.allocations];
        const index = allocations.findIndex((l) => l.warehouse === line.warehouse);
        if (index > -1 && value) {
            allocations[index].value = value;
            const parsed = parseFloat(allocations[index].value);
            if (parsed == 0 || parsed) {
                formik.setFieldValue("allocations", allocations);
            }

        }
        else {
            allocations[index].value = '';
            formik.setFieldValue("allocations", allocations)
        }
    };

    const { allocatedSum, remaining } = useMemo(() => {
        const allocations = formik.values.allocations || [];
        const allocatedSum = round(allocations.reduce(
            (acc: number, val: any) => acc + Number(val?.value || 0),
            0
        ), 2);
        const remaining = round((lineTotalQty - allocatedSum), 2);
        return { allocatedSum, remaining };
    }, [formik.values.allocations, lineTotalQty]);

    const values = get(formik, 'values.allocations', [])
    console.log(values,'allocatedSum')


    useEffect(() => {

        const allocatedSum = values.reduce(
            (acc: number, val: any) => acc + Number(val?.value || 0),
            0
        );

        if (values.some((a: any) => Number(a.value) < 0)) {
            setError("Allocation value cannot be negative.");
            return;
        }

        if (allocatedSum > lineTotalQty) {
            setError("Allocation exceeds total.");
            return;
        }

        setError("");

    }, [JSON.stringify(values)])

    const allocationMarkup = formik.values?.allocations?.map((line: any, index: number) => (
        <div
            key={index}
            className="flex justify-between p-2 border rounded-md items-center mt-1"
        >
            <div className="flex flex-col">
                <p className="text-[12px] font-semibold">{line?.warehouse}</p>
            </div>
            <div className="w-[150px]">
                <Input
                    className="text-end"
                    type="number"
                    value={line?.value}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => handleAllocation(line, e.target.value)}
                />
            </div>
        </div>
    ))

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg min-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Item Allocation</DialogTitle>
                    <DialogDescription>
                        Allocate items to the warehouses
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-3 px-[1px]">
                    <div className="flex justify-between px-2 border rounded-md items-center bg-gray-50">
                        <div className="flex flex-col py-2">
                            <p className="text-sm line-clamp-1 mr-4 font-semibold">
                                {itemName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {itemGroup}
                            </p>
                        </div>
                        <div className="grid grid-cols-3 border-l pl-2 min-w-[60%]">
                            <div className="flex flex-col border-r py-2">
                                <p className="text-sm font-bold">Total</p>
                                <p className="text-sm font-bold">{lineTotalQty}</p>
                            </div>
                            <div className="flex flex-col border-r py-2 pl-2">
                                <p className="text-sm text-green-600 font-bold">Allocated</p>
                                <p className="text-sm font-bold">{allocatedSum}</p>
                            </div>
                            <div className="flex flex-col py-2 pl-2">
                                <p className="text-sm text-red-600 font-bold">Remaining</p>
                                <p className="text-sm font-bold">{remaining}</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-sm font-bold mb-1 mt-1">Warehouses</h1>
                        <div className="flex flex-col gap-2">
                            {isLoading || isValidating ? <Loader className="mx-auto animate-spin" /> : allocationMarkup}
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-red-600 font-semibold mt-2 px-1">
                            {error}
                        </div>
                    )}
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button
                        disabled={loading}
                        onClick={disclosure.onClose}
                        variant="secondary"
                        type="button"
                    >
                        Close
                    </Button>
                    <Button
                        disabled={loading || size(error) > 0}
                        onClick={() => formik.submitForm()}
                        className="flex gap-2"
                        type="button"
                    >
                        {loading && <LoaderIcon className="animate-spin" />}
                        Allocate
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ItemAllocationDialog;
