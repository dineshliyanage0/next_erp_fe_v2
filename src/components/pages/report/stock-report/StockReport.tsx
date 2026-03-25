import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import {ColumnDef} from "@tanstack/react-table";
import {useNavigate} from "react-router-dom";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useFrappeGetCall} from "frappe-react-hooks";
import {REPORTS, STOCK_TRANSFER} from "@/consts/methods.consts.ts";
import _, {get} from "lodash";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useFormik} from "formik";
import * as Yup from "yup";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import {STOCK_REPORTS_TAGS} from "@/consts/tag.consts.ts";
import {useSelector} from "react-redux";

const StockReport = () => {
    const navigate = useNavigate()
    const {linkHandler, moneyHandler, sortHandler} = useCustomTable()

    const user = useSelector((state: any) => {
        return state?.common?.user
    })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            // from_date: Yup.string().required("From Date is required"),
            // to_date: Yup.string().required("To Date is required")
        }),
        onSubmit: () => {
        }
    })

    const {
        data,
        isLoading
    } = useFrappeGetCall(REPORTS.STOCK_REPORT, {filters: formik.values}, STOCK_REPORTS_TAGS.STOCK_REPORT + JSON.stringify(formik.values),{ revalidateIfStale: true })

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${get(ctx.row.original,'item_code')}`)
                    }
                })
            }
        },
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                    }
                })
            }
        },
        {
            accessorKey: "bal_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance Qty',
                })
            }
        },
        {
            accessorKey: "buying_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Buying Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "buying_rate"
                })
            }
        },
        {
            accessorKey: "buying_value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Buying Value',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "buying_value"
                })
            }
        },
        {
            accessorKey: "selling_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Selling Rate',
                })
            }
        },
        {
            accessorKey: "selling_value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Selling Value',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: "selling_value"
                })
            }
        },
    ]

    return (
        <>
            <PageHeader title="බඩු තොග වාර්තාව" subtitle="Stock Reports" enableBackButton/>
            <div className="flex flex-col justify-center items-center my-6">
                <p>{get(user, "company_sinhala", "N/A")}</p>
                <h1 className="text-3xl">බඩු තොග වාර්තාව</h1>
            </div>

            <div className="mb-3">
                <Panel disabled={isLoading} classNames="flex">
                    <div className="grid grid-cols-4 gap-3 w-full mr-3">
                        <FormDropDown method={STOCK_TRANSFER.GET_ITEM_LIST} placeholder="Item" formik={formik}
                                      name="item_code"/>
                        <FormDropDown method={STOCK_TRANSFER.GET_WAREHOUSE_LIST} placeholder="Warehouse" formik={formik}
                                      name="warehouse"/>
                        <FormDatePicker placeHolder="From Date" formik={formik} name="from_date"/>
                        <FormDatePicker placeHolder="To Date" formik={formik} name="to_date"/>
                    </div>

                    <Button disabled={!formik.dirty} onClick={() => formik.resetForm()}
                            variant="outline">Clear</Button>
                </Panel>
            </div>

            <Panel>
                <CustomTable isLoading={isLoading} columns={columns} data={_.get(data, "message", [])}/>
            </Panel>
        </>
    )
}

export default StockReport