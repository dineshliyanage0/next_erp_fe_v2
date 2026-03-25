import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Panel } from "@/components/common/panel/Panel.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { COMMON, STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Plus } from "lucide-react";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { CellContext, ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import _, { get } from "lodash";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useFrappePostCall } from "frappe-react-hooks";

type Ref = {
    items: Array<any>,
    setSourceWarehouse: Function
};

const StockTransferItemList = forwardRef<Ref, any>(({ parentFormik }, ref) => {
    const { actionHandler } = useCustomTable();
    const [data, setData] = useState<Array<any>>([]);
    const { moneyHandler, sortHandler } = useCustomTable()

    const { call: getBasicRate } = useFrappePostCall(STOCK_TRANSFER.GET_STOCK_ENTRY_BASIC_RATE, {});

    const formik = useFormik({
        initialValues: {
            item_code: "",
            s_warehouse: "",
            t_warehouse: "",
            qty: ""
        },
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item Code is required"),
            t_warehouse: Yup.string().required("Target Warehouse is required"),
            qty: Yup.string().required("Quantity is required"),
        }),
        onSubmit: (values) => {

            setData([...data, values]);

            formik.resetForm()
        }
    });

    useImperativeHandle(ref, () => ({
        items: data,
        setSourceWarehouse: setSourceWarehouse,
        setData: setData
    }))

    const setSourceWarehouse = (warehouse: string) => {
        formik.values.s_warehouse = warehouse
    }

    const disableBasicRate = get(parentFormik.values, "stock_entry_type") !== "Material Receipt"

    useEffect(() => {
        const fetchBasicRate = async () => {
            const { item_code } = formik.values;

            if (item_code) {
                const payload = {
                    ...formik.values,
                    ...parentFormik?.values
                };

                const response = await getBasicRate(payload);
                const basicRate = get(response, 'message', 0);

                formik.setFieldValue("basic_rate", basicRate);
            }
        };

        fetchBasicRate();

    }, [formik.values.item_code, formik.values.qty, formik.values.s_warehouse, formik.values.t_warehouse]);

    const TableActionMarkup = (ctx: CellContext<any, any>) => {

        return actionHandler([
            {
                text: "Delete",
                className: "text-red-500",
                onClick: () => {
                    const list = structuredClone(data)
                    list.splice(ctx.row.index, 1);
                    setData(list)
                }
            }
        ])
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code',
                })
            },
        },
        {
            accessorKey: "s_warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Source Warehouse',
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return (
                    ctx.getValue()
                )
                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "t_warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Target Warehouse"',
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return (
                    ctx.getValue()
                )
                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                })
            },
        },
        {
            accessorKey: "basic_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Basic Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'basic_rate'
                })
            }
        },
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx) {
                return <div className="flex justify-end">
                    {TableActionMarkup(ctx)}
                </div>
            }
        },
    ]

    return (
        <>
            <div className="mt-3">
                <Panel title="Items">
                    <div className="grid grid-cols-4 gap-3">
                        <FormSearchableDropdown
                            isRequired
                            label="Item"
                            name="item_code"
                            formik={formik}
                            swrKey="new-stock-transfer-item"
                            swrConfig={{ revalidateIfStale: true }}
                            method={COMMON.SEARCH} methodBody={{
                                "doctype": "Item",
                                "reference_doctype": "Stock Entry Detail",
                                "query": "erpnext.controllers.queries.item_query",
                                "filters": { "is_stock_item": 1 },
                                "page_length": 10

                            }} />
                        {/* <FormDropDown label="Item" formik={formik} method={STOCK_TRANSFER.GET_ITEM_LIST}
                            name="item_code" isRequired /> */}
                        <FormDropDown
                            label="Source Warehouse"
                            formik={formik}
                            method={STOCK_TRANSFER.GET_WAREHOUSE_LIST}
                            name="s_warehouse"
                        />

                        <FormDropDown
                            label="Target Warehouse"
                            formik={formik}
                            method={STOCK_TRANSFER.GET_WAREHOUSE_LIST}
                            name="t_warehouse"
                        />

                        <FormInput
                            label="Quantity"
                            formik={formik}
                            name="qty"
                            isRequired
                        />

                        <FormInput
                            isDisabled={disableBasicRate}
                            label="Basic Rate"
                            formik={formik}
                            name="basic_rate"
                        />

                    </div>

                    <div className="flex justify-end w-full gap-3 mt-3">
                        <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                            onClick={formik.submitForm}>
                            <Plus className="h-4" /> Add Line
                        </Button>
                    </div>

                    <CustomTable searchable={false} pagination={false} showColumnFilters={false} columns={columns}
                        data={data} />
                </Panel>
            </div>
        </>
    )
})

export default StockTransferItemList