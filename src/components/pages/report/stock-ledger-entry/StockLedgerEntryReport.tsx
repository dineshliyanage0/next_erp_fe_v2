import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import _ from "lodash";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { REPORTS, STOCK_TRANSFER } from "@/consts/methods.consts.ts";
import { STOCK_REPORTS_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import * as Yup from "yup";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { Button } from "@/components/ui/button.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import { useRef } from "react";
import { useDownloadExcel } from "react-export-table-to-excel";
import MessageBox from "@/components/common/message-box/MessageBox.tsx";

const StockLedgerEntryReport = () => {
    const tableRef = useRef(null);
    const navigate = useNavigate()
    const { linkHandler, sortHandler, moneyHandler, cellHandler } = useCustomTable()

    const formik = useFormik({
        initialValues: {} as any,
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
    } = useFrappeGetCall(REPORTS.STOCK_LEDGER_ENTRY_REPORT, { filters: formik.values }, STOCK_REPORTS_TAGS.STOCK_LEDGER_ENTRY + JSON.stringify(formik.values), { revalidateIfStale: true })

    const { onDownload } = useDownloadExcel({
        currentTableRef: tableRef.current,
        filename: `Warehouse Wise Item Balance Age and Value-${formik.values?.from_date ? formik.values?.from_date : new Date()}`,
        sheet: 'Warehouse Wise Item Balance Age and Value'
    })

    const tableData: Array<any> = _.get(data, "message.results", [])
    let warehouseColumns: Array<any> = _.get(data, "message.columns", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${ctx.row.getValue("item")}`)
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
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/item-master/${ctx.row.getValue("item_name")}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group',
                })
            }
        },
        {
            accessorKey: "age",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Age',
                })
            }
        },
        {
            accessorKey: "total_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Qty',
                    align: "end",
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: "total_qty"
                })
            }
        },
        ...warehouseColumns?.map((item: any) => (
            {
                accessorKey: item?.key,
                header(ctx: any) {
                    return sortHandler({
                        context: ctx,
                        align: "end",
                        text: item?.label,
                    })
                },
                cell(ctx: any) {
                    return cellHandler({
                        context: ctx,
                        align: "end",
                        accessorKey: item?.key
                    })
                }

            }
        )),
        {
            accessorKey: "value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Value',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: "value"
                })
            }
        },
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
            <PageHeader enableBackButton title="Warehouse Wise Item Balance Age and Value" subtitle="Stock Reports"
                actions={pageActions} />
            <MessageBox type="message">
                <p>Please select the item, and fill in the "From Date" and "To Date" fields to view the report.</p>
            </MessageBox>
            <div className="mb-3">
                <Panel disabled={isLoading} classNames="flex">
                    <div className="grid grid-cols-4 gap-3 w-full mr-3">
                        <FormDropDown method={STOCK_TRANSFER.GET_ITEM_LIST} placeholder="Item" formik={formik}
                            name="item_code" />
                        <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
                        <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
                    </div>

                    <Button disabled={!formik.dirty} onClick={() => formik.resetForm()}
                        variant="outline">Clear</Button>
                </Panel>
            </div>

            <Panel>
                <CustomTable ref={tableRef} isLoading={isLoading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default StockLedgerEntryReport