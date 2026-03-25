import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { WORKSHEET } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { WORKSHEET_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'WS.creation',
        order: 'desc',
    }
}


const WorksheetListPage = () => {
    const navigate = useNavigate();

    const { linkHandler, sortHandler, cellHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        WORKSHEET.GET_ALL_WORKSHEETS, { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper Name'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/pumpers/${ctx.row.original.pumper}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            }
        },
        // {
        //     accessorKey: "shift",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Shift',
        //         })
        //     },
        //     cell(ctx) {
        //         const value = ctx.row.getValue("shift")
        //         if (value) {
        //             const link = `/app/shift/${value}`
        //             return linkHandler({
        //                 context: ctx,
        //                 onClick: () => {
        //                     navigate(link)
        //                 }
        //             })
        //         }

        //         return 'N/A'

        //     }
        // },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Posting date',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'posting_date'
                })
            }
        },
        {
            accessorKey: "pumped_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Pumped Total'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'pumped_total',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "other_sales_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Other Sales'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'other_sales_total',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "net_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Net Amount'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'net_amount',
                    context: ctx,
                    align: 'end',

                })
            }
        },
        {
            accessorKey: "receivable",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Total Receivable'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: 'receivable',
                    context: ctx,
                    align: 'end',

                })
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["WS.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["WS.docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Doc Status" formik={formik}
                name="docstatus" />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["WS.posting_date", "="],
            element: <FormDatePicker
                placeHolder="Posting Date" formik={formik} name="posting_date" />
        }
    ]




    const pageActions: PageHeaderActions = [
        {
            text: "Add Worksheet",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Worksheet" subtitle="Fuel Management" actions={pageActions} />

            <Panel>
                <CustomTable
                    virtualized
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: WORKSHEET_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default WorksheetListPage