import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import _ from "lodash";
import {useNavigate} from "react-router-dom";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useFrappeGetCall} from "frappe-react-hooks";
import {REPORTS, STOCK_TRANSFER} from "@/consts/methods.consts.ts";
import {STOCK_REPORTS_TAGS} from "@/consts/tag.consts.ts";
import {ColumnDef} from "@tanstack/react-table";
import {currencyFormatter} from "@/utils/utils.ts";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import {useFormik} from "formik";
import * as Yup from "yup";
import {Button} from "@/components/ui/button.tsx";
import {useRef} from "react";
import {useDownloadExcel} from "react-export-table-to-excel";
import MessageBox from "@/components/common/message-box/MessageBox.tsx";

const StockSummaryReport = () => {
    const tableRef = useRef(null);
    const navigate = useNavigate()
    const {linkHandler, moneyHandler, sortHandler} = useCustomTable()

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
    } = useFrappeGetCall(REPORTS.STOCK_SUMMARY, formik.values, STOCK_REPORTS_TAGS.STOCK_SUMMARY + JSON.stringify(formik.values), {revalidateIfStale: true})

    const {onDownload} = useDownloadExcel({
        currentTableRef: tableRef.current,
        filename: "Stock Summery",
        sheet: 'Stock Summery'
    })

    const tableData: Array<any> = _.get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name',
                })
            },
            // cell(ctx) {
            //     return linkHandler({
            //         context: ctx,
            //         onClick: () => {
            //             navigate(`/app/item-master/${ctx.row.getValue("item_name")}`)
            //         }
            //     })
            // }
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
            accessorKey: "actual_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Available QTY',
                })
            }
        },
        {
            accessorKey: "valuation_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valuation Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate'
                })
            }
        },
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Value',
                })
            },
            cell(ctx) {
                const value = (Number(ctx.row.getValue("actual_qty")) * Number(ctx.row.getValue("valuation_rate"))).toFixed(2)
                return (
                    <div className="flex justify-end">
                        {
                            currencyFormatter(Number(value))
                        }
                    </div>
                )
            }
        }
    ]

    const pageActions: PageHeaderActions = [
        {
            text: "Export to Excel",
            onClick: onDownload,
            isDisabled: tableData.length === 0,
            buttonVariant: 'default'
        },
    ]

    return (
        <>
            <PageHeader title="Stock Summary" subtitle="Stock Reports" enableBackButton actions={pageActions}/>
            <MessageBox type="message">
                <p>Please select the item and the warehouse to view the report.</p>
            </MessageBox>

            <div className="mb-3">
                <Panel disabled={isLoading} classNames="flex">
                    <div className="flex gap-3 min-w-[40%] mr-3">
                        <FormDropDown method={STOCK_TRANSFER.GET_ITEM_LIST} placeholder="Item" formik={formik}
                                      name="item_code"/>
                        <FormDropDown method={STOCK_TRANSFER.GET_WAREHOUSE_LIST} placeholder="Warehouse" formik={formik}
                                      name="warehouse"/>
                    </div>

                    <Button disabled={!formik.dirty} onClick={() => formik.resetForm()}
                            variant="outline">Clear</Button>
                </Panel>
            </div>

            <Panel>
                <CustomTable ref={tableRef} isLoading={isLoading} columns={columns} data={tableData}/>
            </Panel>
        </>
    )
}

export default StockSummaryReport