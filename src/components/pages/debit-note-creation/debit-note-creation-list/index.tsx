import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { DEBIT_NOTE_CREATION } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { DEBIT_NOTE_CREATION_TAG } from "@/consts/tag.consts";
import { stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const DebitNoteCreationList = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const pageActions: PageHeaderActions = [
        {
            text: "Debit Note Creation Tool",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall<any>(DEBIT_NOTE_CREATION.LIST, { filters: payload.args }, payload.swrKey)
    const data = get(_data, 'message', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name',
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
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            },
        },
        {
            accessorKey: "from_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'From Date',
                })
            }
        },
        {
            accessorKey: "to_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'To date',
                    align: "start"
                })
            },
        },
        {
            accessorKey: "supplier_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Supplier Ref.',
                    align: 'start'
                })
            },
            cell(ctx) {
                const value = stringIsEmpty(get(ctx.row.original, 'supplier_reference'))
                return (
                    <div className="flex justify-start">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx, accessorKey: 'amount', align: 'end'
                })
            }
        },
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
            label: "Name",
            fieldName: "name",
            filterCondition: ["C.name", "like"],
            element: <FormInput placeholder="Name" formik={formik} name="name" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["C.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["C.from_date", "="],
            element: <FormInput type="date" formik={formik} name="from_date" placeholder="From Date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["C.to_date", "="],
            element: <FormInput type="date" formik={formik} name="to_date" placeholder="To Date" />
        },
    ]

    return (
        <>
            <PageHeader title="Debit Note Tool" subtitle="Purchasing" actions={pageActions} />

            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: DEBIT_NOTE_CREATION_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={data} />
            </Panel>
        </>
    )

}

export default DebitNoteCreationList